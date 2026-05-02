/** @format */

import { UserRoleEnum } from "@prisma/client";
import express, { NextFunction, Request, Response } from "express";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { BookingControllers } from "./Booking.controller";
import { BookingValidation } from "./Booking.validation";

const router = express.Router();

// cancel booking by bookingId
router.put(
  "/cancel-booking/:bookingId",
  auth(
    UserRoleEnum.USER,
    UserRoleEnum.CAPTAIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.SUPERADMIN,
  ),
  BookingControllers.cancelBooking,
);

router.get(
  "/dashboard",
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  BookingControllers.adminDashboard,
);

router.get(
  "/calendar",
  auth(UserRoleEnum.CAPTAIN),
  BookingControllers.calendar,
);

// Optional auth middleware - allows both authenticated and unauthenticated requests
const optionalAuth = async (
  req: Request & { user?: any },
  _res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader) {
      const token = authHeader.startsWith("Bearer ")
        ? authHeader.substring(7)
        : authHeader;
      const { Secret } = require("jsonwebtoken");
      const config = require("../../../config").default;
      const { verifyToken } = require("../../utils/verifyToken");

      const verifyUserToken = verifyToken(
        token,
        config.jwt.access_secret as typeof Secret,
      );
      req.user = verifyUserToken;
    }
    // If no token, continue without user - allows group inquiries
    next();
  } catch (error) {
    // If token is invalid, continue without user
    next();
  }
};

router.post(
  "/",
  optionalAuth,
  validateRequest(BookingValidation.payAmountForBookingsValidationSchema),
  BookingControllers.payAmountForBookings,
);

router.get(
  "/",
  auth(
    UserRoleEnum.USER,
    UserRoleEnum.CAPTAIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.SUPERADMIN,
  ),
  BookingControllers.getAllBooking,
);

router.get("/:bookingId", BookingControllers.getSingleBooking);

router.put(
  "/:id",
  //  validateRequest(BookingValidation.createBookingValidationSchema),
  BookingControllers.updateBooking,
);

router.delete("/:id", BookingControllers.deleteBooking);

router.get(
  "/booking/my-booking",
  auth(UserRoleEnum.USER, UserRoleEnum.CAPTAIN),
  BookingControllers.getMyTripFromDB,
);

router.post(
  "/send-email-captain/:captainId",
  auth(UserRoleEnum.USER, UserRoleEnum.CAPTAIN),
  BookingControllers.sendEmailToCaptain,
);

export const BookingRoutes = router;
