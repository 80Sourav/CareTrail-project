import mongoose from 'mongoose';

export default async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
}

export function ready() {
  return mongoose.connection.readyState === 1;
}

export async function ping() {
  try {
    await mongoose.connection.db.admin().ping({ timeoutMS: 2000 });
    return true;
  } catch {
    return false;
  }
}
