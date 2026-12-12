import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the configured MONGODB_URI.
 */
const connectDB = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }
  const conn = await mongoose.connect(uri);
  return conn;
};

export default connectDB;
