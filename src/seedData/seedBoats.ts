import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Sample boat data that matches the Prisma schema
const boatSeedData = [
  {
    listingType: 'Charter Fishing',
    guests: 6,
    boatType: 'Fishing Boat',
    manufacturer: 'Sea Ray',
    licenceImages: [
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5',
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 28,
    modelYear: 2020,
    description:
      'Perfect for deep sea fishing adventures with state-of-the-art equipment',
    approvalStatus: 'APPROVE' as const,
    facilities: ['GPS', 'Fish Finder', 'Safety Equipment', 'Cooler'],
    gearAndCrew: ['Professional Captain', 'First Mate', 'Fishing Gear', 'Bait'],
    photos: [
      { url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5' },
      { url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000' },
    ],
    meetingPoint: {
      street: '123 Harbor Drive',
      city: 'Miami',
      country: 'USA',
      postCode: '33101',
      location: { lat: 25.7617, lng: -80.1918 },
      direction: 'Meet at the marina dock #15',
    },
    fishing: {
      species: ['Red Snapper', 'Grouper', 'Mahi Mahi', 'Tuna'],
      fishingLocation: ['Gulf Stream', 'Reef Areas', 'Deep Water'],
      fishingTechnique: ['Bottom Fishing', 'Trolling', 'Live Bait'],
      policies: [
        'Catch and Release Optional',
        'No Smoking',
        'Life Jackets Required',
      ],
      includedPrice: ['Fishing License', 'Bait', 'Ice', 'Equipment'],
    },
    trips: [
      {
        tripName: 'Half Day Reef Fishing',
        description: '4-hour fishing trip targeting reef fish',
        duration: 4,
        tripDays: ['Monday', 'Wednesday', 'Friday', 'Saturday', 'Sunday'],
        departureTime: '07:00',
        price: 400,
        species: ['Red Snapper', 'Grouper'],
        fishingLocation: ['Reef Areas'],
        fishingTechnique: ['Bottom Fishing'],
      },
      {
        tripName: 'Full Day Deep Sea',
        description: '8-hour deep sea fishing adventure',
        duration: 8,
        tripDays: ['Saturday', 'Sunday'],
        departureTime: '06:00',
        price: 800,
        species: ['Mahi Mahi', 'Tuna', 'Sailfish'],
        fishingLocation: ['Gulf Stream', 'Deep Water'],
        fishingTechnique: ['Trolling', 'Live Bait'],
      },
    ],
  },
  {
    listingType: 'Yacht Charter',
    guests: 12,
    boatType: 'Yacht',
    manufacturer: 'Azimut',
    licenceImages: [
      'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a',
    ],
    acceptSharedCharters: false,
    sharedBooking: false,
    boatLength: 65,
    modelYear: 2022,
    description: 'Luxury yacht perfect for special occasions and parties',
    approvalStatus: 'APPROVE' as const,
    facilities: ['Bar', 'Kitchen', 'Sound System', 'Air Conditioning', 'WiFi'],
    gearAndCrew: ['Captain', 'Chef', 'Steward', 'Safety Equipment'],
    photos: [
      { url: 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a' },
      { url: 'https://images.unsplash.com/photo-1582902258297-aa4b1ce8e42b' },
    ],
    meetingPoint: {
      street: '456 Yacht Club Road',
      city: 'Fort Lauderdale',
      country: 'USA',
      postCode: '33316',
      location: { lat: 26.1224, lng: -80.1373 },
      direction: 'Private yacht club entrance, slip A-12',
    },
    trips: [
      {
        tripName: 'Sunset Cruise',
        description: 'Romantic sunset cruise with dinner',
        duration: 3,
        tripDays: ['Friday', 'Saturday', 'Sunday'],
        departureTime: '17:00',
        price: 1200,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
    ],
  },
  {
    listingType: 'Sport Fishing',
    guests: 8,
    boatType: 'Sport Fishing Boat',
    manufacturer: 'Boston Whaler',
    licenceImages: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64',
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 35,
    modelYear: 2021,
    description: 'High-performance sport fishing boat for serious anglers',
    approvalStatus: 'APPROVE' as const,
    facilities: ['Twin Engines', 'Outriggers', 'Fighting Chair', 'Live Well'],
    gearAndCrew: [
      'Tournament Captain',
      'Mate',
      'Tournament Tackle',
      'Live Bait',
    ],
    photos: [
      { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64' },
    ],
    meetingPoint: {
      street: '789 Sport Marina Blvd',
      city: 'Key West',
      country: 'USA',
      postCode: '33040',
      location: { lat: 24.5551, lng: -81.78 },
      direction: 'Sport fishing marina, berth 23',
    },
    fishing: {
      species: ['Marlin', 'Sailfish', 'Dorado', 'Wahoo'],
      fishingLocation: ['Gulf Stream', 'Deep Water', 'Blue Water'],
      fishingTechnique: ['Trolling', 'Live Bait', 'Kite Fishing'],
      policies: ['Catch and Release Encouraged', 'Tournament Rules Apply'],
      includedPrice: ['Tournament Tackle', 'Live Bait', 'Drinks', 'Snacks'],
    },
    trips: [
      {
        tripName: 'Billfish Adventure',
        description: 'Full day billfish hunting expedition',
        duration: 10,
        tripDays: ['Thursday', 'Friday', 'Saturday', 'Sunday'],
        departureTime: '05:30',
        price: 1500,
        species: ['Marlin', 'Sailfish'],
        fishingLocation: ['Gulf Stream', 'Blue Water'],
        fishingTechnique: ['Trolling', 'Kite Fishing'],
      },
    ],
  },
];

async function seedBoats() {
  try {
    console.log('🌱 Starting boat seeding process...');

    // First, let's find an existing user to associate with boats
    let captainUser = await prisma.user.findFirst({
      where: { role: 'CAPTAIN' },
    });

    // If no captain exists, find any user or create one
    if (!captainUser) {
      captainUser = await prisma.user.findFirst();

      if (!captainUser) {
        console.log('Creating a test captain user...');
        captainUser = await prisma.user.create({
          data: {
            firstName: 'Test',
            lastName: 'Captain',
            email: `captain_${Date.now()}@example.com`,
            password: 'hashedPassword123',
            role: 'CAPTAIN',
            registerType: 'EMAILPASS',
          },
        });
      }
    }

    console.log(`Using user ${captainUser.email} as boat captain`);

    // Clear existing boats (optional)
    console.log('🗑️ Clearing existing boats and related data...');
    await prisma.booking.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.trips.deleteMany();
    await prisma.fishing.deleteMany();
    await prisma.boatImages.deleteMany();
    await prisma.boatVideos.deleteMany();
    await prisma.meetingPoint.deleteMany();
    await prisma.description.deleteMany();
    await prisma.boat.deleteMany();

    // Create boats with related data
    console.log(
      `📊 Creating ${boatSeedData.length} boats with complete data...`
    );

    for (let i = 0; i < boatSeedData.length; i++) {
      const boatData = boatSeedData[i];
      console.log(
        `Creating boat ${i + 1}: ${boatData.manufacturer} ${boatData.boatType}...`
      );

      const boat = await prisma.boat.create({
        data: {
          userId: captainUser.id,
          listingType: boatData.listingType,
          guests: boatData.guests,
          boatType: boatData.boatType,
          manufacturer: boatData.manufacturer,
          licenceImages: boatData.licenceImages,
          acceptSharedCharters: boatData.acceptSharedCharters,
          sharedBooking: boatData.sharedBooking,
          boatLength: boatData.boatLength,
          modelYear: boatData.modelYear,
          description: boatData.description,
          approvalStatus: boatData.approvalStatus,
          facilities: boatData.facilities,
          gearAndCrew: boatData.gearAndCrew,

          // Create related photos
          photos: {
            create: boatData.photos,
          },

          // Create meeting point
          meetingPoint: {
            create: boatData.meetingPoint,
          },

          // Create fishing data if exists
          ...(boatData.fishing && {
            fishing: {
              create: boatData.fishing,
            },
          }),

          // Create trips
          trips: {
            create: boatData.trips,
          },

          // Create description
          descriptions: {
            create: {
              listingTypeTitle: `${boatData.manufacturer} ${boatData.boatType}`,
              listingTypeDescription: boatData.description || '',
            },
          },
        },
        include: {
          photos: true,
          meetingPoint: true,
          fishing: true,
          trips: true,
          descriptions: true,
        },
      });

      console.log(
        `✅ Created boat: ${boat.manufacturer} ${boat.boatType} with ${boat.trips.length} trips`
      );
    }

    console.log('🎉 Boat seeding completed successfully!');

    // Display summary
    const totalBoats = await prisma.boat.count();
    console.log(`📈 Total boats in database: ${totalBoats}`);

    // Show boats by type
    const boatsByType = await prisma.boat.groupBy({
      by: ['boatType'],
      _count: {
        boatType: true,
      },
    });

    console.log('🚤 Boats by type:');
    boatsByType.forEach((type) => {
      console.log(`  - ${type.boatType}: ${type._count.boatType}`);
    });

    // Show trip price statistics
    const tripStats = await prisma.trips.aggregate({
      _min: { price: true },
      _max: { price: true },
      _avg: { price: true },
      _count: true,
    });

    console.log('💰 Trip price statistics:');
    console.log(`  - Total trips: ${tripStats._count}`);
    console.log(`  - Min trip price: $${tripStats._min.price}`);
    console.log(`  - Max trip price: $${tripStats._max.price}`);
    console.log(
      `  - Average trip price: $${Math.round(tripStats._avg.price || 0)}`
    );
  } catch (error) {
    console.error('❌ Error seeding boats:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  await seedBoats();
}

// Run if this file is executed directly
if (require.main === module) {
  main()
    .then(() => {
      console.log('✨ Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding failed:', error);
      process.exit(1);
    });
}

export default seedBoats;
