import { rateLimit } from 'express-rate-limit';

const options = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
};

export const authLimit = rateLimit({ ...options, limit: 20 });
const byUser = (req) => String(req.user._id);
export const uploadLimit = rateLimit({ ...options, keyGenerator: byUser, limit: 10 });
export const chatLimit = rateLimit({ ...options, keyGenerator: byUser, limit: 30 });
