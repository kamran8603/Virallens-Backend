import mongoose from "mongoose";

const connectDb = async (): Promise<void> => {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(uri);

    console.log("MongoDB connected successfully");

  } catch (err) {
    console.error("Database connection failed:", err);
    process.exit(1);
  }
};

export default connectDb;