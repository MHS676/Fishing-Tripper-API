/** @format */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedBookings() {
  console.log("🌱 Starting booking seeding...");

  try {
    // Get a user to create bookings for
    const user = await prisma.user.findFirst({
      where: {
        role: "USER",
        isDeleted: false,
        status: "ACTIVE",
      },
    });

    if (!user) {
      console.log("❌ No active user found. Please run seed:users first.");
      return;
    }

    console.log(`Using user: ${user.email}`);

    // Get boats with trips
    const boats = await prisma.boat.findMany({
      where: {
        approvalStatus: "APPROVE",
      },
      include: {
        trips: true,
      },
    });

    if (boats.length === 0) {
      console.log("❌ No approved boats found. Please run seed first.");
      return;
    }

    console.log(`Found ${boats.length} boats with trips`);

    // Clear existing bookings
    await prisma.booking.deleteMany({});
    console.log("🗑️ Cleared existing bookings");

    const bookings = [];

    for (const boat of boats) {
      if (boat.trips.length === 0) continue;

      for (const trip of boat.trips) {
        // Create a booking for each trip
        const tripDate = new Date();
        tripDate.setDate(
          tripDate.getDate() + Math.floor(Math.random() * 30) + 1,
        );

        const booking = await prisma.booking.create({
          data: {
            userId: user.id,
            boatId: boat.id,
            tripId: trip.id,
            groupSize: Math.floor(Math.random() * 4) + 2,
            payFirst: trip.price,
            payDue: 0,
            paymentStatus: "PAID",
            tripDate: tripDate,
            bookingType: boat.sharedBooking ? "GROUP" : "PRIVATE",
            status: "UPCOMING",
          },
        });

        bookings.push(booking);
        console.log(`✅ Created booking for trip: ${trip.tripName}`);
      }
    }

    // Create some pending bookings
    const pendingBoat = boats[0];
    if (pendingBoat && pendingBoat.trips.length > 0) {
      const pendingDate = new Date();
      pendingDate.setDate(pendingDate.getDate() + 7);

      await prisma.booking.create({
        data: {
          userId: user.id,
          boatId: pendingBoat.id,
          tripId: pendingBoat.trips[0].id,
          groupSize: 3,
          payFirst: 0,
          payDue: pendingBoat.trips[0].price,
          paymentStatus: "UNPAID",
          tripDate: pendingDate,
          bookingType: "PRIVATE",
          status: "PENDING",
        },
      });
      console.log("✅ Created pending booking");
    }

    console.log(`\n🎉 Booking seeding completed!`);
    console.log(`📊 Total bookings created: ${bookings.length + 1}`);
  } catch (error) {
    console.error("❌ Error seeding bookings:", error);
  } finally {
    await prisma.$disconnect();
    console.log("✨ Seeding completed, exiting...");
    process.exit(0);
  }
}

seedBookings();
