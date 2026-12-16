// Run from the old backend directory before moving hosts. Preserve source files for verification.
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Prescription from './models/Prescription.js';
import { fileType } from './middleware/uploadMiddleware.js';

let copied = 0;
let skipped = 0;
try {
  await connectDB();
  const pending = Prescription.find({ filePath: { $exists: true }, original: { $exists: false } })
    .select('_id +filePath').cursor();
  for await (const record of pending) {
    try {
      if (!/^uploads\/prescription-\d+\.(png|jpe?g|webp|pdf)$/i.test(record.filePath)) {
        throw new Error('Unexpected path');
      }
      const original = await readFile(new URL(record.filePath, import.meta.url));
      const contentType = fileType(original);
      if (!contentType || original.length > 10_000_000) throw new Error('Invalid file');
      const result = await Prescription.updateOne(
        { _id: record._id, filePath: record.filePath, original: { $exists: false } },
        { $set: { original, contentType }, $unset: { filePath: 1 } }
      );
      if (!result.modifiedCount) throw new Error('Record changed');
      copied++;
    } catch {
      skipped++;
      console.error('Review prescription', record.id);
    }
  }
  console.log({ copied, skipped });
  if (skipped) process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
