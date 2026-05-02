import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import httpStatus from 'http-status';

const getAPIDocumentation = catchAsync(async (req: Request, res: Response) => {
  const docsObject = {
    success: true,
    message: "Fishing Tripper API v1",
    version: "1.0.0",
    API_ENDPOINTS: {
      init: [
        {
          GET: "/",
          body: null,
          description: "Health check endpoint"
        }
      ],
      AUTH: [
        {
          title: "Authentication API",
          description: "Authentication related endpoints"
        },
        {
          POST: "/api/v1/auth/login",
          body: {
            email: "string",
            password: "string"
          },
          description: "User login"
        },
        {
          GET: "/api/v1/auth/google",
          body: null,
          description: "Google OAuth login"
        },
        {
          GET: "/api/v1/auth/google/callback",
          body: null,
          description: "Google OAuth callback"
        },
        {
          GET: "/api/v1/auth/success",
          body: null,
          description: "Google OAuth success"
        },
        {
          GET: "/api/v1/auth/google/logout",
          body: null,
          description: "Google OAuth logout"
        },
        {
          GET: "/api/v1/auth/facebook",
          body: null,
          description: "Facebook OAuth login"
        },
        {
          GET: "/api/v1/auth/facebook/callback",
          body: null,
          description: "Facebook OAuth callback"
        },
        {
          GET: "/api/v1/auth/facebook/success",
          body: null,
          description: "Facebook OAuth success"
        },
        {
          GET: "/api/v1/auth/facebook/logout",
          body: null,
          description: "Facebook OAuth logout"
        },
        {
          POST: "/api/v1/auth/forget-password",
          body: {
            email: "string"
          },
          description: "Send password reset email"
        },
        {
          GET: "/api/v1/auth/verify",
          body: null,
          description: "Verify email token"
        },
        {
          POST: "/api/v1/auth/reset-password",
          body: {
            token: "string",
            newPassword: "string"
          },
          description: "Reset password with token"
        },
        {
          POST: "/api/v1/auth/test-mail",
          body: {
            email: "string"
          },
          description: "Test email functionality"
        }
      ],
      USERS: [
        {
          title: "User Management API",
          description: "User management related endpoints"
        },
        {
          POST: "/api/v1/users/register",
          body: {
            name: "string",
            email: "string",
            password: "string",
            role: "USER | CAPTAIN | ADMIN | SUPERADMIN"
          },
          description: "User registration"
        },
        {
          POST: "/api/v1/users/resend-verification-email",
          body: {
            email: "string"
          },
          description: "Resend email verification"
        },
        {
          GET: "/api/v1/users",
          body: null,
          Token: "Required (ADMIN/SUPERADMIN)",
          description: "Get all users"
        },
        {
          GET: "/api/v1/users/me",
          body: null,
          Token: "Required",
          description: "Get current user profile"
        },
        {
          GET: "/api/v1/users/:id",
          body: null,
          Token: "Required (ADMIN/SUPERADMIN)",
          description: "Get user by ID"
        },
        {
          PUT: "/api/v1/users/update-profile",
          body: {
            name: "string",
            phone: "string",
            address: "object"
          },
          Token: "Required",
          description: "Update user profile"
        },
        {
          GET: "/api/v1/users/verify-email/:token",
          body: null,
          description: "Verify user email with token"
        },
        {
          PUT: "/api/v1/users/update-user/:id",
          body: {
            role: "string",
            status: "string"
          },
          Token: "Required (ADMIN)",
          description: "Update user role/status"
        },
        {
          POST: "/api/v1/users/send-otp",
          body: {
            phone: "string"
          },
          Token: "Required",
          description: "Send OTP for phone verification"
        },
        {
          POST: "/api/v1/users/change-password",
          body: {
            oldPassword: "string",
            newPassword: "string"
          },
          Token: "Required",
          description: "Change user password"
        },
        {
          POST: "/api/v1/users/active-stripe-account",
          body: {
            stripeAccountId: "string"
          },
          Token: "Required (USER/CAPTAIN)",
          description: "Activate Stripe account"
        },
        {
          POST: "/api/v1/users/cancel-subscriptions",
          body: {
            subscriptionId: "string"
          },
          Token: "Required (CAPTAIN)",
          description: "Cancel subscriptions"
        },
        {
          PATCH: "/api/v1/users/stripe/charge-enable",
          body: null,
          Token: "Required (CAPTAIN)",
          description: "Enable Stripe charges"
        },
        {
          POST: "/api/v1/users/support",
          body: {
            name: "string",
            email: "string",
            message: "string"
          },
          description: "Send support message"
        },
        {
          POST: "/api/v1/users/send-email-more-info/:captainId",
          body: {
            message: "string"
          },
          Token: "Required (ADMIN/SUPERADMIN)",
          description: "Send more info email to captain"
        },
        {
          POST: "/api/v1/users/send-email-reset-password/:captainId",
          body: null,
          Token: "Required (ADMIN/SUPERADMIN)",
          description: "Send password reset to captain"
        },
        {
          DELETE: "/api/v1/users/:id",
          body: null,
          Token: "Required (ADMIN/SUPERADMIN)",
          description: "Soft delete user"
        },
        {
          DELETE: "/api/v1/users/hard-delete/:id",
          body: null,
          Token: "Required (SUPERADMIN)",
          description: "Hard delete user"
        }
      ],
      BOATS: [
        {
          title: "Boat Management API",
          description: "Boat and trip management endpoints"
        },
        {
          POST: "/api/v1/boat",
          body: {
            name: "string",
            location: "string",
            capacity: "number",
            price: "number",
            description: "string",
            images: "array"
          },
          Token: "Required",
          description: "Create new boat"
        },
        {
          GET: "/api/v1/boat",
          body: null,
          description: "Get all boats"
        },
        {
          GET: "/api/v1/boat/get-boat-for-every-city",
          body: null,
          description: "Get boats grouped by city"
        },
        {
          GET: "/api/v1/boat/my-boat",
          body: null,
          Token: "Required (CAPTAIN)",
          description: "Get captain's boats"
        },
        {
          GET: "/api/v1/boat/get-captain/:captainId",
          body: null,
          Token: "Required (ADMIN/SUPERADMIN)",
          description: "Get boats by captain ID"
        },
        {
          GET: "/api/v1/boat/:boatId",
          body: null,
          description: "Get boat by ID"
        },
        {
          PATCH: "/api/v1/boat/status/:boatId",
          body: {
            status: "string"
          },
          Token: "Required (ADMIN/SUPERADMIN)",
          description: "Update boat status"
        },
        {
          PUT: "/api/v1/boat/:boatId",
          body: {
            name: "string",
            location: "string",
            capacity: "number",
            price: "number"
          },
          Token: "Required (CAPTAIN)",
          description: "Update boat"
        },
        {
          DELETE: "/api/v1/boat/:boatId",
          body: null,
          Token: "Required",
          description: "Delete boat"
        },
        {
          POST: "/api/v1/boat/:boatId/create-trip",
          body: {
            startDate: "string",
            endDate: "string",
            price: "number",
            capacity: "number"
          },
          Token: "Required (CAPTAIN)",
          description: "Create group charter trip"
        },
        {
          GET: "/api/v1/boat/trip/:tripId",
          body: null,
          Token: "Required (CAPTAIN)",
          description: "Get single trip"
        },
        {
          PATCH: "/api/v1/boat/trip/:tripId",
          body: {
            startDate: "string",
            endDate: "string",
            price: "number"
          },
          Token: "Required (CAPTAIN)",
          description: "Update trip"
        },
        {
          DELETE: "/api/v1/boat/trip/:tripId",
          body: null,
          Token: "Required (CAPTAIN)",
          description: "Delete trip"
        }
      ],
      BOOKINGS: [
        {
          title: "Booking Management API",
          description: "Booking and payment related endpoints"
        },
        {
          POST: "/api/v1/booking",
          body: {
            boatId: "string",
            startDate: "string",
            endDate: "string",
            passengers: "number",
            paymentMethodId: "string"
          },
          Token: "Optional",
          description: "Create booking and payment"
        },
        {
          GET: "/api/v1/booking",
          body: null,
          Token: "Required",
          description: "Get all bookings"
        },
        {
          GET: "/api/v1/booking/:bookingId",
          body: null,
          description: "Get single booking"
        },
        {
          PUT: "/api/v1/booking/:id",
          body: {
            status: "string"
          },
          description: "Update booking"
        },
        {
          DELETE: "/api/v1/booking/:id",
          body: null,
          description: "Delete booking"
        },
        {
          PUT: "/api/v1/booking/cancel-booking/:bookingId",
          body: {
            reason: "string"
          },
          Token: "Required",
          description: "Cancel booking"
        },
        {
          GET: "/api/v1/booking/dashboard",
          body: null,
          Token: "Required (ADMIN/SUPERADMIN)",
          description: "Get admin dashboard data"
        },
        {
          GET: "/api/v1/booking/calendar",
          body: null,
          Token: "Required (CAPTAIN)",
          description: "Get captain calendar data"
        },
        {
          GET: "/api/v1/booking/booking/my-booking",
          body: null,
          Token: "Required",
          description: "Get user's bookings"
        },
        {
          POST: "/api/v1/booking/send-email-captain/:captainId",
          body: {
            message: "string",
            subject: "string"
          },
          Token: "Required",
          description: "Send email to captain"
        }
      ],
      FILE_UPLOAD: [
        {
          title: "File Upload API",
          description: "File upload and management endpoints"
        },
        {
          POST: "/api/v1/file/upload",
          body: {
            files: "multipart/form-data"
          },
          Token: "Required (USER/CAPTAIN)",
          description: "Upload multiple images"
        },
        {
          POST: "/api/v1/file/delete-file",
          body: {
            fileUrl: "string"
          },
          Token: "Required (USER/CAPTAIN)",
          description: "Delete file from storage"
        }
      ],
      WEBHOOKS: [
        {
          title: "Webhook API",
          description: "External service webhooks"
        },
        {
          POST: "/api/v1/stripe-webhook",
          body: "raw",
          description: "Stripe webhook for payment events"
        }
      ],
      ADMIN: [
        {
          title: "Admin Dashboard",
          description: "Admin panel and monitoring"
        },
        {
          GET: "/admin/queues",
          body: null,
          description: "Job queue dashboard"
        }
      ]
    }
  };

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'API Documentation retrieved successfully',
    data: docsObject,
  });
});

export const DocsController = {
  getAPIDocumentation,
};