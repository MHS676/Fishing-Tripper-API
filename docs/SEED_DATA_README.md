# Boat Seed Data Documentation

## Overview

This project now has comprehensive seed data for 10 different types of boats with complete information including trips, fishing details, meeting points, and photos.

## Seeded Data Summary

### Total Records Created

- **10 Boats** across various types and locations
- **13 Trips** with different durations and pricing
- **13 Photos** with high-quality Unsplash images
- **10 Meeting Points** across different US cities
- **7 Fishing Records** with species and techniques
- **3 Captain Users** to own the boats

### Boat Types Available

1. **Fishing Boat** - Sea Ray (Miami, FL) - Deep sea fishing
2. **Yacht** - Azimut (Fort Lauderdale, FL) - Luxury charter
3. **Sport Fishing Boat** - Boston Whaler (Key West, FL) - Tournament fishing
4. **Pontoon Boat** - Bennington (Tampa, FL) - Family friendly
5. **Speed Boat** - Cigarette Racing (Key Biscayne, FL) - High-speed tours
6. **Catamaran** - Lagoon (San Diego, CA) - Sailing adventures
7. **Bay Boat** - Pathfinder (Charleston, SC) - Inshore fishing
8. **Party Boat** - Custom Built (Las Vegas, NV) - Celebrations
9. **Eco Tour Boat** - Dusky (Everglades, FL) - Wildlife tours
10. **Center Console** - Grady-White (Virginia Beach, VA) - All-purpose fishing

### Price Range

- **Minimum Trip Price**: $275 (Wildlife Photography Tour)
- **Maximum Trip Price**: $3,200 (Full Day Luxury Charter)
- **Average Trip Price**: $1,013

### Boat Sizes

- **Smallest Boat**: 22 ft (Pathfinder Bay Boat)
- **Largest Boat**: 65 ft (Azimut Yacht)
- **Average Length**: 36 ft

## Available Scripts

### Seed Scripts

```bash
# Run basic boat seeding (3 boats)
npm run seed:boats

# Run comprehensive boat seeding (10 boats)
npm run seed:comprehensive
```

## API Endpoints Working With Seed Data

### Get All Boats

```bash
GET http://localhost:3001/api/v1/boat
```

Returns paginated list of all boats with complete details including:

- Boat information (type, manufacturer, length, etc.)
- Captain details
- Trip information with pricing
- Meeting point locations
- Fishing details (species, techniques, locations)
- Photos

### Example API Response Structure

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Boat retrieved Successfully",
  "data": {
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 10,
      "totalPage": 1
    },
    "data": [
      {
        "id": "...",
        "listingType": "Deep Sea Fishing",
        "guests": 6,
        "boatType": "Fishing Boat",
        "manufacturer": "Sea Ray",
        "boatLength": 28,
        "modelYear": 2020,
        "description": "Perfect for deep sea fishing adventures...",
        "facilities": ["GPS Navigation", "Fish Finder", ...],
        "captain": {
          "firstName": "Captain",
          "lastName": "captain1",
          "email": "captain1@fishingtripper.com"
        },
        "trips": [{
          "tripName": "Half Day Reef Fishing",
          "duration": 4,
          "price": 400,
          "species": ["Red Snapper", "Grouper"]
        }],
        "meetingPoint": [{
          "street": "123 Harbor Drive",
          "city": "Miami",
          "country": "USA",
          "location": {"lat": 25.7617, "lng": -80.1918}
        }],
        "fishing": [{
          "species": ["Red Snapper", "Grouper", "Mahi Mahi"],
          "fishingTechnique": ["Bottom Fishing", "Trolling"]
        }],
        "photos": [{
          "url": "https://images.unsplash.com/photo-1544551763-46a013bb70d5"
        }]
      }
    ]
  }
}
```

## Database Schema Relationships

The seed data creates proper relationships between:

- **Boats** → **Users** (captain relationship)
- **Boats** → **Trips** (one-to-many)
- **Boats** → **Photos** (one-to-many)
- **Boats** → **MeetingPoint** (one-to-many)
- **Boats** → **Fishing** (one-to-many)
- **Boats** → **Description** (one-to-many)

## Frontend Integration

The seeded data is ready to be consumed by your Next.js frontend:

1. **Boat Listings Page** - Display all boats with filtering and pagination
2. **Boat Detail Pages** - Show complete boat information with trip options
3. **Booking System** - Use trip data for booking functionality
4. **Search & Filter** - Filter by boat type, location, price range
5. **Maps Integration** - Use meeting point coordinates for map display

## Next Steps

1. **Test Frontend Integration**: Verify that the boat listing page displays the seeded data correctly
2. **Implement Filtering**: Add filters for boat type, location, price range, and guest capacity
3. **Add More Boats**: Use the seeding scripts as templates to add more diverse boat data
4. **Booking Testing**: Test the booking flow with the seeded trip data

## Maintenance

- **Re-run Seeds**: The seed scripts clear existing data before inserting new data
- **Update Data**: Modify the seed files and re-run to update boat information
- **Add More Boats**: Extend the `boatSeedData` array in the seed files

## Files Created/Modified

- `/src/seedData/seedBoats.ts` - Basic seeding script (3 boats)
- `/src/seedData/seedComprehensiveBoats.ts` - Comprehensive seeding (10 boats)
- `/package.json` - Added seed scripts
- Original `/boatSeedData.json` - Initial seed data (not used in final implementation)

## Captain Users

Three captain users were created:

- captain1@fishingtripper.com
- captain2@fishingtripper.com
- captain3@fishingtripper.com

All with password: `hashedPassword123` and role: `CAPTAIN`
