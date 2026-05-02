/** @format */

import { Prisma } from "@prisma/client";
import { redisCache } from "../../../query/Redis/service/redis.service";
import { calculatePagination } from "../../../utils/calculatePagination";
import prisma from "../../../utils/prisma";
import { getWeekdaysBetweenDates } from "../boat.constant";

export const getBoats = async ({
  params,
  options,
}: {
  params: any;
  options: any;
}) => {
  console.log(
    "🔍 getBoats called with params:",
    JSON.stringify(params, null, 2),
  );
  console.log(
    "🔍 getBoats called with options:",
    JSON.stringify(options, null, 2),
  );

  const { page, limit, skip } = calculatePagination(options);
  // support h_t_l (high to low) and l_t_h (low to high) from controller
  const { startDate, endDate, guests, sharedBooking, city, h_t_l, l_t_h } =
    params;

  // Redis cache setup: build a cache key from relevant query params
  let cacheKey = [
    "boats",
    `page:${page}`,
    `limit:${limit}`,
    startDate ? `start:${new Date(startDate).toISOString()}` : "",
    endDate ? `end:${new Date(endDate).toISOString()}` : "",
    guests ? `guests:${guests}` : "",
    sharedBooking !== undefined ? `shared:${sharedBooking}` : "",
    city ? `city:${city}` : "",
  ]
    .filter(Boolean)
    .join(":");

  // Try to get from cache first
  try {
    const cachedResult = await redisCache.get<any>(cacheKey);
    if (cachedResult) {
      console.log("🥕 Cache hit for:", cacheKey);
      return cachedResult;
    }
  } catch (error) {
    console.error("👾 Redis cache read error:", error);
    // Continue with database query if cache fails
  }

  const whereClause: Prisma.BoatWhereInput = {
    isDeleted: false,
    approvalStatus: "APPROVE", // Must be APPROVE
  };

  // Guests filter
  if (guests && !isNaN(Number(guests))) {
    whereClause.guests = {
      gte: Number(guests),
    };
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

    console.log("🗓️  Searching for weekdays:", weekdays);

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

  console.log("🔎 Final whereClause:", JSON.stringify(whereClause, null, 2));

  let orderBy: Prisma.BoatOrderByWithRelationInput = {
    createdAt: "desc",
  };

  // Price ordering via flags from controller
  // h_t_l -> high to low (desc), l_t_h -> low to high (asc)
  const isHighToLow = h_t_l === "true" || h_t_l === "1" || h_t_l === true;
  const isLowToHigh = l_t_h === "true" || l_t_h === "1" || l_t_h === true;

  // If ordering by trip price is requested, use trips.groupBy to get ordered boatIds
  if (isHighToLow || isLowToHigh) {
    //create the cachhe for group by result to optimize

    cacheKey += `:priceOrder:${isHighToLow ? "h_t_l" : "l_t_h"}`;

    try {
      const cachedResult = await redisCache.get<any>(cacheKey);
      if (cachedResult) {
        console.log("🥕 Cache hit for:", cacheKey);
        return cachedResult;
      }
    } catch (error) {
      console.error("👾 Redis cache read error:", error);
      // Continue with database query if cache fails
    }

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

    const orderedBoatIds = grouped.map((g) => g.boatId);

    // If there are no matching trips/boats for the given filters, return empty page
    if (!orderedBoatIds.length) {
      const total = 0;
      const totalPage = 1;
      return {
        meta: { page, limit, total, totalPage },
        data: [],
      };
    }

    // fetch boats for these ids and then sort them in the same order as orderedBoatIds
    const boats = await prisma.boat.findMany({
      where: {
        id: { in: orderedBoatIds },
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
    // const sortedId = sorted.map(b => b.id);

    const total = await prisma.boat.count({ where: whereClause });
    const totalPage = Math.max(1, Math.ceil(total / limit));

    const response = {
      meta: { page, limit, total, totalPage },
      data: sorted,
    };

    // Store in cache only if results are found
    if (sorted.length > 0) {
      try {
        await redisCache.set(
          cacheKey,
          response,
          60 * 2, // Cache for 2 minutes (reduced from 5)
        );
        console.log(
          "✅ Cache set for:",
          cacheKey,
          "with",
          sorted.length,
          "boats",
        );
      } catch (error) {
        console.error("Redis cache write error:", error);
      }
    } else {
      console.log("⏭️  Skipping cache for empty results:", cacheKey);
    }

    return response;
  } else if (options?.sortBy && options?.sortOrder) {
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

  const response = {
    meta: {
      page,
      limit,
      total,
      totalPage,
    },
    data: result,
  };

  // Store in cache only if results are found
  if (result.length > 0) {
    try {
      await redisCache.set(
        cacheKey,
        response,
        60 * 2, // Cache for 2 minutes (reduced from 5)
      );
      console.log(
        "✅ Cache set for:",
        cacheKey,
        "with",
        result.length,
        "boats",
      );
    } catch (error) {
      console.error("Redis cache write error:", error);
    }
  } else {
    console.log("⏭️  Skipping cache for empty results:", cacheKey);
  }

  return response;
};
