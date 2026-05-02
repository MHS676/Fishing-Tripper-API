/** @format */

import { RegisterType, User, UserRoleEnum } from "@prisma/client";
import * as bcrypt from "bcrypt";
import httpStatus from "http-status";
import { Secret } from "jsonwebtoken";
import { omit } from "lodash";
import config from "../../../../config";
import AppError from "../../../errors/AppError";
import { generateToken } from "../../../utils/generateToken";
import prisma from "../../../utils/prisma";
import { queueEmail } from "../../../queue/queues/email/email-service";
import { captainSignupNotificationEmail } from "../email/captain-signup-notification";
import { resendUserVerificationEmail, stripe } from "./user.service";

export const registerUserIntoDB = async (
  payload: User,
): Promise<
  | {
      name: string;
      email: string;
      role: UserRoleEnum;
      accessToken: string | null;
    }
  | undefined
> => {
  const resignType = payload.registerType || RegisterType.EMAILPASS;
  let password =
    resignType === RegisterType.EMAILPASS
      ? payload.password
      : config.default_oauth_pass!;

  // if the register type is google then first check if the user is exist if it is then just create access token for that user. If that user is not exist then create new user.

  const isUserExist = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });

  if (resignType === RegisterType.GOOGLE) {
    if (isUserExist) {
      const accessToken = generateToken(
        {
          id: isUserExist.id,
          name: isUserExist.firstName + " " + isUserExist.lastName,
          email: isUserExist.email,
          role: isUserExist.role,
        },
        config.jwt.access_secret as Secret,
        config.jwt.access_expires_in as string,
      );
      return {
        accessToken,
        email: isUserExist.email,
        name: isUserExist.firstName + " " + isUserExist.lastName,
        role: isUserExist.role,
      };
    } else {
      password = config.default_oauth_pass!;
      const hashedPassword: string = await bcrypt.hash(password, 12);
      const userData = {
        ...payload,
        password: hashedPassword,
        registerType: RegisterType.GOOGLE,
        isEmailVerified: true,
        isDeleted: false,
      };
      try {
        const customer = await stripe.customers.create({
          email: payload.email,
        });
        const createUser = await prisma.user.create({
          data: {
            ...userData,
            customerId: customer.id,
          },
        });
        const accessToken = generateToken(
          {
            id: createUser.id,
            name: createUser.firstName + " " + createUser.lastName,
            email: createUser.email,
            role: createUser.role,
          },
          config.jwt.access_secret as Secret,
          config.jwt.access_expires_in as string,
        );
        return {
          accessToken,
          email: createUser.email,
          name: createUser.firstName + " " + createUser.lastName,
          role: createUser.role,
        };
      } catch (error) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          `${(error as Error).message || "Something went wrong while creating user!"}`,
        );
      }
    }
  }
  // EMAIL & PASSWORD registration flow
  if (resignType === RegisterType.EMAILPASS) {
    // Smart user existence check
    if (isUserExist) {
      // If user is soft-deleted, allow re-registration by updating existing record
      if (isUserExist.isDeleted) {
        console.log('Reactivating soft-deleted user:', isUserExist.email);
        // Continue to update the existing user instead of creating new
      }
      // If user exists and is not verified, allow re-registration
      else if (!isUserExist.isEmailVerified) {
        console.log('Updating unverified user:', isUserExist.email);
        // Continue to update the existing user instead of creating new
      }
      // If user exists, is verified, and not deleted - then reject
      else if (isUserExist.isEmailVerified && !isUserExist.isDeleted) {
        throw new AppError(httpStatus.BAD_REQUEST, "User already exists and is active");
      }
    }

    // Create new user with hashed password and stripe customer
    const hashedPassword: string = await bcrypt.hash(password as string, 12);

    const userData: any = {
      ...payload,
      password: hashedPassword,
      registerType: RegisterType.EMAILPASS,
      isEmailVerified: false,
      isDeleted: false,
    };

    try {
      let created;
      
      // If user exists (soft-deleted or unverified), update instead of create
      if (isUserExist && (isUserExist.isDeleted || !isUserExist.isEmailVerified)) {
        console.log(`Updating existing user: ${isUserExist.email} (deleted: ${isUserExist.isDeleted}, verified: ${isUserExist.isEmailVerified})`);
        
        // Create customer if they don't have one
        let customerId = isUserExist.customerId;
        if (!customerId) {
          const customer = await stripe.customers.create({
            email: payload.email,
          });
          customerId = customer.id;
        }

        created = await prisma.user.update({
          where: { id: isUserExist.id },
          data: {
            ...userData,
            customerId: customerId,
            isDeleted: false, // Reactivate if was deleted
            isEmailVerified: false, // Reset verification status
          },
        });
        
        console.log(`✅ Successfully updated/reactivated user: ${created.email}`);
      } else {
        // Create new user
        const customer = await stripe.customers.create({
          email: payload.email,
        });

        created = await prisma.user.create({
          data: {
            ...userData,
            customerId: customer.id,
          },
        });
        
        console.log(`✅ Successfully created new user: ${created.email}`);
      }

      // return user info without sensitive fields
      const safe = omit(created, [
        "password",
        "otp",
        "emailVerificationToken",
        "emailVerificationTokenExpires",
      ]);

      // send the email verification email
      await resendUserVerificationEmail(created.email);

      // If user is a captain, send notification email to admin
      if (created.role === UserRoleEnum.CAPTAIN) {
        try {
          const adminEmail = config.admin_mail!;
          const captainName =
            `${created.firstName ?? ""} ${created.lastName ?? ""}`.trim();

          await queueEmail({
            to: adminEmail,
            subject: `🎣 New Captain Registration - ${captainName}`,
            html: captainSignupNotificationEmail({
              captainName,
              captainEmail: created.email,
              captainPhone: created.phoneNumber || undefined,
              registeredAt: new Date(created.createdAt).toLocaleString(
                "en-US",
                {
                  dateStyle: "full",
                  timeStyle: "short",
                },
              ),
            }),
          });
        } catch (emailError) {
          // Log error but don't fail registration
          console.error(
            "Failed to send captain notification email:",
            emailError,
          );
        }
      }

      return {
        name: `${created.firstName ?? ""} ${created.lastName ?? ""}`.trim(),
        email: created.email,
        role: created.role,
        accessToken: null,
        user: safe,
      } as any;
    } catch (error) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `${(error as Error).message || "Something went wrong while creating user!"}`,
      );
    }
  }
};
