/** @format */

import { RegisterType } from "@prisma/client";
import { Request, Response } from "express";
import httpStatus from "http-status";
import AppError from "../../errors/AppError";
import { front_endBaseUrl } from "../../utils/baseUrl";
import catchAsync from "../../utils/catchAsync";
import pickValidFields from "../../utils/pickValidFields";
import prisma from "../../utils/prisma";
import sendResponse from "../../utils/sendResponse";
import { setAccessToken } from "../Auth/auth.utils";
import { UserServices } from "./services/user.service";

const registerUser = catchAsync(async (req, res) => {
  const result = await UserServices.registerUserIntoDB(req.body);
  if (
    (req.body.registerType as RegisterType) === RegisterType.GOOGLE &&
    result &&
    result.accessToken
  ) {
    await setAccessToken(res, result.accessToken);
  }

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message:
      "User registered successfully. Please check your email for the verification link.",
    data: result,
  });
});

const getAllUsers = catchAsync(async (req, res) => {
  const options = pickValidFields(req.query, [
    "page",
    "limit",
    "sortBy",
    "sortOrder",
  ]);
  const filter = pickValidFields(req.query, ["role", "searchTerm"]);
  const result = await UserServices.getAllUsersFromDB(filter, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Users Retrieve successfully",
    data: result,
  });
});

const getUserById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await UserServices.getUserByIdFromDB(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User retrieved successfully",
    data: result,
  });
});

const resendUserVerificationEmail = catchAsync(async (req, res) => {
  const { email } = req.body;
  const result = await UserServices.resendUserVerificationEmail(email);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Verification email sent successfully",
    data: result,
  });
});

const verifyUserEmail = catchAsync(async (req, res) => {
  const { token } = req.params;
  const verifiedUser = await UserServices.verifyUserEmail(res, token);
  res.redirect(front_endBaseUrl as string);
  // sendResponse(res, {
  //   success: true,
  //   statusCode: httpStatus.OK,
  //   message: 'User verified successfully.',
  //   data: verifiedUser,
  // });
});

const getMyProfile = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const id = req.user.id;
    const result = await UserServices.getMyProfileFromDB(id);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: "Profile retrieved successfully",
      data: result,
    });
  },
);

const updateMyProfile = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const id = req.user?.id;
    const result = await UserServices.updateMyProfileIntoDB(id, req.body);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: "User profile updated successfully",
      data: result,
    });
  },
);

const updateUserRoleStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await UserServices.updateUserRoleStatusIntoDB(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User updated successfully",
    data: result,
  });
});

const sendOtp = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await UserServices.sendOtp(user, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "OTP Send successfully",
    data: result,
  });
});

const activeStripeAccount = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const id = req.user?.id;

    const result = await UserServices.activeStripeAccount(id);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: "Account link created successfully",
      data: result,
    });
  },
);

const support = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const id = req.user?.id;
    const result = await UserServices.support(id, req.body);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: "Message sent successfully",
      data: result,
    });
  },
);

const removeUser = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await UserServices.removeUser(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User deleted successfully",
    data: result,
  });
});

const hardDeleteUser = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await UserServices.hardDeleteUser(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User permanently deleted (HARD DELETE)",
    data: result,
  });
});

const sendEmailMoreInfoToCaptain = catchAsync(async (req, res) => {
  const { captainId } = req.params;
  const result = await UserServices.sendEmailMoreInfoToCaptain(captainId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Email sent successfully",
    data: result,
  });
});

const sendEmailForResetPasswordToCaptain = catchAsync(async (req, res) => {
  const { captainId } = req.params;
  const result =
    await UserServices.sendEmailForResetPasswordToCaptain(captainId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Email sent successfully",
    data: result,
  });
});

const changePassword = catchAsync(async (req, res) => {
  const { otp, token } = req.body;
  const result = await UserServices.changePassword(otp, token);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Password changed successfully",
    data: result,
  });
});

const cancelSubscriptionController = catchAsync(async (req, res) => {
  // @ts-ignore
  const id = req.user.id;
  const canceled = await UserServices.cancelSubscriptionService(id);

  return res.status(200).json({
    success: true,
    message: "Subscription canceled successfully",
    canceled,
  });
});

const chargeEnable = catchAsync(async (req, res) => {
  const { stripeAccount } = req.query;

  //@ts-ignore
  const captainId = req?.user?.id;

  const user = await prisma.user.findUnique({
    where: {
      id: captainId,
      role: "CAPTAIN",
    },
    select: {
      chargeEnable: true,
      customerId: true,
      accountId: true,
      role: true,
    },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.chargeEnable) {
    throw new AppError(httpStatus.BAD_REQUEST, "Charge already enabled");
  }

  if (!user?.customerId) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      `This captain has no stripe account'`,
    );
  }

  if (user.accountId !== stripeAccount) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      `Stripe merchant account mismatch`,
    );
  }

  const enableCharge = await UserServices.makeChargeEnable(
    stripeAccount,
    captainId,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Charge enable successfully",
    data: enableCharge,
  });
});

export const UserControllers = {
  registerUser,
  getAllUsers,
  getMyProfile,
  updateMyProfile,
  updateUserRoleStatus,
  sendOtp,
  resendUserVerificationEmail,
  verifyUserEmail,
  activeStripeAccount,
  support,
  getUserById,
  removeUser,
  hardDeleteUser,
  sendEmailMoreInfoToCaptain,
  sendEmailForResetPasswordToCaptain,
  changePassword,
  cancelSubscriptionController,
  chargeEnable,
};
