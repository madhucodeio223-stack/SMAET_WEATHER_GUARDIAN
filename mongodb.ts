import mongoose from "mongoose";
import { logger } from "./logger";

let isConnected = false;

export async function connectMongoDB(): Promise<void> {
  if (isConnected) return;

  const uri = process.env["MONGO_URI"];
  if (!uri) {
    throw new Error("MONGO_URI environment variable is required");
  }

  try {
    await mongoose.connect(uri);

    for (const indexName of ["userId_1", "mobile_1"]) {
      try {
        await mongoose.connection.collection("users").dropIndex(indexName);
        logger.info({ indexName }, "Dropped stale index from users collection");
      } catch (err: any) {
        if (err?.codeName !== "IndexNotFound") {
          logger.warn({ err, indexName }, "Unable to drop stale index");
        }
      }
    }

    isConnected = true;
    logger.info("MongoDB connected");
  } catch (err) {
    logger.error({ err }, "MongoDB connection failed");
    throw err;
  }
}
