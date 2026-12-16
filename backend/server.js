import 'dotenv/config';
import { createApp } from './app.js';
import connectDB from './config/db.js';

try {
  const app = createApp();
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`CareTrail API listening on port ${port}`));
} catch (error) {
  console.error('CareTrail startup failed:', error.message);
  process.exit(1);
}
