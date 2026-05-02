import { UserRoleEnum } from '@prisma/client';
import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { UserControllers } from './user.controller';
import { UserValidations } from './user.validation';
const router = express.Router();

router.post(
  '/register',
  validateRequest(UserValidations.registerUser),
  UserControllers.registerUser,
);

router.post(
  '/resend-verification-email',
  UserControllers.resendUserVerificationEmail,
);

router.get(
  '/',
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  UserControllers.getAllUsers,
);

router.get(
  '/me',
  auth(
    UserRoleEnum.USER,
    UserRoleEnum.ADMIN,
    UserRoleEnum.SUPERADMIN,
    UserRoleEnum.CAPTAIN,
  ),
  UserControllers.getMyProfile,
);

router.get(
  '/:id',
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  UserControllers.getUserById,
);

router.put(
  '/update-profile',
  auth('USER', 'ADMIN', 'CAPTAIN', 'SUPERADMIN'),
  UserControllers.updateMyProfile,
);

router.get('/verify-email/:token', UserControllers.verifyUserEmail);

router.put(
  '/update-user/:id',
  auth('ADMIN'),
  UserControllers.updateUserRoleStatus,
);

router.post(
  '/send-otp',
  auth('USER', 'ADMIN', 'CAPTAIN', 'SUPERADMIN'),
  UserControllers.sendOtp,
);

router.post(
  '/change-password',
  auth('USER', 'ADMIN', 'CAPTAIN', 'SUPERADMIN'),
  UserControllers.changePassword,
);

router.post(
  '/active-stripe-account',
  auth(UserRoleEnum.USER, UserRoleEnum.CAPTAIN),
  UserControllers.activeStripeAccount,
);

// cancel subscriptions
router.post(
  '/cancel-subscriptions',
  auth(UserRoleEnum.CAPTAIN),
  UserControllers.cancelSubscriptionController,
);

// manually enabling the charge
router.patch(
  '/stripe/charge-enable',
  auth(UserRoleEnum.CAPTAIN),
  UserControllers.chargeEnable,
);

router.post(
  '/support',
  // auth(UserRoleEnum.USER, UserRoleEnum.CAPTAIN),
  validateRequest(UserValidations.support),
  UserControllers.support,
);

router.post(
  '/send-email-more-info/:captainId',
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  UserControllers.sendEmailMoreInfoToCaptain,
);

router.post(
  '/send-email-reset-password/:captainId',
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  UserControllers.sendEmailForResetPasswordToCaptain,
);

router.delete(
  '/:id',
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  UserControllers.removeUser,
);

// Hard delete route for testing (SUPERADMIN only for safety)
router.delete(
  '/hard-delete/:id',
  auth(UserRoleEnum.SUPERADMIN),
  UserControllers.hardDeleteUser,
);

export const UserRouters = router;
