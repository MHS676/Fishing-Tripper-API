/** @format */

import { Request, RequestHandler, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync";
import pickValidFields from "../../utils/pickValidFields";
import sendResponse from "../../utils/sendResponse";
import { BookingServices } from "./Booking.service";

const payAmountForBookings: RequestHandler = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const user = req.user;

    console.log("💳 Payment request received:", {
      userId: user?.id,
      body: req.body,
    });

    try {
      const result = await BookingServices.payAmountForBookings(
        user?.id,
        req.body,
      );
      console.log("✅ Payment successful:", result);
      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Payment created successfully",
        data: result,
      });
    } catch (error: any) {
      console.error("❌ Payment failed:", error);
      throw error;
    }
  },
);

const getAllBooking: RequestHandler = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const options = pickValidFields(req.query, [
      "page",
      "limit",
      "sortBy",
      "sortOrder",
    ]);

    const user = req.user;

    const result = await BookingServices.getAllBookingFromDB(
      user?.id,
      user?.role,
      req.query,
      options,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Bookings retrieved successfully",
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleBooking: RequestHandler = catchAsync(async (req, res) => {
  const result = await BookingServices.getSingleBookingFromDB(
    req.params.bookingId,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking retrieved successfully",
    data: result,
  });
});

const updateBooking: RequestHandler = catchAsync(async (req, res) => {
  const result = await BookingServices.updateBookingIntoDB(
    req.params.id,
    req.body,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking updated successfully",
    data: result,
  });
});

const deleteBooking: RequestHandler = catchAsync(async (req, res) => {
  const result = await BookingServices.deleteBookingFromDB(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking deleted successfully",
    data: result,
  });
});

const getMyTripFromDB: RequestHandler = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await BookingServices.getMyTripFromDB(
      req.user.id,
      req.user.role,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Trip retrieved successfully",
      data: result,
    });
  },
);

const sendEmailToCaptain = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    await BookingServices.sendEmailToCaptain(
      req.user.id,
      req.params.captainId,
      req.body,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Email sent successfully",
      data: null,
    });
  },
);

const calendar = async (req: Request & { user?: any }, res: Response) => {
  const result = await BookingServices.calendar(req.user.id, req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Calendar retrieved successfully",
    data: result,
  });
};

const adminDashboard = async (req: Request & { user?: any }, res: Response) => {
  const result = await BookingServices.adminDashboard();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Dashboard retrieved successfully",
    data: result,
  });
};

const cancelBooking = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingServices.cancelBooking(req.params.bookingId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Booking canceled successfully",
    data: result,
  });
});

export const BookingControllers = {
  getAllBooking,
  getSingleBooking,
  updateBooking,
  deleteBooking,
  payAmountForBookings,
  getMyTripFromDB,
  sendEmailToCaptain,
  calendar,
  adminDashboard,
  cancelBooking,
};
