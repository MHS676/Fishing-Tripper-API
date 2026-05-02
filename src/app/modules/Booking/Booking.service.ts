/** @format */

import {
  ApprovalStatus,
  Booking,
  BookingStatus,
  BookingType,
  PaymentStatus,
  UserRoleEnum,
  UserStatus,
} from "@prisma/client";
import { eachDayOfInterval, endOfMonth, format, startOfMonth } from "date-fns";
import httpStatus from "http-status";
import { groupBy } from "lodash";
import config from "../../../config";
import AppError from "../../errors/AppError";
import { IPaginationOptions } from "../../interface/pagination.type";
import { front_endBaseUrl } from "../../utils/baseUrl";
import { calculatePagination } from "../../utils/calculatePagination";
import { exist } from "../../utils/exist";
import prisma from "../../utils/prisma";

import { queueEmail } from "../../queue/queues/email/email-service";
import { stripe } from "../User/services/user.service";
import {
  emailBodyOfUserBookingConfirmation,
  sendEmailBodyToCaptain,
} from "./Booking.contant";
import { StripeWebhookPayload } from "./booking.types";
import { emailBodyOfBookingCancellation } from "./email/booking-cancelation";
import { bookingCancellationCaptainMail } from "./email/booking-cancelation-captain-mail";
import {
  bookingNotificationEmailBodyForCustomer,
  I_CustomerMailBodyPayload,
} from "./email/customer-booking-confirmation-mail";
import {
  bookingNotificationEmailBodyForCaptain,
  I_MailBodyPayload,
} from "./email/email-template-for-captain";
import { sharedTripSignupNotificationEmail } from "./email/shared-trip-signup-notification";

export interface TimelineEvents {
  today: Booking[];
  tomorrow: Booking[];
  thisWeek: Booking[];
  thisMonth: Booking[];
}

export const select = {
  id: true,
  bookingType: true,
  userId: true,
  tripDate: true,
  payDue: true,
  payFirst: true,
  status: true,
  groupSize: true,
  boat: {
    select: {
      captain: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
        },
      },
      boatType: true,
      description: true,
      guests: true,
      meetingPoint: true,
      photos: true,
      videos: true,
    },
  },
  trip: {
    select: {
      duration: true,
      tripDays: true,
      tripName: true,
      departureTime: true,
      price: true,
    },
  },
};

// pm_1RfDyDPs8mVJ1TARNsnVcK3A paymentMethodId from frontend
// pm_1RfDytPs8mVJ1TARqgutvROl paymentMethodId from frontend

// Helper function to ensure valid Stripe customer exists
const ensureStripeCustomer = async (user: any): Promise<string> => {
  let customerId = user.customerId;

  // If user has a customerId, verify it exists in Stripe
  if (customerId) {
    try {
      await stripe.customers.retrieve(customerId);
      console.log("✅ Existing Stripe customer verified:", customerId);
      return customerId;
    } catch (error: any) {
      // Customer doesn't exist in current Stripe mode (test vs live switch)
      console.log("⚠️ Customer not found in Stripe, creating new one...");
      customerId = null;
    }
  }

  // Create new Stripe customer if needed
  if (!customerId) {
    const newCustomer = await stripe.customers.create({
      email: user.email,
      name:
        `${user.firstName || ""} ${user.lastName || ""}`.trim() || undefined,
      phone: user.phoneNumber || undefined,
      metadata: {
        userId: user.id,
      },
    });
    customerId = newCustomer.id;
    console.log("✅ New Stripe customer created:", customerId);

    // Update user in database with new customerId
    await prisma.user.update({
      where: { id: user.id },
      data: { customerId: customerId },
    });
    console.log("✅ User customerId updated in database");
  }

  return customerId;
};

// taking payment for booking for boat
const payAmountForBookings = async (userId: string | null, payload: any) => {
  console.log("🚀 ~ payAmountForBookings ~ payload:", payload);
  const { boatId, tripId, amount, bookingType } = payload;

  // For group bookings without boatId/tripId, allow unauthenticated submissions
  if (bookingType === false && !boatId && !tripId) {
    // Handle group booking inquiry without authentication required
    const { memberInfo, where, date } = payload;

    // Validate memberInfo is provided for GROUP bookings
    if (
      !memberInfo ||
      !memberInfo.firstName ||
      !memberInfo.lastName ||
      !memberInfo.email ||
      !memberInfo.phoneNumber
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Member information (firstName, lastName, email, phoneNumber) is required for group bookings",
      );
    }

    // Validate fishingType if provided
    if (
      memberInfo.fishingType &&
      !["Inshore", "Offshore", "Nearshore", "Freshwater"].includes(
        memberInfo.fishingType,
      )
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid fishing type. Must be one of: Inshore, Offshore, Nearshore, Freshwater",
      );
    }

    // Create group member record with search details
    const addMemberInfo = await prisma.groupMember.create({
      data: {
        ...memberInfo,
        details:
          memberInfo.details ||
          `Search inquiry: ${where || "Location not specified"} on ${date || "Date not specified"}`,
      },
    });

    // Send notification email to admin about the group trip inquiry
    try {
      const adminEmail = config.admin_mail!;
      const customerName = `${memberInfo.firstName} ${memberInfo.lastName}`;

      await queueEmail({
        to: adminEmail,
        subject: `🎣 New Shared Trip Inquiry - ${customerName}`,
        html: sharedTripSignupNotificationEmail({
          customerName,
          customerEmail: memberInfo.email,
          customerPhone: memberInfo.phoneNumber || undefined,
          location: where || undefined,
          tripDate: date || undefined,
          groupSize: payload.groupSize || undefined,
          specialRequests: memberInfo.details || undefined,
          signupDate: new Date().toLocaleString("en-US", {
            dateStyle: "full",
            timeStyle: "short",
          }),
        }),
      });
    } catch (emailError) {
      // Log error but don't fail the inquiry submission
      console.error(
        "Failed to send shared trip notification email:",
        emailError,
      );
    }

    // Return success message for group inquiry
    return {
      success: true,
      message:
        "Group booking inquiry submitted successfully. We'll contact you soon!",
      data: {
        groupMemberId: addMemberInfo.id,
        searchDetails: {
          where: where,
          date: date,
          groupSize: payload.groupSize,
        },
      },
    };
  }

  // For authenticated bookings, validate user
  if (!userId) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "Authentication required for boat bookings",
    );
  }

  payload.userId = userId;
  const user = await exist.isUser(userId);

  // Regular booking flow with boat validation
  const boat = await exist.isBoat(boatId);

  // Ensure valid Stripe customer exists (handles test/live mode switch)
  const customerId = await ensureStripeCustomer(user);

  if (boat.approvalStatus === ApprovalStatus.PENDING) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "This boat is not approved yet for booking",
    );
  }

  if (boat.captain.chargeEnable === false) {
    throw new AppError(httpStatus.BAD_REQUEST, "Captain charge is disabled");
  }

  let tripAmount = 0;
  console.log("🚀 ~ payAmountForBookings ~ payload:", payload);
  const trip = await prisma.boat.findUnique({
    where: {
      id: boatId,
    },
    include: {
      trips: {
        where: {
          id: tripId,
        },
      },
    },
  });

  payload.boatOwnerId = boat.captain.id;
  console.log(" == checking... ==");
  if (amount === "partial") {
    if (trip && trip.trips && trip.trips[0]) {
      tripAmount = trip.trips[0].price * 0.3; //  30% of total trip price
      payload.payFirst = tripAmount;
      payload.payDue = trip.trips[0].price - tripAmount;
    }
  } else {
    if (trip && trip.trips && trip.trips[0]) {
      tripAmount = trip.trips[0].price;
      payload.payFirst = tripAmount;
      payload.payDue = 0;
    }
  }

  if (!boat.captain.accountId) {
    throw new AppError(httpStatus.BAD_REQUEST, "Captain accountId is required");
  }

  console.log(" == checking... ==");

  // Validate tripDate
  if (!payload.tripDate) {
    throw new AppError(httpStatus.BAD_REQUEST, "Trip date is required");
  }

  const tripDate = new Date(payload.tripDate);
  if (isNaN(tripDate.getTime())) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Invalid trip date format. Please provide a valid date.",
    );
  }

  // Handle payment method - must come from frontend Stripe.js (secure)
  let paymentMethodId = payload.paymentMethodId;

  if (!paymentMethodId) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Payment method ID is required. Please use Stripe.js on the frontend to create a secure payment method.",
    );
  }

  // Validate payment method before attaching
  try {
    const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);

    if (!paymentMethod) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid payment method. Please check your card details.",
      );
    }

    // Check if card is valid (not expired)
    if (paymentMethod.card) {
      const currentYear = new Date().getFullYear();
      const currentMonth = new Date().getMonth() + 1;

      if (
        paymentMethod.card.exp_year < currentYear ||
        (paymentMethod.card.exp_year === currentYear &&
          paymentMethod.card.exp_month < currentMonth)
      ) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "Your card has expired. Please use a valid card.",
        );
      }
    }
  } catch (error: any) {
    console.error("Error validating payment method:", error);

    // Re-throw AppError as is
    if (error instanceof AppError) {
      throw error;
    }

    // Handle Stripe errors
    if (error.type === "StripeInvalidRequestError") {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid payment method. Please check your card details and try again.",
      );
    }

    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Payment validation failed: ${error.message || "Unknown error"}`,
    );
  }

  // Attach payment method to customer
  try {
    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });
    console.log(
      `Payment method ${paymentMethodId} attached to customer ${customerId}`,
    );
  } catch (error: any) {
    // If already attached, that's fine
    if (error?.code !== "resource_already_exists") {
      console.error("Failed to attach payment method:", error);
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Failed to attach payment method: ${error.message}`,
      );
    }
  }

  // Booking type: true = PRIVATE, false = GROUP/SHARED

  // Booking type: true = PRIVATE, false = GROUP/SHARED
  // If bookingType is true or undefined, treat as private booking
  if (payload.bookingType !== false) {
    const createPayload = {
      userId: user.id as string,
      boatId: payload.boatId,
      tripId: payload.tripId,
      tripDate: tripDate,
      payFirst: 0,
      payDue: 0,
      bookingType: BookingType.PRIVATE,
      paymentStatus: PaymentStatus.UNPAID,
      groupSize: payload.groupSize,
    };

    const booking = await prisma.booking.create({
      data: createPayload,
    });

    payload.bookingId = booking.id;
    console.log(" == checking... ==");
    // creating payment intent
    try {
      // Build payment intent options
      const paymentIntentOptions: any = {
        amount: tripAmount * 100,
        currency: "usd",
        customer: customerId,
        payment_method: paymentMethodId,
        off_session: true,
        confirm: true,
        metadata: {
          userId: user.id ?? "",
          amount: tripAmount,
          payload: JSON.stringify(payload),
          boatId: boatId,
        },
      };

      // Only add Stripe Connect fields if captain has a valid accountId
      // For testing without Stripe Connect, we skip these
      if (
        boat.captain.accountId &&
        boat.captain.accountId.startsWith("acct_")
      ) {
        try {
          // Verify the account exists and has proper capabilities
          const account = await stripe.accounts.retrieve(
            boat.captain.accountId,
          );

          // Check if account has transfers capability active or charges enabled
          const hasTransferCapability =
            account.capabilities?.transfers === "active";
          const hasChargesEnabled = account.charges_enabled === true;

          if (hasTransferCapability || hasChargesEnabled) {
            paymentIntentOptions.on_behalf_of = boat.captain.accountId;
            paymentIntentOptions.transfer_data = {
              destination: boat.captain.accountId as string,
            };
            console.log(
              "✅ Transfer data added for captain account:",
              boat.captain.accountId,
            );
          } else {
            console.warn(
              "⚠️  Captain account exists but lacks required capabilities. Processing payment to platform account.",
            );
            console.warn(
              "   Transfers capability:",
              account.capabilities?.transfers,
            );
            console.warn("   Charges enabled:", account.charges_enabled);
          }
        } catch (accountError) {
          console.warn(
            "❌ Captain Stripe account not found or invalid, processing payment without transfer:",
            (accountError as Error).message,
          );
          // Continue without transfer_data - payment goes to platform account
        }
      } else {
        console.log(
          "ℹ️  No captain accountId found, processing payment to platform account",
        );
      }

      await stripe.paymentIntents.create(paymentIntentOptions);
    } catch (error: any) {
      console.log("Payment error:", error);

      // Handle specific Stripe errors
      let errorMessage = "Payment failed";

      if (error.type === "StripeCardError") {
        switch (error.code) {
          case "card_declined":
            errorMessage =
              "Your card was declined. Please check your card details or use a different payment method.";
            break;
          case "insufficient_funds":
            errorMessage =
              "Your card has insufficient funds. Please use a different card or add funds to your account.";
            break;
          case "expired_card":
            errorMessage =
              "Your card has expired. Please use a different payment method.";
            break;
          case "incorrect_cvc":
            errorMessage = "The card security code (CVC) is incorrect.";
            break;
          case "processing_error":
            errorMessage =
              "An error occurred while processing your payment. Please try again.";
            break;
          default:
            errorMessage =
              error.message ||
              "Payment processing failed. Please check your card details and try again.";
        }
      } else {
        errorMessage = error.message || "Payment failed. Please try again.";
      }

      throw new AppError(httpStatus.BAD_REQUEST, errorMessage);
    }

    // Making mail body by `userInformation` | `tripInformation` | `dashboardUrl`
    const mailBodyOptions: I_MailBodyPayload = {
      tripInformation: trip?.trips[0] || null,
      customerInformation: {
        name: user.firstName + " " + user.lastName,
        email: user.email ?? "N/A",
        phoneNumber: user.phoneNumber ?? "N/A",
      },
      dashboardUrl: `${front_endBaseUrl}/dashboard/manage-bookings`,
    };

    const captainMailTemplate =
      bookingNotificationEmailBodyForCaptain(mailBodyOptions);
    // send mail to the captain
    await queueEmail({
      to: boat.captain.email,
      subject: "Your boat just got a new booking",
      html: captainMailTemplate,
    });

    // send mail to the user who booked private booking
    // Making mail body by `userInformation` | `tripInformation` | `dashboardUrl`
    const customerMailBodyOptions: I_CustomerMailBodyPayload = {
      customerName: user.firstName + " " + user.lastName,
      tripInformation: trip?.trips[0] || null,
      dashboardUrl: `${front_endBaseUrl}/dashboard/your-trips`,
    };

    const customerMailTemplate = bookingNotificationEmailBodyForCustomer(
      customerMailBodyOptions,
    );

    // if user exist
    if (user) {
      await queueEmail({
        to: user.email!,
        html: customerMailTemplate,
        subject: "Thanks for booking with us!",
      });
    }
  }

  // Booking type is shared/group (bookingType === false) then it will affect this logic
  else {
    const { memberInfo } = payload;

    // Validate memberInfo is provided for GROUP bookings
    if (
      !memberInfo ||
      !memberInfo.firstName ||
      !memberInfo.lastName ||
      !memberInfo.email ||
      !memberInfo.phoneNumber
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Member information (firstName, lastName, email, phoneNumber) is required for group bookings",
      );
    }

    // Validate fishingType if provided
    if (
      memberInfo.fishingType &&
      !["Inshore", "Offshore", "Nearshore", "Freshwater"].includes(
        memberInfo.fishingType,
      )
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid fishing type. Must be one of: Inshore, Offshore, Nearshore, Freshwater",
      );
    }

    // Check trip capacity for group bookings
    const tripDetails = trip?.trips[0];
    if (tripDetails) {
      const currentParticipants = tripDetails.currentParticipants || 0;
      const maxParticipants = tripDetails.maxParticipants;
      const requestedSpots = payload.groupSize || 1;

      if (
        maxParticipants &&
        currentParticipants + requestedSpots > maxParticipants
      ) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          `Not enough spots available. Only ${maxParticipants - currentParticipants} spots remaining.`,
        );
      }

      // Update trip participant count
      await prisma.trips.update({
        where: { id: payload.tripId },
        data: {
          currentParticipants: currentParticipants + requestedSpots,
          tripStatus:
            currentParticipants + requestedSpots >=
            (maxParticipants || Infinity)
              ? "FULL"
              : "OPEN",
        },
      });
    }

    const addMemberInfo = await prisma.groupMember.create({
      data: memberInfo,
    });

    if (!user.id) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "User ID is required for booking",
      );
    }

    const groupBookingPayload = {
      userId: user.id as string,
      boatId: payload?.boatId,
      tripId: payload.tripId,
      tripDate: tripDate, // Use the validated tripDate from above
      payFirst: 0,
      payDue:
        trip && trip.trips && trip.trips[0]
          ? (trip.trips[0].pricePerPerson || trip.trips[0].price) *
            (payload.groupSize || 1)
          : 0,
      bookingType: BookingType.GROUP,
      groupMemberId: addMemberInfo.id,
      groupSize: payload.groupSize,
      paymentStatus: PaymentStatus.UNPAID,
    };
    console.log(" == checking... ==");
    const createdGroupBooking = await prisma.booking.create({
      data: groupBookingPayload,
    });

    // Send notification email to admin about the shared trip signup
    try {
      const adminEmail = config.admin_mail!;
      const customerName = `${memberInfo.firstName} ${memberInfo.lastName}`;
      const tripInfo = trip?.trips[0];

      await queueEmail({
        to: adminEmail,
        subject: `🎣 New Shared Trip Signup - ${customerName}`,
        html: sharedTripSignupNotificationEmail({
          customerName,
          customerEmail: memberInfo.email,
          customerPhone: memberInfo.phoneNumber || undefined,
          tripName: tripInfo?.tripName || undefined,
          tripDate: tripDate.toLocaleDateString("en-US", {
            dateStyle: "full",
          }),
          location: tripInfo?.meetingPoint || undefined,
          groupSize: payload.groupSize || undefined,
          specialRequests: memberInfo.details || undefined,
          signupDate: new Date().toLocaleString("en-US", {
            dateStyle: "full",
            timeStyle: "short",
          }),
        }),
      });
    } catch (emailError) {
      // Log error but don't fail the booking
      console.error(
        "Failed to send shared trip notification email:",
        emailError,
      );
    }

    // send mail to the captain
    // send mail to the user who booked shared booking
  }
};

const createBookingIntoDB = async (payload: StripeWebhookPayload) => {
  // console.log(payload)
  const metadataRaw = JSON.parse(payload.metadata);
  const metadata = JSON.parse(metadataRaw.payload);
  // console.log(metadata);
  const [day, month, year] = metadata.tripDate.split("-");
  const formattedDate = new Date(`${year}-${month}-${day}`);

  const newPayload = {
    status: BookingStatus.UPCOMING,
    payFirst: metadata.payFirst,
    payDue: metadata.payDue,
    paymentStatus: PaymentStatus.PAID,
    tripDate: new Date(metadata.tripDate),
  };

  const paymentPayload: {
    userId: any;
    captainId: any;
    amount: any;
    transactionId: any;
    bookingId?: any;
    receiptUrl: any;
  } = {
    userId: metadata.userId,
    captainId: metadata.boatOwnerId,
    amount: payload.amount,
    transactionId: payload.transactionId,
    receiptUrl: payload.receiptUrl,
  };

  const result = await prisma.$transaction(async (tx) => {
    const newBooking = await prisma.booking.update({
      where: {
        id: metadata.bookingId,
      },
      data: newPayload as any,
    });
    paymentPayload.bookingId = metadata.bookingId;
    await tx.payment.create({ data: paymentPayload as any });
    return newBooking;
  });

  // console.log(result);

  const boat = await exist.isBoat(result.boatId);

  // console.log(boat?.meetingPoint)

  const captainEmail = {
    email: boat?.captain?.email,
  };

  const user = await prisma.user.findUnique({ where: { id: metadata.userId } });

  const html = emailBodyOfUserBookingConfirmation(
    `${formattedDate}`,
    boat.trips[0].departureTime,
    boat?.captain,
    boat?.meetingPoint[0],
    metadata.bookingId,
    payload.receiptUrl,
    user,
  );

  // await sendEmailProcess(user, 'Comfirm Booking Information', html);
  // await sendEmailProcess(captainEmail, 'Comfirm Booking Information', html);

  // await emailQueue.add('email', {
  //   to: [user?.email, captainEmail?.email],
  //   subject: ['Comfirm Booking Information', 'Comfirm Booking Information'],
  //   html: [html, html],
  // });

  if (!user?.email)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "User email is required for sending booking confirmation",
    );
  if (!captainEmail?.email)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Captain email is required for sending booking confirmation",
    );

  // sending mail to user
  await queueEmail({
    to: user.email,
    html,
    subject: "Confirm Booking Information",
  });

  // sending mail to captain
  await queueEmail({
    to: captainEmail.email,
    html,
    subject: "Confirm Booking Information",
  });

  return {
    bookings: result,
    receiptUrl: payload?.receiptUrl,
  };
};

const getAllBookingFromDB = async (
  userId: string,
  userRole: UserRoleEnum,
  query: Record<string, unknown>,
  options: IPaginationOptions,
) => {
  const { page, limit, skip } = calculatePagination(options);

  const { date, status, city, searchTerm, bookingType } = query;

  const whereClause: any = {};

  // Role-based filtering
  if (userRole === UserRoleEnum.USER) {
    // Users can only see their own bookings
    whereClause.userId = userId;
  } else if (userRole === UserRoleEnum.CAPTAIN) {
    // Captains can only see bookings for their boats
    whereClause.boat = {
      captain: {
        id: userId,
      },
    };
  }
  // ADMIN and SUPERADMIN can see all bookings (no additional filter)

  // Booking type filter: 'private', 'group', or 'all'
  if (bookingType && bookingType !== "all") {
    if (bookingType === "private") {
      whereClause.isGroupBooking = false;
    } else if (bookingType === "group") {
      whereClause.isGroupBooking = true;
    }
  }

  if (status) {
    whereClause.status = String(status);
  }

  if (date) {
    whereClause.tripDate = {
      equals: new Date(date as string),
    };
  }

  if (city) {
    whereClause.boat = {
      ...whereClause.boat,
      meetingPoint: {
        some: {
          city: {
            contains: city,
            mode: "insensitive",
          },
        },
      },
    };
  }

  if (searchTerm && typeof searchTerm === "string") {
    whereClause.OR = [
      {
        trip: {
          tripName: {
            contains: searchTerm,
            mode: "insensitive",
          },
        },
      },
      {
        user: {
          OR: [
            {
              firstName: {
                contains: searchTerm,
                mode: "insensitive",
              },
            },
            {
              lastName: {
                contains: searchTerm,
                mode: "insensitive",
              },
            },
          ],
        },
      },
      {
        boat: {
          captain: {
            OR: [
              {
                firstName: {
                  contains: searchTerm,
                  mode: "insensitive",
                },
              },
              {
                lastName: {
                  contains: searchTerm,
                  mode: "insensitive",
                },
              },
            ],
          },
        },
      },
    ];
  }

  const result = await prisma.booking.findMany({
    where: whereClause,
    skip,
    take: limit,
    orderBy:
      options?.sortBy && options?.sortOrder
        ? {
            [options.sortBy]: options.sortOrder,
          }
        : {
            createdAt: "desc",
          },
    include: {
      trip: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      groupMember: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          fishingType: true,
          targetSpecies: true,
          details: true,
        },
      },
      boat: {
        select: {
          captain: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          boatType: true,
          description: true,
          guests: true,
          photos: true,
          videos: true,
        },
      },
    },
  });

  const total = await prisma.booking.count({ where: whereClause });

  const totalPage = Math.max(1, Math.ceil(total / limit));

  return {
    meta: {
      page,
      limit,
      total,
      totalPage,
    },
    data: result,
  };
};

const getSingleBookingFromDB = async (id: string) => {
  return await prisma.booking.findUniqueOrThrow({
    where: {
      id: id,
    },
    include: {
      trip: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      groupMember: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          fishingType: true,
          targetSpecies: true,
          details: true,
        },
      },
      boat: {
        select: {
          captain: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          boatType: true,
          description: true,
          guests: true,
        },
      },
    },
  });
};

const updateBookingIntoDB = async (id: string, payload: Partial<Booking>) => {
  const updatedBooking = await prisma.booking.update({
    where: { id },
    data: payload,
  });
  return updatedBooking;
};

const deleteBookingFromDB = async (id: string) => {
  return await prisma.booking.delete({
    where: { id },
  });
};

const getMyTripFromDB = async (userId: string, role: UserRoleEnum) => {
  await exist.isUser(userId);

  let whereClause: any = {};

  if (role === UserRoleEnum.CAPTAIN) {
    whereClause = {
      boat: {
        captain: {
          id: userId,
        },
      },
    };
  } else {
    whereClause = {
      userId,
    };
  }

  const bookings = await prisma.booking.findMany({
    where: whereClause,
    select: select,
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const categorizedTrips = {
    todayTrips: [] as any[],
    upcomingTrips: [] as any[],
    pastTrips: [] as any[],
  };

  bookings.forEach((booking) => {
    const tripDate = new Date(booking.tripDate);
    tripDate.setHours(0, 0, 0, 0);

    if (tripDate.getTime() === today.getTime()) {
      categorizedTrips.todayTrips.push(booking);
    } else if (tripDate > today) {
      categorizedTrips.upcomingTrips.push(booking);
    } else {
      categorizedTrips.pastTrips.push(booking);
    }
  });

  return categorizedTrips;
};

const sendEmailToCaptain = async (
  userId: string,
  cantainId: string,
  payload: { name: string; email: string; message: string },
) => {
  // console.log(userId, cantainId, payload);
  await exist.isUser(userId);
  const captain = await exist.isUser(cantainId);
  const user = {
    email: captain?.email,
  };
  const html = sendEmailBodyToCaptain(
    payload.name,
    payload.email,
    payload.message,
  );

  if (!user.email) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Captain email is required for sending message",
    );
  }
  await queueEmail({
    to: user.email,
    html,
    subject: "Message From Your Boat Booking Customer",
  });
};

// Update one with specific trips of boat by user to display in captain calendar
const calendar = async (
  userId: string,
  filter?: { month?: number; year?: number },
) => {
  const now = new Date();
  const targetMonth = Number(filter?.month)
    ? Number(filter?.month)
    : now.getMonth() + 1;
  const targetYear = Number(filter?.year)
    ? Number(filter?.year)
    : now.getFullYear();

  if (targetMonth < 1 || targetMonth > 12) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "Invalid month. Must be between 1 and 12",
    );
  }
  if (targetYear < 2000 || targetYear > 2100) {
    throw new AppError(httpStatus.NOT_ACCEPTABLE, "Invalid year");
  }

  const monthStart = startOfMonth(new Date(targetYear, targetMonth - 1));
  const monthEnd = endOfMonth(new Date(targetYear, targetMonth - 1));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + (7 - today.getDay()));

  //const endMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  // Get all bookings for the month that belong to the specified user
  const userMonthlyBookings = await prisma.booking.findMany({
    where: {
      AND: [
        { tripDate: { gte: monthStart, lte: monthEnd } },
        { boat: { captain: { id: userId } } },
        //{ status: { notIn: [BookingStatus.CANCEL] } },
      ],
    },
    select: {
      id: true,
      tripDate: true,
      boat: {
        select: {
          captain: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          trips: {
            where: {
              id: { in: [] }, // This will be populated by the booking's tripId
            },
            select: {
              id: true,
              departureTime: true,
              tripName: true,
              duration: true,
            },
          },
        },
      },
      trip: {
        // Add the specific booked trip
        select: {
          id: true,
          departureTime: true,
          tripName: true,
          duration: true,
        },
      },
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      status: true,
      bookingType: true,
      payDue: true,
      payFirst: true,
    },
  });

  // Transform the data to match your existing response format
  const transformedBookings = userMonthlyBookings.map((booking) => ({
    ...booking,
    boat: {
      ...booking.boat,
      trips: [booking.trip], // Replace all trips with just the booked trip
    },
  }));

  const groupedBookings = groupBy(transformedBookings, (booking) =>
    format(new Date(booking.tripDate), "yyyy-MM-dd"),
  );

  const allDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const dailyServiceCounts = allDays.map((day) => {
    const key = format(day, "yyyy-MM-dd");
    const bookings = groupedBookings[key] ?? [];
    return {
      date: key,
      count: bookings.length,
      bookings,
    };
  });

  const timeline: TimelineEvents = {
    today: [],
    tomorrow: [],
    thisWeek: [],
    thisMonth: [],
  };

  transformedBookings.forEach((booking) => {
    const tripDate = new Date(booking.tripDate);
    const tripDateOnly = new Date(
      tripDate.getFullYear(),
      tripDate.getMonth(),
      tripDate.getDate(),
    );

    const todayOnly = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    const tomorrowOnly = new Date(
      tomorrow.getFullYear(),
      tomorrow.getMonth(),
      tomorrow.getDate(),
    );
    const endOfWeekOnly = new Date(
      endOfWeek.getFullYear(),
      endOfWeek.getMonth(),
      endOfWeek.getDate(),
    );

    // Map booking to the expected Booking type
    const mappedBooking = {
      id: booking.id,
      userId: booking.user?.id ?? "",
      boatId: (booking as any).boatId ?? "",
      tripId: (booking as any).tripId ?? "",
      groupSize: (booking as any).groupSize ?? null,
      payFirst: booking.payFirst ?? null,
      payDue: booking.payDue ?? null,
      paymentStatus: (booking as any).paymentStatus ?? null,
      tripDate: booking.tripDate,
      bookingType: booking.bookingType,
      member: (booking as any).member ?? null,
      groupMemberId: (booking as any).groupMemberId ?? null,
      status: booking.status,
      createdAt: (booking as any).createdAt ?? new Date(),
      updatedAt: (booking as any).updatedAt ?? new Date(),
    };

    if (tripDate.getMonth() === new Date().getMonth()) {
      timeline.thisMonth.push(mappedBooking);
    }

    if (tripDateOnly > todayOnly && tripDateOnly <= endOfWeekOnly) {
      timeline.thisWeek.push(mappedBooking);
    }

    if (isSameDay(tripDateOnly, todayOnly)) {
      timeline.today.push(mappedBooking);
    }

    if (isSameDay(tripDateOnly, tomorrowOnly)) {
      timeline.tomorrow.push(mappedBooking);
    }
  });

  return {
    filter: {
      month: targetMonth,
      year: targetYear,
      monthName: format(monthStart, "MMMM"),
    },
    dailyServiceCounts,
    timeline,
  };
};
function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

const adminDashboard = async () => {
  const [tripMetrics, userMetrics, listingRequest] = await Promise.all([
    prisma.booking.groupBy({
      by: ["status"],
      _count: { status: true },
      where: {
        status: {
          in: [
            BookingStatus.PENDING,
            BookingStatus.COMPLETE,
            BookingStatus.CANCEL,
          ],
        },
      },
    }),
    prisma.user.groupBy({
      by: ["role"],
      _count: { role: true },
      where: {
        role: { in: [UserRoleEnum.CAPTAIN, UserRoleEnum.USER] },
        status: { in: [UserStatus.ACTIVE] },
        isDeleted: { not: true },
      },
    }),
    prisma.boat.count({
      where: { approvalStatus: ApprovalStatus.PENDING },
    }),
  ]);

  const transformedTripMetrics = tripMetrics.reduce(
    (acc, metric) => {
      acc[metric.status] = metric._count.status;
      return acc;
    },
    {} as Record<string, number>,
  );

  const transformedUserMetrics = userMetrics.reduce(
    (acc, metric) => {
      acc[metric.role] = metric._count.role;
      return acc;
    },
    {} as Record<string, number>,
  );

  return {
    tripMetrics: transformedTripMetrics,
    userMetrics: transformedUserMetrics,
    listingRequest,
  };
};

// Cancel the booking and refund
const cancelBooking = async (bookingId: string) => {
  // Validate booking ID format (MongoDB ObjectID is 24 hex characters)
  if (
    !bookingId ||
    bookingId.length !== 24 ||
    !/^[a-f0-9]{24}$/i.test(bookingId)
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Invalid booking ID format. Booking ID must be a valid 24-character hex string.",
    );
  }

  const payment = await prisma.payment.findFirst({
    where: { bookingId: bookingId },
  });

  if (!payment) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Payment not found for this booking",
    );
  }
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(
      payment?.transactionId,
    );

    const chargeId =
      typeof paymentIntent.latest_charge === "string"
        ? paymentIntent.latest_charge
        : undefined;
    const originalAmount = paymentIntent.amount; // e.g., 75000 cents = $750.00
    const refundAmount = Math.floor(originalAmount * 0.9); // 90%

    if (!chargeId) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Charge ID not found for refund",
      );
    }
    const refund = await stripe.refunds.create({
      charge: chargeId,
      amount: refundAmount,
    });

    if (refund.status == "succeeded") {
      await prisma.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.CANCEL },
      });
    }

    // getting booking by bookingId
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        trip: {
          select: {
            tripName: true,
            tripDays: true,
          },
        },
        boat: {
          select: {
            captain: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: payment.userId },
    });

    // sending mail to user
    if (user && user.email) {
      const emailHtml = emailBodyOfBookingCancellation(
        user,
        bookingId,
        refundAmount,
      );
      /// sending mail to user
      await queueEmail({
        to: user.email,
        html: emailHtml,
        subject: "Booking Cancellation Confirmation",
      });

      // sending mail to captain if the booking is available
      if (booking) {
        const cancellationHtml = bookingCancellationCaptainMail(
          bookingId,
          booking.trip.tripName,
          booking.trip.tripDays,
          `${user.firstName} ${user.lastName}`,
          user.email,
          new Date().toLocaleString(),
        );

        /// sending mail to captain
        await queueEmail({
          to: booking.boat.captain.email,
          html: cancellationHtml,
          subject: "Customer choose to cancel their booking",
        });
      }
    }
  } catch (error) {
    console.log(error);
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `${(error as Error).message || "Got an error!"} `,
    );
  }

  return await prisma.booking.findUnique({ where: { id: bookingId } });
};

export const BookingServices = {
  payAmountForBookings,
  createBookingIntoDB,
  getAllBookingFromDB,
  getSingleBookingFromDB,
  updateBookingIntoDB,
  deleteBookingFromDB,
  getMyTripFromDB,
  sendEmailToCaptain,
  calendar,
  adminDashboard,
  cancelBooking,
};
