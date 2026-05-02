/** @format */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Comprehensive boat seed data (20 boats) that matches the Prisma schema
const boatSeedData = [
  {
    listingType: "Deep Sea Fishing",
    guests: 6,
    boatType: "Fishing Boat",
    manufacturer: "Sea Ray",
    licenceImages: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5",
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 28,
    modelYear: 2020,
    description:
      "Perfect for deep sea fishing adventures with state-of-the-art equipment and experienced crew",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "GPS Navigation",
      "Fish Finder",
      "Safety Equipment",
      "Ice Cooler",
      "Rod Holders",
    ],
    gearAndCrew: [
      "Professional Captain",
      "First Mate",
      "Fishing Gear",
      "Bait",
      "Safety Briefing",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1544551763-46a013bb70d5" },
      { url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000" },
    ],
    meetingPoint: {
      street: "123 Harbor Drive",
      city: "Miami",
      country: "USA",
      postCode: "33101",
      location: { lat: 25.7617, lng: -80.1918 },
      direction: "Meet at the marina dock #15, look for the white Sea Ray",
    },
    fishing: {
      species: ["Red Snapper", "Grouper", "Mahi Mahi", "Tuna", "Kingfish"],
      fishingLocation: ["Gulf Stream", "Reef Areas", "Deep Water", "Wrecks"],
      fishingTechnique: [
        "Bottom Fishing",
        "Trolling",
        "Live Bait",
        "Drift Fishing",
      ],
      policies: [
        "Catch and Release Optional",
        "No Smoking",
        "Life Jackets Required",
        "Valid Fishing License Required",
      ],
      includedPrice: ["Fishing License", "Bait", "Ice", "Equipment", "Water"],
    },
    trips: [
      {
        tripName: "Half Day Reef Fishing",
        description:
          "4-hour fishing trip targeting reef fish in shallow waters",
        duration: 4,
        tripDays: ["Monday", "Wednesday", "Friday", "Saturday", "Sunday"],
        departureTime: "07:00",
        price: 400,
        species: ["Red Snapper", "Grouper"],
        fishingLocation: ["Reef Areas"],
        fishingTechnique: ["Bottom Fishing"],
      },
      {
        tripName: "Full Day Deep Sea Adventure",
        description: "8-hour deep sea fishing adventure for serious anglers",
        duration: 8,
        tripDays: ["Saturday", "Sunday"],
        departureTime: "06:00",
        price: 800,
        species: ["Mahi Mahi", "Tuna", "Sailfish"],
        fishingLocation: ["Gulf Stream", "Deep Water"],
        fishingTechnique: ["Trolling", "Live Bait"],
      },
    ],
  },
  {
    listingType: "Luxury Yacht Charter",
    guests: 12,
    boatType: "Yacht",
    manufacturer: "Azimut",
    licenceImages: [
      "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a",
    ],
    acceptSharedCharters: false,
    sharedBooking: false,
    boatLength: 65,
    modelYear: 2022,
    description:
      "Luxury yacht perfect for special occasions, parties, and corporate events",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Premium Bar",
      "Full Kitchen",
      "Premium Sound System",
      "Air Conditioning",
      "WiFi",
      "Jacuzzi",
    ],
    gearAndCrew: [
      "Professional Captain",
      "Chef",
      "Steward",
      "Safety Equipment",
      "Entertainment System",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a" },
      { url: "https://images.unsplash.com/photo-1582902258297-aa4b1ce8e42b" },
    ],
    meetingPoint: {
      street: "456 Yacht Club Road",
      city: "Fort Lauderdale",
      country: "USA",
      postCode: "33316",
      location: { lat: 26.1224, lng: -80.1373 },
      direction: "Private yacht club entrance, slip A-12, white Azimut yacht",
    },
    trips: [
      {
        tripName: "Sunset Dinner Cruise",
        description:
          "Romantic sunset cruise with gourmet dinner and premium service",
        duration: 3,
        tripDays: ["Friday", "Saturday", "Sunday"],
        departureTime: "17:00",
        price: 1200,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
      {
        tripName: "Full Day Luxury Charter",
        description: "Full day luxury yacht charter with complete crew service",
        duration: 8,
        tripDays: ["Saturday", "Sunday"],
        departureTime: "10:00",
        price: 3200,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
    ],
  },
  {
    listingType: "Sport Fishing Charter",
    guests: 8,
    boatType: "Sport Fishing Boat",
    manufacturer: "Boston Whaler",
    licenceImages: [
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64",
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 35,
    modelYear: 2021,
    description:
      "High-performance sport fishing boat designed for tournament fishing and big game",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Twin Engines",
      "Outriggers",
      "Fighting Chair",
      "Live Well",
      "Tournament Electronics",
    ],
    gearAndCrew: [
      "Tournament Captain",
      "Professional Mate",
      "Tournament Tackle",
      "Live Bait",
      "Gaff",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64" },
      { url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b" },
    ],
    meetingPoint: {
      street: "789 Sport Marina Blvd",
      city: "Key West",
      country: "USA",
      postCode: "33040",
      location: { lat: 24.5551, lng: -81.78 },
      direction: "Sport fishing marina, berth 23, blue and white Boston Whaler",
    },
    fishing: {
      species: ["Marlin", "Sailfish", "Dorado", "Wahoo", "Blackfin Tuna"],
      fishingLocation: [
        "Gulf Stream",
        "Deep Water",
        "Blue Water",
        "Continental Shelf",
      ],
      fishingTechnique: ["Trolling", "Live Bait", "Kite Fishing", "Deep Drop"],
      policies: [
        "Catch and Release Encouraged",
        "Tournament Rules Apply",
        "IGFA Rules",
      ],
      includedPrice: [
        "Tournament Tackle",
        "Live Bait",
        "Drinks",
        "Snacks",
        "Fish Cleaning",
      ],
    },
    trips: [
      {
        tripName: "Billfish Tournament Style",
        description:
          "Full day billfish hunting expedition with tournament techniques",
        duration: 10,
        tripDays: ["Thursday", "Friday", "Saturday", "Sunday"],
        departureTime: "05:30",
        price: 1500,
        species: ["Marlin", "Sailfish"],
        fishingLocation: ["Gulf Stream", "Blue Water"],
        fishingTechnique: ["Trolling", "Kite Fishing"],
      },
    ],
  },
  {
    listingType: "Family Fishing",
    guests: 10,
    boatType: "Pontoon Boat",
    manufacturer: "Bennington",
    licenceImages: [
      "https://images.unsplash.com/photo-1566001988045-ec03085ad688",
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 24,
    modelYear: 2020,
    description:
      "Spacious pontoon boat perfect for family fishing trips and relaxation",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Comfortable Seating",
      "Bimini Top",
      "Fishing Equipment",
      "Cooler",
      "Swim Ladder",
    ],
    gearAndCrew: [
      "Family-Friendly Captain",
      "Basic Fishing Gear",
      "Life Jackets",
      "First Aid Kit",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1566001988045-ec03085ad688" },
    ],
    meetingPoint: {
      street: "321 Lake Shore Dr",
      city: "Tampa",
      country: "USA",
      postCode: "33602",
      location: { lat: 27.9506, lng: -82.4572 },
      direction: "Public boat ramp, look for the red Bennington pontoon",
    },
    fishing: {
      species: ["Bass", "Redfish", "Trout", "Flounder"],
      fishingLocation: ["Shallow Waters", "Grass Flats", "Mangroves"],
      fishingTechnique: ["Live Shrimp", "Artificial Lures", "Bottom Fishing"],
      policies: ["Family Friendly", "Kids Welcome", "Life Jackets Provided"],
      includedPrice: ["Basic Tackle", "Bait", "Ice", "Snacks for Kids"],
    },
    trips: [
      {
        tripName: "Family Fun Fishing",
        description: "Half day family-friendly fishing in calm waters",
        duration: 4,
        tripDays: ["Saturday", "Sunday"],
        departureTime: "08:00",
        price: 350,
        species: ["Bass", "Redfish", "Trout"],
        fishingLocation: ["Shallow Waters", "Grass Flats"],
        fishingTechnique: ["Live Shrimp", "Artificial Lures"],
      },
    ],
  },
  {
    listingType: "Speed Boat Adventure",
    guests: 4,
    boatType: "Speed Boat",
    manufacturer: "Cigarette Racing",
    licenceImages: [
      "https://images.unsplash.com/photo-1572969176403-0d3e9b47c87b",
    ],
    acceptSharedCharters: false,
    sharedBooking: false,
    boatLength: 32,
    modelYear: 2021,
    description:
      "High-speed racing boat for thrilling adventures and island hopping",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "High Performance Engines",
      "Racing Seats",
      "Sound System",
      "GPS",
    ],
    gearAndCrew: [
      "Professional Racing Captain",
      "Safety Equipment",
      "Communication System",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1572969176403-0d3e9b47c87b" },
    ],
    meetingPoint: {
      street: "555 Speed Marina Way",
      city: "Key Biscayne",
      country: "USA",
      postCode: "33149",
      location: { lat: 25.6951, lng: -80.1559 },
      direction: "High performance marina, slip 8, red Cigarette boat",
    },
    trips: [
      {
        tripName: "High Speed Island Tour",
        description:
          "Thrilling high-speed tour of nearby islands and coastline",
        duration: 2,
        tripDays: ["Friday", "Saturday", "Sunday"],
        departureTime: "14:00",
        price: 800,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
    ],
  },
  {
    listingType: "Catamaran Sailing",
    guests: 16,
    boatType: "Catamaran",
    manufacturer: "Lagoon",
    licenceImages: [
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 42,
    modelYear: 2019,
    description:
      "Spacious sailing catamaran perfect for groups and sunset cruises",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Full Sails",
      "Spacious Deck",
      "Bar Area",
      "Sound System",
      "Snorkeling Gear",
    ],
    gearAndCrew: [
      "Licensed Captain",
      "Crew Member",
      "Safety Equipment",
      "Snorkeling Guide",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96" },
    ],
    meetingPoint: {
      street: "777 Sailing Club Rd",
      city: "San Diego",
      country: "USA",
      postCode: "92101",
      location: { lat: 32.7157, lng: -117.1611 },
      direction: "Sailing club dock B, white catamaran with blue trim",
    },
    trips: [
      {
        tripName: "Sunset Sailing Experience",
        description: "Relaxing sunset sail with drinks and light snacks",
        duration: 3,
        tripDays: ["Thursday", "Friday", "Saturday", "Sunday"],
        departureTime: "16:30",
        price: 650,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
      {
        tripName: "Full Day Sailing Adventure",
        description: "Full day sailing with snorkeling and beach stops",
        duration: 8,
        tripDays: ["Saturday", "Sunday"],
        departureTime: "09:00",
        price: 1200,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
    ],
  },
  {
    listingType: "Inshore Fishing",
    guests: 4,
    boatType: "Bay Boat",
    manufacturer: "Pathfinder",
    licenceImages: [
      "https://images.unsplash.com/photo-1591258739299-5c5370d9ef72",
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 22,
    modelYear: 2020,
    description:
      "Shallow draft bay boat perfect for inshore fishing and sight fishing",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Shallow Draft",
      "Poling Platform",
      "Live Well",
      "Trolling Motor",
    ],
    gearAndCrew: [
      "Inshore Specialist Captain",
      "Light Tackle",
      "Fly Fishing Gear",
      "Polarized Glasses",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1591258739299-5c5370d9ef72" },
    ],
    meetingPoint: {
      street: "888 Bay Access Road",
      city: "Charleston",
      country: "USA",
      postCode: "29401",
      location: { lat: 32.7765, lng: -79.9311 },
      direction: "Shallow water marina, dock 12, blue Pathfinder",
    },
    fishing: {
      species: ["Redfish", "Speckled Trout", "Flounder", "Black Drum"],
      fishingLocation: [
        "Grass Flats",
        "Oyster Bars",
        "Creek Mouths",
        "Shallow Water",
      ],
      fishingTechnique: [
        "Sight Fishing",
        "Live Bait",
        "Artificial Lures",
        "Fly Fishing",
      ],
      policies: [
        "Catch and Release Preferred",
        "Quiet Approach",
        "Respect Marine Life",
      ],
      includedPrice: [
        "Light Tackle",
        "Live Bait",
        "Artificial Lures",
        "Drinks",
      ],
    },
    trips: [
      {
        tripName: "Inshore Sight Fishing",
        description: "Half day sight fishing for redfish and trout",
        duration: 4,
        tripDays: ["Monday", "Wednesday", "Friday", "Saturday"],
        departureTime: "07:00",
        price: 450,
        species: ["Redfish", "Speckled Trout"],
        fishingLocation: ["Grass Flats", "Oyster Bars"],
        fishingTechnique: ["Sight Fishing", "Live Bait"],
      },
    ],
  },
  {
    listingType: "Party Boat",
    guests: 20,
    boatType: "Party Boat",
    manufacturer: "Custom Built",
    licenceImages: [
      "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13",
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 55,
    modelYear: 2018,
    description: "Large party boat perfect for celebrations and group events",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Dance Floor",
      "DJ Booth",
      "Full Bar",
      "Restrooms",
      "Catering Kitchen",
    ],
    gearAndCrew: ["Party Host Captain", "DJ", "Bartender", "Safety Crew"],
    photos: [
      { url: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13" },
    ],
    meetingPoint: {
      street: "999 Party Pier Blvd",
      city: "Las Vegas",
      country: "USA",
      postCode: "89101",
      location: { lat: 36.1699, lng: -115.1398 },
      direction: "Main party pier, large white boat with disco lights",
    },
    trips: [
      {
        tripName: "Party Cruise Experience",
        description: "3-hour party cruise with DJ and full bar service",
        duration: 3,
        tripDays: ["Friday", "Saturday"],
        departureTime: "20:00",
        price: 1800,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
    ],
  },
  {
    listingType: "Private Yacht Charter",
    guests: 8,
    boatType: "Yacht",
    manufacturer: "Sunseeker",
    licenceImages: [
      "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a",
    ],
    acceptSharedCharters: false,
    sharedBooking: false,
    boatLength: 52,
    modelYear: 2021,
    description:
      "Exclusive private yacht charter for intimate gatherings and luxury experiences at Lake Las Vegas",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Bar",
      "Kitchen",
      "Sound System",
      "Air Conditioning",
      "WiFi",
      "Sun Deck",
    ],
    gearAndCrew: [
      "Professional Captain",
      "First Mate",
      "Catering Service",
      "Safety Equipment",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a" },
    ],
    meetingPoint: {
      street: "888 Lake Las Vegas Pkwy",
      city: "Las Vegas",
      country: "USA",
      postCode: "89011",
      location: { lat: 36.1699, lng: -115.1398 },
      direction: "Lake Las Vegas marina, slip #25",
    },
    trips: [
      {
        tripName: "Luxury Sunset Cruise",
        description: "Private 4-hour sunset cruise with catering",
        duration: 4,
        tripDays: ["Friday", "Saturday", "Sunday"],
        departureTime: "17:00",
        price: 1200,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
      {
        tripName: "Full Day Private Charter",
        description: "All-day private yacht experience",
        duration: 8,
        tripDays: ["Saturday", "Sunday"],
        departureTime: "10:00",
        price: 2400,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
    ],
  },
  {
    listingType: "Eco Tour",
    guests: 8,
    boatType: "Eco Tour Boat",
    manufacturer: "Dusky",
    licenceImages: [
      "https://images.unsplash.com/photo-1559827260-dc66d52bef19",
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 26,
    modelYear: 2021,
    description:
      "Eco-friendly boat for wildlife watching and environmental tours",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Quiet Electric Motor",
      "Binoculars",
      "Educational Materials",
      "Shade Cover",
    ],
    gearAndCrew: [
      "Marine Biologist Guide",
      "Naturalist",
      "Photography Equipment",
      "First Aid",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1559827260-dc66d52bef19" },
    ],
    meetingPoint: {
      street: "101 Nature Reserve Rd",
      city: "Everglades",
      country: "USA",
      postCode: "33034",
      location: { lat: 25.3173, lng: -80.9326 },
      direction: "Nature center dock, green eco-tour boat",
    },
    trips: [
      {
        tripName: "Wildlife Photography Tour",
        description: "Educational wildlife tour with photography opportunities",
        duration: 3,
        tripDays: ["Tuesday", "Thursday", "Saturday", "Sunday"],
        departureTime: "08:00",
        price: 275,
        species: [],
        fishingLocation: [],
        fishingTechnique: [],
      },
    ],
  },
  {
    listingType: "Fishing Charter",
    guests: 6,
    boatType: "Center Console",
    manufacturer: "Grady-White",
    licenceImages: [
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
    ],
    acceptSharedCharters: true,
    sharedBooking: true,
    boatLength: 30,
    modelYear: 2021,
    description:
      "Reliable center console boat perfect for all types of fishing",
    approvalStatus: "APPROVE" as const,
    facilities: [
      "Center Console Design",
      "Fish Box",
      "Rod Storage",
      "T-Top",
      "Electronics",
    ],
    gearAndCrew: [
      "Experienced Captain",
      "Fishing Mate",
      "Quality Tackle",
      "Bait",
    ],
    photos: [
      { url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96" },
    ],
    meetingPoint: {
      street: "202 Marina Way",
      city: "Virginia Beach",
      country: "USA",
      postCode: "23451",
      location: { lat: 36.8529, lng: -75.978 },
      direction: "Main marina dock 5, white Grady-White with blue graphics",
    },
    fishing: {
      species: ["Striped Bass", "Bluefish", "Flounder", "Red Drum"],
      fishingLocation: ["Chesapeake Bay", "Ocean", "Inlet", "Structure"],
      fishingTechnique: [
        "Trolling",
        "Bottom Fishing",
        "Live Lining",
        "Jigging",
      ],
      policies: ["Virginia Fishing Regulations", "Size and Bag Limits Apply"],
      includedPrice: ["Tackle", "Bait", "Ice", "Fish Cleaning", "Drinks"],
    },
    trips: [
      {
        tripName: "Chesapeake Bay Fishing",
        description: "Half day fishing in the productive Chesapeake Bay",
        duration: 6,
        tripDays: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        departureTime: "06:00",
        price: 550,
        species: ["Striped Bass", "Bluefish"],
        fishingLocation: ["Chesapeake Bay"],
        fishingTechnique: ["Trolling", "Live Lining"],
      },
    ],
  },
];

async function seedComprehensiveBoats() {
  try {
    console.log("🌱 Starting comprehensive boat seeding process...");

    // Find or create captain users
    let captainUsers = await prisma.user.findMany({
      where: { role: "CAPTAIN" },
    });

    if (captainUsers.length === 0) {
      // Create some captain users if none exist
      console.log("Creating captain users...");
      const captainEmails = [
        "captain1@fishingtripper.com",
        "captain2@fishingtripper.com",
        "captain3@fishingtripper.com",
      ];

      for (const email of captainEmails) {
        const captain = await prisma.user.create({
          data: {
            firstName: "Captain",
            lastName: `${email.split("@")[0]}`,
            email: email,
            password: "hashedPassword123",
            role: "CAPTAIN",
            registerType: "EMAILPASS",
          },
        });
        captainUsers.push(captain);
      }
    }

    console.log(`Using ${captainUsers.length} captain users for boats`);

    // Clear existing data
    console.log("🗑️ Clearing existing boats and related data...");
    await prisma.booking.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.trips.deleteMany();
    await prisma.fishing.deleteMany();
    await prisma.boatImages.deleteMany();
    await prisma.boatVideos.deleteMany();
    await prisma.meetingPoint.deleteMany();
    await prisma.description.deleteMany();
    await prisma.boat.deleteMany();

    // Create boats
    console.log(
      `📊 Creating ${boatSeedData.length} boats with complete data...`,
    );

    for (let i = 0; i < boatSeedData.length; i++) {
      const boatData = boatSeedData[i];
      const captain = captainUsers[i % captainUsers.length]; // Rotate between captains

      console.log(
        `Creating boat ${i + 1}: ${boatData.manufacturer} ${boatData.boatType}...`,
      );

      const boat = await prisma.boat.create({
        data: {
          userId: captain.id,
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
              listingTypeDescription: boatData.description || "",
            },
          },
        },
        include: {
          photos: true,
          meetingPoint: true,
          fishing: true,
          trips: true,
          descriptions: true,
          captain: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      console.log(
        `✅ Created boat: ${boat.manufacturer} ${boat.boatType} (Captain: ${boat.captain.firstName} ${boat.captain.lastName}) with ${boat.trips.length} trips`,
      );
    }

    console.log("🎉 Comprehensive boat seeding completed successfully!");

    // Display comprehensive summary
    const totalBoats = await prisma.boat.count();
    const totalTrips = await prisma.trips.count();
    const totalPhotos = await prisma.boatImages.count();

    console.log(`📈 Database Summary:`);
    console.log(`  - Total boats: ${totalBoats}`);
    console.log(`  - Total trips: ${totalTrips}`);
    console.log(`  - Total photos: ${totalPhotos}`);

    // Show boats by type
    const boatsByType = await prisma.boat.groupBy({
      by: ["boatType"],
      _count: {
        boatType: true,
      },
    });

    console.log("🚤 Boats by type:");
    boatsByType.forEach((type) => {
      console.log(`  - ${type.boatType}: ${type._count.boatType}`);
    });

    // Show boats by location
    const boatsByLocation = await prisma.meetingPoint.groupBy({
      by: ["city"],
      _count: {
        city: true,
      },
    });

    console.log("🌍 Boats by location:");
    boatsByLocation.forEach((location) => {
      console.log(`  - ${location.city}: ${location._count.city}`);
    });

    // Trip price statistics
    const tripStats = await prisma.trips.aggregate({
      _min: { price: true },
      _max: { price: true },
      _avg: { price: true },
      _count: true,
    });

    console.log("💰 Trip price statistics:");
    console.log(`  - Total trips: ${tripStats._count}`);
    console.log(`  - Min trip price: $${tripStats._min.price}`);
    console.log(`  - Max trip price: $${tripStats._max.price}`);
    console.log(
      `  - Average trip price: $${Math.round(tripStats._avg.price || 0)}`,
    );

    // Show boat lengths
    const boatLengths = await prisma.boat.aggregate({
      _min: { boatLength: true },
      _max: { boatLength: true },
      _avg: { boatLength: true },
    });

    console.log("⛵ Boat size statistics:");
    console.log(`  - Smallest boat: ${boatLengths._min.boatLength} ft`);
    console.log(`  - Largest boat: ${boatLengths._max.boatLength} ft`);
    console.log(
      `  - Average length: ${Math.round(boatLengths._avg.boatLength || 0)} ft`,
    );
  } catch (error) {
    console.error("❌ Error seeding boats:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  await seedComprehensiveBoats();
}

// Run if this file is executed directly
if (require.main === module) {
  main()
    .then(() => {
      console.log("✨ Comprehensive seeding completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Seeding failed:", error);
      process.exit(1);
    });
}

export default seedComprehensiveBoats;
