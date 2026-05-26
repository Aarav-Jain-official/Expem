// testMongo.js
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

const test = async () => {
  try {
    console.log("⏳ Connecting to MongoDB...");
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      family: 4, // force IPv4
      serverSelectionTimeoutMS: 5000, // fail fast if unreachable
    });
    console.log("✅ Connected! Host:", conn.connection.host);
    process.exit(0);
  } catch (err) {
    console.error("❌ Connection failed:", err.message);
    process.exit(1);
  }
};

test();
