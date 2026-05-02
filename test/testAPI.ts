/** @format */

import axios from "axios";

async function testAPI() {
  try {
    console.log("🧪 Testing API search...\n");

    const params = {
      city: "Everglades",
      startDate: "2026-01-31",
      endDate: "2026-01-31",
      guests: "4",
      page: "1",
      limit: "10",
    };

    console.log("Request params:", params);

    const queryString = new URLSearchParams(params).toString();
    const url = `http://localhost:3001/api/v1/boat?${queryString}`;

    console.log("Full URL:", url, "\n");

    const response = await axios.get(url);

    console.log("Response status:", response.status);
    console.log("Total boats found:", response.data?.data?.meta?.total);
    console.log("Boats returned:", response.data?.data?.data?.length);

    if (response.data?.data?.data?.length > 0) {
      console.log("\n✅ Boats found:");
      response.data.data.data.forEach((boat: any, index: number) => {
        console.log(`\nBoat ${index + 1}:`);
        console.log(`  - ID: ${boat.id}`);
        console.log(`  - Type: ${boat.listingType}`);
        console.log(`  - Manufacturer: ${boat.manufacturer} ${boat.boatType}`);
        console.log(`  - Guests: ${boat.guests}`);
        console.log(`  - Shared Booking: ${boat.sharedBooking}`);
        console.log(
          `  - Meeting Points:`,
          boat.meetingPoint?.map((mp: any) => mp.city).join(", "),
        );
        console.log(`  - Trips: ${boat.trips?.length}`);
      });
    } else {
      console.log("\n❌ No boats found!");
      console.log("\nFull response:", JSON.stringify(response.data, null, 2));
    }
  } catch (error: any) {
    console.error("❌ Error:", error.message);
    if (error.response) {
      console.error("Response data:", error.response.data);
    }
  }
}

testAPI();
