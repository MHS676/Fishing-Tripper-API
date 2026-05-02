import { RegisterType } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import httpStatus from 'http-status';
import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import config from '../../../config';
import AppError from '../../errors/AppError';
import { front_endBaseUrl } from '../../utils/baseUrl';
import { generateToken } from '../../utils/generateToken';
import prisma from '../../utils/prisma';

import { queueEmail } from '../../queue/queues/email/email-service';
import { stripe } from '../User/services/user.service';
import {
  getPasswordResetEmailBody,
  invalidLink,
  resetPasswordForm,
} from './auth.constant';

interface google {
  givenName: string;
  familyName: string;
  email: string;
  photo: string;
}

const loginUserFromDB = async (payload: {
  email: string;
  password: string;
}) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: payload.email,
    },
  });
  if (userData?.isDeleted) {
    throw new AppError(httpStatus.BAD_REQUEST, 'User is deleted');
  }

  // if the user is created via Google OAuth
  if (userData.registerType === RegisterType.GOOGLE) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Please sign in by clicking the Google sign-in button.'
    );
  }

  const isPasswordMatched = await bcrypt.compare(payload.password, userData.password);
  
  if (!isPasswordMatched) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Invalid email or password');
  }

  const accessToken = generateToken(
    {
      id: userData.id,
      name: userData.firstName + ' ' + userData.lastName,
      email: userData.email,
      role: userData.role,
    },
    config.jwt.access_secret as Secret,
    config.jwt.access_expires_in as string
  );

  const { password, lastName, firstName, email, role, ...rest } = userData;

  // For captains, count trips on their boats; for users, count their bookings
  const totalTrips = role === 'CAPTAIN'
    ? await prisma.trips.count({
        where: {
          boat: {
            userId: userData.id,
          },
        },
      })
    : await prisma.booking.count({
        where: {
          userId: userData.id,
        },
      });

  return {
    accessToken,
    email,
    name: firstName + ' ' + lastName,
    role,
    totalTrips,
    ...rest,
  };
};

const userInsertIntoDbFromGoogleLogIn = async (payload: google) => {
  // console.log(payload);
  let user;
  user = await prisma.user.findUnique({
    where: {
      email: payload.email,
      status: 'ACTIVE',
      isDeleted: false,
      isEmailVerified: true,
    },
  });
  if (!user) {
    const googlePayload = {
      firstName: payload.givenName,
      lastName: payload.familyName,
      email: payload.email,
      password: '',
      registerType: RegisterType.GOOGLE,
      isEmailVerified: true,
      isDeleted: false,
    };

    let customer;
    try {
      customer = await stripe.customers.create({
        email: payload.email,
      });
    } catch (error) {
      throw new AppError(httpStatus.BAD_REQUEST, `${(error as Error).message}`);
    }

    user = await prisma.user.create({
      data: {
        ...googlePayload,
        customerId: customer.id,
      },
    });
  }

  const accessToken = await generateToken(
    {
      id: user.id,
      name: user.firstName + ' ' + user.lastName,
      email: user.email,
      role: user.role,
    },
    config.jwt.access_secret as Secret,
    config.jwt.access_expires_in as string
  );

  return accessToken;
};

const sendEmailWithToken = async (email: string) => {
  if (!config.jwt.reset_password_secret) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Reset password secret is not configured'
    );
  }

  const options: SignOptions = {
    algorithm: 'HS256',
    expiresIn: config.jwt.reset_password_expires_in as any,
  };
  const token = jwt.sign(
    { email },
    config.jwt.reset_password_secret as Secret,
    options
  );

  const user = await prisma.user.update({
    where: { email: email },
    data: {
      emailVerificationToken: token,
      emailVerificationTokenExpires: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const resetPasswordLink = `${front_endBaseUrl}/add-new-password?token=${token}`;

  // console.log(resetPasswordLink)

  const html = getPasswordResetEmailBody(
    resetPasswordLink,
    user.firstName ?? ''
  );

  await queueEmail({
    to: user.email,
    subject: 'Forget Password',
    html: html,
  });

  return user?.email;
};

const verify = async (token: string) => {
  if (!config.jwt.reset_password_secret) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Reset password secret is not configured'
    );
  }

  let decoded: any;
  try {
    decoded = jwt.verify(token, config.jwt.reset_password_secret);
  } catch (err) {
    const html = invalidLink();
    return { success: false, html };
  }

  const user = await prisma.user.findUnique({
    where: { email: decoded.email },
  });

  if (!user) {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>User Not Found</title>
      <style>
        body { font-family: Arial, sans-serif; background-color: #fff3cd; color: #856404; padding: 40px; text-align: center; }
        .box { background: white; padding: 30px; border-radius: 10px; display: inline-block; border: 1px solid #ffeeba; }
      </style>
    </head>
    <body>
      <div class="box">
        <h1>User Not Found</h1>
        <p>We couldn’t find a user associated with this password reset request.</p>
        <p>Please ensure you used the correct email address or try resetting your password again.</p>
      </div>
    </body>
    </html>
  `;
    return { success: false, html };
  }

  const html = resetPasswordForm(user, token);

  return { success: true, html };
};

const resetPassword = async (newPassword: string, token: string) => {
  let decoded: { email: string };
  try {
    decoded = jwt.verify(token, config.jwt.reset_password_secret!) as {
      email: string;
    };
  } catch (err) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Invalid or expired token');
  }

  const user = await prisma.user.findUnique({
    where: { email: decoded.email },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  if (
    user.emailVerificationTokenExpires &&
    user.emailVerificationTokenExpires < new Date()
  ) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Token has expired');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12); // 12 is the salt rounds

  const updatedUser = await prisma.user.update({
    where: { email: decoded.email },
    data: {
      password: hashedPassword,
      emailVerificationToken: null,
      emailVerificationTokenExpires: null,
    },
  });

  return updatedUser;
};

export const AuthServices = {
  loginUserFromDB,
  userInsertIntoDbFromGoogleLogIn,
  sendEmailWithToken,
  verify,
  resetPassword,
};
