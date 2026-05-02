/** @format */

import {
  ApprovalStatus,
  Prisma,
  Trips,
  User,
  UserRoleEnum,
} from "@prisma/client";
import httpStatus from "http-status";
import { Secret } from "jsonwebtoken";
import config from "../../../config";
import AppError from "../../errors/AppError";
import { calculatePagination } from "../../utils/calculatePagination";
import { createPaymentIntent } from "../../utils/createPaymentIntent";
import { createStripeAccount } from "../../utils/createStripeAccount";
import { exist } from "../../utils/exist";
import { generateToken } from "../../utils/generateToken";
import prisma from "../../utils/prisma";

import { queueEmail } from "../../queue/queues/email/email-service";
import { emailBodyOfOnboardingLink } from "../Booking/email/onboard-email-template";
import { stripe, UserServices } from "../User/services/user.service";
import { getWeekdaysBetweenDates } from "./boat.constant";
import { BoatPayload } from "./boat.interface";

// let productIdFromStripe = 'prod_SVb0MzGGAetEwS'
//let priceIdFromStripe = 'price_1RaZoaCJ7JQjNEqY7vsGhWZ1';
let priceIdFromStripe = "price_1SFXQZFSOdhjuWuwLNLDTQDj"; // top@fishing-tripper
export let include = {
  captain: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      accountId: true,
      customerId: true,
      chargeEnable: true,
    },
  },
  description: true,
  fishing: true,
  meetingPoint: true,
  photos: true,
  videos: true,
  trips: true,
};

const createBoat = async (userId: string, payload: BoatPayload) => {
  const user = await exist.isValidUser(userId);

  const boat = await prisma.boat.findFirst({
    where: {
      userId,
      isDeleted: false,
      approvalStatus: ApprovalStatus.APPROVE,
    },
  });

  if (boat && boat.id) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "You have already created a boat",
    );
  }

  const {
    boatInfo,
    fishing,
    photos,
    videos,
    meetingPoint,
    description,
    trips,
    terms,
  } = payload;

  if (!photos.length)
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Boat photos missing. At least one image is required",
    );
  // if (!videos.length) throw new Error('At least one video is required');

  boatInfo.userId = userId;
  boatInfo.approvalStatus = ApprovalStatus.PENDING;

  // if (!user?.paymentMethod?.cardNumber) {
  //   throw new AppError(httpStatus.BAD_REQUEST, 'paymentMethod is required');
  // }

  // Should be:
  if (!terms) {
    throw new AppError(httpStatus.BAD_REQUEST, "Terms acceptance is required");
  }

  const result = await prisma.$transaction(
    async (tx) => {
      const boat = await tx.boat.create({
        data: boatInfo,
      });

      for (const image of photos) {
        const boatImagePayload = {
          boatId: boat.id,
          url: image.url,
        };
        await tx.boatImages.create({
          data: boatImagePayload,
        });
      }

      for (const video of videos) {
        const boatVideoPayload = {
          boatId: boat.id,
          url: video.url,
        };
        await tx.boatVideos.create({
          data: boatVideoPayload,
        });
      }

      fishing.boatId = boat.id;
      await tx.fishing.create({
        data: fishing,
      });

      meetingPoint.boatId = boat.id;
      meetingPoint.location = {
        type: "Point",
        coordinates: [
          meetingPoint.location.latitude,
          meetingPoint.location.longitude,
        ],
      };
      await tx.meetingPoint.create({
        data: meetingPoint,
      });

      description.boatId = boat.id;
      await tx.description.create({
        data: description,
      });

      for (const trip of trips) {
        trip.boatId = boat.id;
        await tx.trips.create({
          data: trip,
        });
      }

      return boat;
    },
    {
      timeout: 40000,
    },
  );

  if (result) {
    const fullUser = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });

    // Try to create Stripe account
    try {
      await createStripeAccount(fullUser, UserRoleEnum.CAPTAIN);
    } catch (stripeError: any) {
      console.log(
        "⚠️ Stripe Connect not enabled or failed:",
        stripeError.message,
      );
      // Continue without Stripe Connect - captain can set it up later
    }

    // Try to subscribe payment
    try {
      await subscribePayment(fullUser, terms);
    } catch (subscribeError: any) {
      console.log("⚠️ Subscription creation failed:", subscribeError.message);
      // Continue without subscription - can be set up later
    }
  }

  // sending mail to captain to their account setup
  //generating link for onboard
  let onboardLink = "";
  try {
    // Refetch user to get updated accountId
    const updatedUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { accountId: true },
    });

    if (updatedUser?.accountId) {
      onboardLink = await UserServices.activeStripeAccount(user.id);
    } else {
      console.log("⚠️ No accountId found, skipping onboard link generation");
    }
  } catch (onboardError: any) {
    console.log(
      "⚠️ Could not generate Stripe onboard link:",
      onboardError.message,
    );
  }

  // Only send email if we have an onboard link
  if (onboardLink) {
    // Html body
    const html = emailBodyOfOnboardingLink(onboardLink);

    // Sending mail in the way of `fire and forget`
    try {
      await queueEmail({
        to: user.email,
        html,
        subject: "Active Your Stripe Account",
      });
    } catch (emailError: any) {
      console.log("⚠️ Could not queue email:", emailError.message);
    }
  }

  const refreshToken = generateToken(
    {
      id: userId,
      name: user.firstName + " " + user.lastName,
      email: user.email,
      role: UserRoleEnum.CAPTAIN,
    },
    config.jwt.refresh_secret as Secret,
    config.jwt.refresh_expires_in as string,
  );

  const accessToken = generateToken(
    {
      id: userId,
      name: user.firstName + " " + user.lastName,
      email: user.email,
      role: UserRoleEnum.CAPTAIN,
    },
    config.jwt.access_secret as Secret,
    config.jwt.access_expires_in as string,
  );

  return {
    ...result,
    accessToken,
    refreshToken,
  };
};

const updateCreateBoatStatus = async (
  userId: string,
  boatId: string,
  payload: { status: ApprovalStatus },
) => {
  await exist.isUser(userId);
  await exist.isBoat(boatId);

  const result = await prisma.boat.update({
    where: {
      id: boatId,
    },
    data: {
      approvalStatus: payload.status,
    },
  });

  return result;
};

const getBoats = async ({ params, options }: { params: any; options: any }) => {
  const { page, limit, skip } = calculatePagination(options);
  // support h_t_l (high to low) and l_t_h (low to high) from controller
  const {
    startDate,
    endDate,
    guests,
    sharedBooking,
    city,
    h_t_l,
    l_t_h,
    charterType,
  } = params;
  console.log("🚀 ~ getBoats ~ params:", params);

  /* api/v1/boat?limit=10&page=1&guests=7&endDate=2025-11-20&sharedBooking=false&city=Rem+ut+architecto+en&l_t_h=true */

  const whereClause: Prisma.BoatWhereInput = {
    isDeleted: false,
    approvalStatus: "APPROVE", // Must be APPROVE
  };

  // Charter Type filter (for group charters)
  if (charterType) {
    const type = charterType.toUpperCase();
    if (type === "GROUP") {
      whereClause.OR = [
        { charterTypes: { has: "GROUP" } },
        { charterTypes: { has: "BOTH" } },
        { groupCharterEnabled: true },
      ];
    } else if (type === "PRIVATE") {
      whereClause.OR = [
        { charterTypes: { has: "PRIVATE" } },
        { charterTypes: { has: "BOTH" } },
      ];
    }
  }

  // Guests filter
  if (guests && !isNaN(Number(guests))) {
    whereClause.guests = {
      gte: Number(guests),
    };

    console.log("🚀 ~ getBoats ~ whereClause:", whereClause);
  }

  // City filter
  if (city) {
    whereClause.meetingPoint = {
      some: {
        city: {
          contains: city,
          mode: "insensitive",
        },
      },
    };
  }

  // Shared booking filter - FIXED
  if (sharedBooking !== undefined) {
    whereClause.sharedBooking = sharedBooking === "true";
  }

  // Date filter (trip days)
  let tripFilter: Prisma.TripsWhereInput | undefined = undefined;
  if (startDate) {
    const weekdays = getWeekdaysBetweenDates(
      new Date(startDate),
      new Date(endDate || startDate),
    );

    // keep the boat-level whereClause compatible with existing count/findMany
    whereClause.trips = {
      some: {
        tripDays: {
          hasSome: weekdays, // Checks if any trip day matches the filtered days
        },
      },
    };

    // tripFilter will be used for groupBy on trips
    tripFilter = {
      tripDays: {
        hasSome: weekdays,
      },
    };
  }

  let orderBy: Prisma.BoatOrderByWithRelationInput = {
    createdAt: "desc",
  };

  // Price ordering via flags from controller
  // h_t_l -> high to low (desc), l_t_h -> low to high (asc)
  const isHighToLow = h_t_l === "true" || h_t_l === "1" || h_t_l === true;
  const isLowToHigh = l_t_h === "true" || l_t_h === "1" || l_t_h === true;

  // If ordering by trip price is requested, use trips.groupBy to get ordered boatIds
  if (isHighToLow || isLowToHigh) {
    // Build trips.where by combining tripFilter (if any) and the boat-level filters
    const tripsWhere: Prisma.TripsWhereInput = {
      ...(tripFilter || {}),
      boat: whereClause,
    };

    // Build arguments for groupBy in a type-safe way (avoid union overload mismatch)
    const groupByArgs: any = {
      by: ["boatId"],
      where: tripsWhere,
      skip,
      take: limit,
    };

    if (isHighToLow) {
      groupByArgs._max = { price: true };
      groupByArgs.orderBy = { _max: { price: "desc" } };
    } else {
      groupByArgs._min = { price: true };
      groupByArgs.orderBy = { _min: { price: "asc" } };
    }

    const grouped = await prisma.trips.groupBy(groupByArgs as any);
    console.log("🚀 ~ getBoats ~ grouped:", grouped);
    const orderedBoatIds = grouped.map((g) => g.boatId);
    console.log("🚀 ~ getBoats ~ orderedBoatIds:", orderedBoatIds);

    // fetch boats for these ids and then sort them in the same order as orderedBoatIds
    const boats = await prisma.boat.findMany({
      where: {
        id: { in: orderedBoatIds.length ? orderedBoatIds : [""] },
      },
      include: {
        descriptions: true,
        meetingPoint: true,
        captain: true,
        fishing: true,
        photos: true,
        trips: true,
      },
    });
    // ensure stable ordering by mapping ids -> boat and reordering

    // preserve order (findMany with `id in [...]` doesn't guarantee order)
    // Build a map from id -> boat and then recreate the array in orderedBoatIds order.
    const boatsById: Map<string, (typeof boats)[number]> = new Map(
      boats.map((b) => [String(b.id), b]),
    );

    const sorted: typeof boats = orderedBoatIds
      .map((id) => boatsById.get(String(id)))
      .filter((b): b is (typeof boats)[number] => !!b);
    const sortedId = sorted.map((b) => b.id);
    console.log("🚀 ~ getBoats ~ sorted:", sortedId);
    const total = await prisma.boat.count({ where: whereClause });
    const totalPage = Math.max(1, Math.ceil(total / limit));

    return {
      meta: { page, limit, total, totalPage },
      data: sorted,
    };
  } else if (options?.sortBy && options?.sortOrder) {
    console.log(
      "🚀 ~ getBoats ~ options?.sortBy, options?.sortOrder:",
      options?.sortBy,
      options?.sortOrder,
    );
    orderBy = {
      [options.sortBy]: options.sortOrder,
    };
  }

  const result = await prisma.boat.findMany({
    where: whereClause, // Now includes all filters including sharedBooking

    orderBy,
    skip,
    take: limit,
    include: {
      descriptions: true,
      meetingPoint: true,
      captain: true,
      fishing: true,
      photos: true,
      trips: true,
    },
  });
  console.log("🚀 ~ getBoats ~ whereClause:", whereClause);
  const data = result.map((b) => b.id);
  console.log("🚀 ~ getBoats ~ result:", data);

  const total = await prisma.boat.count({
    where: whereClause,
  });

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

const deleteBoat = async (userId: string, boatId: string) => {
  await exist.isUser(userId);
  await exist.isBoat(boatId);

  const result = await prisma.boat.update({
    where: {
      id: boatId,
    },
    data: {
      isDeleted: true,
    },
  });

  return result;
};

const getBoatById = async (boatId: string) => {
  const result = await prisma.boat.findUnique({
    where: {
      id: boatId,
    },
    include: {
      trips: true,
      photos: true,
      videos: true,
      fishing: true,
      descriptions: true,
      meetingPoint: true,
      captain: true,
    },
  });
  return result;
};

const subscribePayment = async (user: User, terms: any) => {
  const { paymentMethodId } = terms;

  try {
    await createPaymentIntent(user, paymentMethodId);

    const trialEndTimestamp =
      Math.floor(Date.now() / 1000) + 180 * 24 * 60 * 60; // 6 months trial
    // const trialEndTimestamp = Math.floor(Date.now() / 1000) + 2 * 60; // short trial for testing

    const subscription = await stripe.subscriptions.create({
      customer: user.customerId!,
      items: [{ price: priceIdFromStripe, quantity: 1 }],
      trial_end: trialEndTimestamp,
      default_payment_method: paymentMethodId,
      payment_behavior: "allow_incomplete",
      collection_method: "charge_automatically",
      metadata: {
        userId: user.id,
      },
    });

    console.log(
      `Subscription created successfully for user ${user.email}, subscription ID: ${subscription.id}`,
    );
    return subscription;
  } catch (error) {
    console.error("Error creating subscription:", error);
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Failed to create subscription: ${(error as Error).message || "Unknown error"}`,
    );
  }
};

const deleteTrip = async (userId: string, tripId: string) => {
  await exist.isTrip(tripId);
  return await prisma.trips.delete({
    where: { id: tripId },
  });
};

// ** get all the information of captain created boat
const getMyBoatFromDB = async (userId: string) => {
  // checking captain
  await exist.isUser(userId);

  //
  return await prisma.boat.findMany({
    where: {
      // userId,
      userId,
      isDeleted: false,
      // captain: {
      //   id: userId,
      // },
    },
    include: {
      photos: {
        select: {
          id: true,
          url: true,
        },
      },
      meetingPoint: true,
      trips: true,
      captain: true,
    },
  });
};

const getBoatByCaptain = async (captainId: string) => {
  await exist.isUser(captainId);

  const result = await prisma.boat.findMany({
    where: {
      captain: {
        id: captainId,
      },
    },
    include: include,
  });
  return result;
};

// const getAllTrip = async (
//   userId: string,
//   options: IPaginationOptions,
//   query: Record<string, unknown>,
// ) => {
//   await exist.isUser(userId);

//   const { page, limit, skip } = calculatePagination(options);
//   const { date, status, city, searchTerm } = query;

//   const whereClause: any = {
//     isDeleted: false,
//   };

//   // 🗓️ Filter by specific day name from date (e.g., "Monday")
//   if (date) {
//     const dayName = new Date(date as string).toLocaleDateString('en-US', {
//       weekday: 'long',
//     });

//     whereClause.tripDays = {
//       has: dayName,
//     };
//   }

//   // 📍 Filter by city from meetingPoint through boat
//   if (city) {
//     whereClause.boat = {
//       meetingPoint: {
//         some: {
//           city: {
//             contains: city as string,
//             mode: 'insensitive',
//           },
//         },
//       },
//     };
//   }

//   // 🔍 Filter by searchTerm in tripName or captain name
//   if (searchTerm && typeof searchTerm === 'string') {
//     whereClause.OR = [
//       {
//         tripName: {
//           contains: searchTerm,
//           mode: 'insensitive',
//         },
//       },
//       {
//         boat: {
//           captain: {
//             OR: [
//               {
//                 firstName: {
//                   contains: searchTerm,
//                   mode: 'insensitive',
//                 },
//               },
//               {
//                 lastName: {
//                   contains: searchTerm,
//                   mode: 'insensitive',
//                 },
//               },
//             ],
//           },
//         },
//       },
//     ];
//   }

//   // ✅ Filter by booking status
//   if (status) {
//     whereClause.booking = {
//       some: {
//         status: status,
//       },
//     };
//   }

//   const result = await prisma.trips.findMany({
//     where: whereClause,
//     skip,
//     take: limit,
//     orderBy:
//       options?.sortBy && options?.sortOrder
//         ? { [options.sortBy]: options.sortOrder }
//         : { createdAt: 'desc' },
//     include: {
//       boat: {
//         include: {
//           captain: {
//             select: {
//               firstName: true,
//               lastName: true,
//               email: true,
//             },
//           },
//           meetingPoint: true,
//         },
//       },
//       booking: {
//         select: {
//           id: true,
//           status: true,
//           tripDate: true,
//         },
//       },
//     },
//   });

//   const total = await prisma.trips.count({
//     where: whereClause,
//   });

//   const totalPage = Math.max(1, Math.ceil(total / limit));

//   return {
//     meta: {
//       page,
//       limit,
//       total,
//       totalPage,
//     },
//     data: result,
//   };
// };

const getBoatForEveryCity = async () => {
  const boatsPerCity = await prisma.meetingPoint.groupBy({
    by: ["city"],
    _count: {
      boatId: true,
    },
  });
  return boatsPerCity;
};

// ** Get single tripe from db
const getSingleTripFromDb = async (id: string) => {
  const result = await prisma.trips.findUnique({
    where: {
      id,
    },
  });

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Trip not found");
  }

  return result;
};

// ** Update trip from db
const updateTripFromDB = async (
  id: string,
  userId: string,
  payload: Partial<Trips>,
) => {
  const result = await prisma.trips.findUnique({
    where: {
      id,
      boat: {
        captain: {
          id: userId,
        },
      },
    },
  });

  if (!result) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Trip not found or not authorized to update this trip",
    );
  }

  // if every logic is satisfied then update the trips
  const updateTripe = await prisma.trips.update({
    where: {
      id,
    },
    data: payload,
  });

  return updateTripe;
};

const updateBoats = async (userId: string, boatId: string, payload: any) => {
  const exist = await prisma.boat.findUnique({
    where: {
      id: boatId,
      captain: {
        id: userId,
      },
    },
  });

  if (!exist) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "boat or user do not exist or you do not the owner of the boat",
    );
  }

  const { boatInfo } = payload;

  const result = await prisma.boat.update({
    where: {
      id: boatId,
    },
    data: boatInfo,
  });

  return result;
};

const createGroupCharterTrip = async (
  userId: string,
  boatId: string,
  payload: any,
) => {
  // Verify boat ownership
  const boat = await prisma.boat.findUnique({
    where: {
      id: boatId,
      captain: {
        id: userId,
      },
    },
  });

  if (!boat) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Boat not found or you are not the owner",
    );
  }

  // Validate group charter fields
  if (!payload.maxParticipants || payload.maxParticipants < 1) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Maximum participants must be at least 1",
    );
  }

  if (
    payload.minParticipants &&
    payload.minParticipants > payload.maxParticipants
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Minimum participants cannot exceed maximum participants",
    );
  }

  if (!payload.pricePerPerson || payload.pricePerPerson <= 0) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Price per person is required for group charters",
    );
  }

  // Create trip with group charter fields
  const tripData = {
    boatId: boatId,
    tripName: payload.tripName,
    description: payload.description,
    duration: payload.duration,
    tripDays: payload.tripDays || [],
    departureTime: payload.departureTime,
    price: payload.pricePerPerson * payload.maxParticipants, // Total price if full
    tripType: "GROUP" as any,
    minParticipants: payload.minParticipants || 1,
    maxParticipants: payload.maxParticipants,
    currentParticipants: 0,
    pricePerPerson: payload.pricePerPerson,
    tripStatus: "OPEN" as any,
    tripCategory: payload.tripCategory || "General",
    includedItems: payload.includedItems || [],
    meetingPoint: payload.meetingPoint || "",
    scheduledDate: payload.scheduledDate
      ? new Date(payload.scheduledDate)
      : undefined,
    species: payload.species || [],
    fishingLocation: payload.fishingLocation || [],
    fishingTechnique: payload.fishingTechnique || [],
  };

  const result = await prisma.trips.create({
    data: tripData,
    include: {
      boat: {
        include: {
          captain: true,
          meetingPoint: true,
          photos: true,
        },
      },
    },
  });

  return result;
};

export const BoatService = {
  createBoat,
  updateCreateBoatStatus,
  deleteBoat,
  getBoats,
  getBoatById,
  deleteTrip,
  getMyBoatFromDB,
  getBoatByCaptain,
  getBoatForEveryCity,
  getSingleTripFromDb,
  updateTripFromDB,
  updateBoats,
  createGroupCharterTrip,
};
