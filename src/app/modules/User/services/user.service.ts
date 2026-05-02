/** @format */

import { Prisma, User, UserRoleEnum } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { Response } from "express";
import httpStatus from "http-status";
import jwt, { Secret } from "jsonwebtoken";
import { omit } from "lodash";
import Stripe from "stripe";
import config from "../../../../config";
import AppError from "../../../errors/AppError";
import { verification } from "../../../errors/helpers/generateEmailVerificationLink";
import { IPaginationOptions } from "../../../interface/pagination.type";
import { queueEmail } from "../../../queue/queues/email/email-service";
import { front_endBaseUrl } from "../../../utils/baseUrl";
import { calculatePagination } from "../../../utils/calculatePagination";
import { exist } from "../../../utils/exist";
import prisma from "../../../utils/prisma";
import { select } from "../../Booking/Booking.service";
import {
  emailBodyOTP,
  emailBodyPasswordReset,
  emailBodyRequestMoreInfo,
  failedEmailVerificationHTML,
  generateEmailBodyofSupport,
  getUserRemovalEmailBody,
  removeFields,
  successEmailVerificationHTML,
} from "../user.constant";
import { registerUserIntoDB } from "./register.service";

interface TokenPayload {
  email: string;
  password: string;
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2025-08-27.basil",
});

interface UserWithOptionalPassword extends Omit<User, "password"> {
  password?: string;
}

const activeStripeAccount = async (userId: string) => {
  const user = await exist.isUser(userId);

  // Check if user has an accountId
  if (!user.accountId) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Your account is not currently charge-enabled by Stripe. Please complete your Stripe account setup first.",
    );
  }

  try {
    const accountLink = await stripe.accountLinks.create({
      account: user.accountId,
      refresh_url: `${front_endBaseUrl}/dashboard/boat-trip`,
      return_url: `${front_endBaseUrl}/dashboard/boat-trip`,
      type: "account_onboarding",
    });
    return accountLink.url;
  } catch (error) {
    console.log("🚀 ~ activeStripeAccount ~ error:", error);

    throw new AppError(
      httpStatus.BAD_REQUEST,
      `${(error as Error).message || "Failed to activate user Stripe account!"}`,
    );
  }
};

const getAllUsersFromDB = async (params: any, options: IPaginationOptions) => {
  let limitValue = (options.limit as unknown as string) || "None";
  let { page, limit, skip } = calculatePagination(options);
  const { searchTerm, showAll, ...filterData } = params;

  const andConditions: Prisma.UserWhereInput[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: ["firstName", "lastName", "email", "phoneNumber"].map((field) => ({
        [field]: {
          contains: searchTerm,
          mode: "insensitive",
        },
      })),
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditions.push({
      AND: Object.keys(filterData).map((field) => ({
        [field]: {
          equals: (filterData as any)[field],
        },
      })),
    });
  }

  // For admin panel, show all users for better management
  // Add separate sections for different user states
  if (showAll !== 'true') {
    // Default behavior: only show active verified users
    andConditions.push({
      isEmailVerified: true,
      isDeleted: false,
    });
  }
  // If showAll=true, don't add any filters - show ALL users

  const whereConditions: Prisma.UserWhereInput = { AND: andConditions };

  const result = await prisma.user.findMany({
    where: whereConditions,
    skip,
    ...(limitValue !== "None" && { take: limit }),
    orderBy:
      options?.sortBy && options?.sortOrder
        ? {
            [options.sortBy]: options.sortOrder,
          }
        : {
            createdAt: "desc",
          },
    include: {
      boat: {
        select: {
          id: true,
          approvalStatus: true,
          _count: {
            select: {
              trips: true,
            },
          },
        },
      },
      booking: {
        select: {
          id: true,
        },
      },
    },
  });

  const total = await prisma.user.count({ where: whereConditions });
  const totalPage = Math.max(1, Math.ceil(total / limit));

  const processedResult = {
    user: [] as {
      id: string;
      fullName: string;
      email: string;
      phoneNumber: string | null;
      totalTrips: number;
      status?: string;
      userStatus?: string;
    }[],
    captain: [] as {
      id: string;
      fullName: string;
      email: string;
      phoneNumber: string | null;
      totalTrips: number;
      status: string;
      userStatus?: string;
    }[],
  };

  result.forEach((user) => {
    const isCaptain = user.role === "CAPTAIN";
    const id = user.id;
    const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
    const totalTrips = isCaptain
      ? user.boat?.reduce((acc, boat) => boat._count.trips, 0)
      : user.booking?.length || 0;
    const status = isCaptain ? user.boat?.[0]?.approvalStatus : "null";
    const userStatus = user.status;

    const minimalUser = {
      id,
      fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      totalTrips,
      status,
      userStatus,
    };

    if (isCaptain) {
      processedResult.captain.push(minimalUser);
    } else {
      processedResult.user.push(minimalUser);
    }
  });

  return {
    meta: {
      page,
      limit,
      total,
      totalPage,
    },
    data: processedResult,
  };
};

const getUserByIdFromDB = async (id: string) => {
  const user = await exist.isUser(id);
  let boat;
  let whereClause: any = {};
  if (user?.role === UserRoleEnum.CAPTAIN) {
    whereClause = {
      boat: {
        captain: {
          id: user?.id as string,
        },
      },
    };
    boat = await prisma.boat.findMany({
      where: {
        captain: {
          id: user?.id as string,
        },
      },
      include: {
        trips: true,
        descriptions: true,
        meetingPoint: true,
        photos: true,
        videos: true,
        fishing: true,
      },
    });
  } else if (user?.role === UserRoleEnum.USER) {
    whereClause = {
      userId: user?.id as string,
    };
  }
  // user
  const result = await prisma.booking.findMany({
    where: whereClause,
    select: select,
  });
  return {
    trip: result,
    user,
    ...(user?.role === UserRoleEnum.CAPTAIN && { boat }),
  };
};

const getMyProfileFromDB = async (id: string) => {
  const Profile = await prisma.user.findUniqueOrThrow({
    where: {
      id: id,
    },
    include: {
      paymentMethod: true,
    },
  });

  return omit(Profile, removeFields);
};

const updateMyProfileIntoDB = async (id: string, payload: any) => {
  await exist.isUser(id);
  const { user, paymentMethod } = payload;
  let result;

  if (user) {
    result = await prisma.user.update({
      where: {
        id,
      },
      data: user,
    });
  }

  if (paymentMethod) {
    result = await prisma.$transaction(
      async (tx) => {
        await tx.paymentMethod.upsert({
          where: {
            userId: id,
          },
          update: paymentMethod,
          create: {
            ...paymentMethod,
            userId: id,
          },
        });
      },
      {
        timeout: 400000,
      },
    );
    return result;
  }

  return result;
};

const updateUserRoleStatusIntoDB = async (id: string, payload: any) => {
  const result = await prisma.user.update({
    where: {
      id: id,
    },
    data: payload,
  });
  return result;
};

const sendOtp = async (user: any, payload: any) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: user.email,
      status: "ACTIVE",
      isDeleted: false,
      isEmailVerified: true,
    },
  });

  const isCorrectPassword: boolean = await bcrypt.compare(
    payload.oldPassword,
    userData.password,
  );

  if (!isCorrectPassword) {
    throw new AppError(httpStatus.FORBIDDEN, "Password incorrect!");
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.user.update({
    where: { email: user.email },
    data: {
      otp: otp,
      otpExpiry: expiresAt,
    },
  });

  const token = jwt.sign(
    { password: payload.newPassword, email: user.email },
    config.jwt.reset_password_secret as Secret,
    { expiresIn: "5m" },
  );

  // console.log(otp,token)

  const resetLink = `${front_endBaseUrl}/dashboard/reset-password/send-otp?token=${token}`;

  const html = emailBodyOTP(userData?.firstName as string, otp, resetLink);

  // await emailQueue.add('email', {
  //   to: user.email,
  //   subject: 'Your Fishing Tripper OTP Code',
  //   html: html,
  // });

  await queueEmail({
    to: user.email,
    html,
    subject: "Your Fishing Tripper OTP Code",
  });

  return null;
};

const changePassword = async (otp: string, token: string) => {
  let decoded: TokenPayload;
  try {
    decoded = jwt.verify(
      token,
      config.jwt.reset_password_secret as string,
    ) as TokenPayload;
  } catch (err) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Token is invalid or expired");
  }

  const email = decoded.email;

  if (decoded.email !== email) {
    throw new AppError(httpStatus.BAD_REQUEST, "Email mismatch in token");
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { email },
  });

  if (!user.otp || user.otp !== otp) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid OTP");
  }

  if (!user.otpExpiry || new Date(user.otpExpiry) < new Date()) {
    throw new AppError(httpStatus.BAD_REQUEST, "OTP has expired");
  }

  const hashedPassword = await bcrypt.hash(decoded.password, 12);

  await prisma.user.update({
    where: { email },
    data: {
      password: hashedPassword,
      otp: null,
      otpExpiry: null,
    },
  });

  return user;
};

export const resendUserVerificationEmail = async (email: string) => {
  const [emailVerificationLink, hashedToken] =
    verification.generateEmailVerificationLink();

  const user = await prisma.user.update({
    where: { email: email },
    data: {
      emailVerificationToken: hashedToken,
      emailVerificationTokenExpires: new Date(Date.now() + 3600 * 1000),
    },
  });

  const html = `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email Verification - Fishing Tripper</title>
  </head>
  <body style="font-family: Arial, sans-serif; background-color: #f8f9fa; margin: 0; padding: 0;">
    <table role="presentation" cellspacing="0" cellpadding="0" style="width: 100%; background-color: #f8f9fa;">
      <tr>
        <td align="center">
          <table role="presentation" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);">
            
            <!-- Logo Section -->
            <tr>
              <td style="text-align: center; padding-bottom: 30px;">
                <img src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png" alt="Fishing Tripper" style="height: 120px; width: auto;">
              </td>
            </tr>
  
            <!-- Title Section -->
            <tr>
              <td style="text-align: center;">
                <h2 style="color: #333; font-weight: bold; text-transform: capitalize; margin-bottom: 20px;">Email Verification</h2>
              </td>
            </tr>
  
            <!-- Main Message -->
            <tr>
              <td style="text-align: center;">
                <p style="font-size: 16px; color: #333;">Thank you for registering with Fishing Tripper! To complete your account setup, please verify your email address by clicking the button below.</p>
              </td>
            </tr>
  
            <!-- Verify Button -->
            <tr>
              <td style="text-align: center; padding-top: 20px;">
                <a href="${emailVerificationLink}" style="display: inline-block; padding: 12px 20px; background-color: #FF9500; color: white; font-size: 16px; font-weight: bold; text-decoration: none; border-radius: 5px;">VERIFY NOW</a>
              </td>
            </tr>
  
            <!-- Alternative Link Message -->
            <tr>
              <td style="text-align: center; padding-top: 20px;">
                <p style="font-size: 14px; color: #666;">Alternatively, you can copy and paste this URL into your browser:</p>
                <p style="font-size: 14px; word-wrap: break-word;">
                  <a href="${emailVerificationLink}" style="color: #007bff; text-decoration: none;">${emailVerificationLink}</a>
                </p>
              </td>
            </tr>
  
            <!-- Expiry Info -->
            <tr>
              <td style="text-align: center; padding-top: 20px;">
                <p style="font-size: 14px; color: #666;">The link will be valid for the next 1 hour.</p>
              </td>
            </tr>
  
            <!-- Footer Section -->
            <tr>
              <td style="text-align: center; padding-top: 30px;">
                <p style="font-size: 12px; color: #888;">Thank you for using Fishing Tripper. If you did not register for an account, please ignore this email.</p>
                <p style="font-size: 12px; color: #888;">&copy; ${new Date().getFullYear()} Fishing Tripper. All rights reserved.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;

  // const emailSender = new Email(user);
  // await emailSender.sendEmailVerificationLink('Email verification link', html);
  console.log("sending mail -------------------------------");
  await queueEmail({
    to: user.email,
    html,
    subject: "Email verification link",
  });

  console.log("mail sent-------------------------------");
  // await emailQueue.add('email', {
  //   to: user.email,
  //   subject: 'New Post Created',
  //   html: html,
  // });

  return user;
};

const verifyUserEmail = async (res: Response, token: string) => {
  const hashedToken = verification.generateHashedToken(token);
  const user = await prisma.user.findFirst({
    where: {
      emailVerificationToken: hashedToken,
    },
  });

  if (!user) {
    // throw new AppError(
    //   httpStatus.BAD_REQUEST,
    //   'Invalid email verification token.',
    // );

    res.send(failedEmailVerificationHTML(front_endBaseUrl as string));
    return;
  }

  if (
    user &&
    user.emailVerificationTokenExpires &&
    user.emailVerificationTokenExpires < new Date(Date.now())
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Email verification token has expired. Please try resending the verification email again.",
    );
  }
  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationTokenExpires: null,
    },
  });

  if (updatedUser.isEmailVerified) {
    res.send(successEmailVerificationHTML());
    // setTimeout(() => {
    //   res.redirect(front_endBaseUrl as string);
    // }, 2000);
    return;
  }

  return updatedUser;
};

const support = async (
  userId: string,
  payload: { name: string; email: string; message: string },
) => {
  // User validation is optional - all needed info comes from the request body
  if (userId) {
    try {
      await exist.isUser(userId);
    } catch {
      // User not found is okay - we use payload data anyway
    }
  }
  const adminEmail = config.admin_mail!;
  const html = generateEmailBodyofSupport(
    payload.name,
    payload.email,
    payload.message,
  );

  // await emailQueue.add('email', {
  //   to: adminEmail,
  //   subject: `New Fishing Trip Inquiry from ${payload.name}`,
  //   html: html,
  // });

  await queueEmail({
    to: adminEmail,
    html,
    subject: `New Contact Form Submission from ${payload.name}`,
  });
};

const removeUser = async (id: string) => {
  await exist.isUser(id);
  const result = await prisma.user.update({
    where: {
      id: id,
    },
    data: {
      isDeleted: true,
    },
  });

  const html = getUserRemovalEmailBody(
    result?.firstName ?? "",
    "fishingTripper@gmail.com",
  );

  await queueEmail({
    to: result.email,
    html,
    subject: "Your account has been deleted",
  });

  return omit(result, [
    "password",
    "emailVerificationToken",
    "emailVerificationTokenExpires",
    "otp",
    "otpExpiry",
  ]);
};

// Hard delete for testing purposes (use with caution)
const hardDeleteUser = async (id: string) => {
  const user = await exist.isUser(id);
  
  // Delete related data first (if any)
  // Note: Add more related table deletions as needed
  
  const result = await prisma.user.delete({
    where: {
      id: id,
    },
  });

  console.log(`🗑️ HARD DELETED user: ${user.email} (ID: ${id})`);
  
  return {
    message: `User ${user.email} permanently deleted`,
    deletedUser: omit(result, ["password"])
  };
};

const sendEmailMoreInfoToCaptain = async (captainId: string) => {
  const user = await prisma.user.findUniqueOrThrow({
    where: {
      id: captainId,
    },
  });

  const html = emailBodyRequestMoreInfo();

  // await emailQueue.add('email', {
  //   to: user.email,
  //   subject: 'Required More Information',
  //   html: html,
  // });

  await queueEmail({
    to: user.email,
    html,
    subject: "Required More Information",
  });
};

const sendEmailForResetPasswordToCaptain = async (captainId: string) => {
  const user = await prisma.user.findUniqueOrThrow({
    where: {
      id: captainId,
    },
  });

  // console.log(user)

  const resetLink = `${front_endBaseUrl}/dashboard/reset-password`;
  const html = emailBodyPasswordReset(resetLink);

  await queueEmail({
    to: user.email,
    html,
    subject: "Reset Your Password - Fishing Tripper",
  });
};

async function cancelSubscriptionService(id: string) {
  const captain = await prisma.user.findUnique({
    where: { id },
    select: {
      customerId: true,
      boat: {
        select: {
          id: true,
          booking: {
            select: {
              id: true,
              status: true,
              tripDate: true,
            },
          },
        },
      },
    },
  });

  if (!captain?.customerId) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      `This captain has no stripe account`,
    );
  }

  let subscriptions;
  try {
    subscriptions = await stripe.subscriptions.list({
      customer: captain.customerId,
      status: "active",
      limit: 1, // since user can only have one
    });

    if (subscriptions.data.length === 0) {
      throw new AppError(httpStatus.NOT_FOUND, "No active subscription found");
    }

    // check if there any trip available or not by its status if available then do not cancel the subscriptions

    const trips = captain.boat.map((boat) => {
      if (boat.booking.length > 0) {
        const today = new Date(Date.now());
        return boat.booking.map((booking) => {
          const tripDate = new Date(booking.tripDate);
          if (tripDate > today && booking.status !== "CANCEL") {
            return false; // in future captain has trips so can't cancel the subscriptions
          }
        });
      }
      {
        return true;
      }
    });

    if (trips.flat().includes(false)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "You have trips in the future. Please cancel the trip before canceling the subscription",
      );
    }

    const subscription = subscriptions && subscriptions.data[0];

    if (!subscription) {
      throw new AppError(httpStatus.NOT_FOUND, "No active subscription found");
    }
    const cancelSubscription = await stripe.subscriptions.cancel(
      subscription.id,
    );
    return cancelSubscription;
  } catch (error) {
    console.log(error);
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `${(error as Error).message || "Failed to cancel subscription!"}`,
    );
  }
}

// manually enabling the charge
async function makeChargeEnable(accountId: string, userId: string) {
  // Validate accountId is provided and not empty
  if (!accountId || accountId.trim() === "") {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Your account is not currently charge-enabled by Stripe. Please complete your Stripe account setup first.",
    );
  }

  try {
    const account = await stripe.accounts.retrieve(accountId);

    if (!account) {
      throw new AppError(httpStatus.NOT_FOUND, "Stripe account not found");
    }

    console.log(account.charges_enabled, account);
    // Check if charges are enabled for this account
    if (account.charges_enabled && account.details_submitted) {
      // Update user operation property to charge enable true
      // Assuming you have a User model with updateOne method
      const user = await prisma.user.update({
        where: {
          id: userId,
          role: "CAPTAIN",
        },
        data: {
          chargeEnable: true,
        },
      });

      return user;
    } else {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Charges are not enabled for this Stripe account. Additional verification may be required.",
      );
    }
  } catch (e: any) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `${e.message ?? "Something went wrong"}`,
    );
  }
}

export const UserServices = {
  registerUserIntoDB,
  getAllUsersFromDB,
  getMyProfileFromDB,
  updateMyProfileIntoDB,
  updateUserRoleStatusIntoDB,
  sendOtp,
  resendUserVerificationEmail,
  verifyUserEmail,
  activeStripeAccount,
  support,
  getUserByIdFromDB,
  removeUser,
  hardDeleteUser,
  sendEmailMoreInfoToCaptain,
  sendEmailForResetPasswordToCaptain,
  changePassword,
  cancelSubscriptionService,
  makeChargeEnable,
};
