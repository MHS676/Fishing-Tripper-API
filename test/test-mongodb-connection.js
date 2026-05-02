const { MongoClient } = require("mongodb");

const testConnection = async () => {
  const uri = "mongodb://31.97.57.185:27018/fishingtripper?replicaSet=rs0";
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });

  console.log("🔍 Testing MongoDB connection...");
  console.log("📍 Server: 31.97.57.185:27018");
  console.log("📦 Database: fishingtripper");
  console.log("⏳ Timeout: 5 seconds\n");

  try {
    console.log("⏰ Connecting...");
    await client.connect();
    console.log("✅ SUCCESS: MongoDB connection is working!");

    // Test database access
    const db = client.db("fishingtripper");
    const collections = await db.listCollections().toArray();
    console.log(`📂 Found ${collections.length} collections`);

    await client.close();
  } catch (error) {
    console.error("❌ FAILED: Cannot connect to MongoDB");
    console.error("Error type:", error.name);
    console.error("Error message:", error.message);
    console.log("\n💡 Possible reasons:");
    console.log("  1. Server is down or unreachable");
    console.log("  2. Firewall blocking the connection");
    console.log("  3. Wrong IP address or port");
    console.log("  4. Replica set misconfigured");
    console.log("  5. Network connection issues");
    console.log("\n🔧 Solution: Use local MongoDB instead");
    console.log("  DATABASE_DEV_URL=mongodb://localhost:27017/fishingtripper");
  }
};

testConnection();
