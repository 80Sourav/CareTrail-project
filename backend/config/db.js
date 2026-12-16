import mongoose from 'mongoose';

export default async function connectDB() {
  if (!process.env.MONGO_URI?.trim()) throw new Error('MONGO_URI is required');
  // Never include a connection string or driver error with credentials in logs.
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  } catch {
    throw new Error('Cannot connect to MongoDB. Check MONGO_URI and network access.');
  }
}

export async function databaseReady() {
  if (mongoose.connection.readyState !== 1) return false;
  try {
    await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 2000 });
    return true;
  } catch {
    return false;
  }
}
