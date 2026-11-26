import mongoose from "mongoose";

const MAX_ATTEMPTS = 8;
const BASE_DELAY_MS = 1500;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not set");
  }

  mongoose.set("strictQuery", true);

  let lastError: Error | undefined;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8_000,
        connectTimeoutMS: 8_000,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      lastError = error as Error;
      const wait = BASE_DELAY_MS * attempt;
      console.error(
        `MongoDB connect failed (attempt ${attempt}/${MAX_ATTEMPTS}): ${lastError.message}`,
      );
      if (attempt < MAX_ATTEMPTS) {
        console.log(`Retrying in ${wait}ms…`);
        await new Promise((r) => setTimeout(r, wait));
      }
    }
  }

  throw lastError ?? new Error("MongoDB connection failed");
};
