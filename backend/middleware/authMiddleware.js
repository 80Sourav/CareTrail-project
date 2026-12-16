import { verifyToken } from '../utils/generateToken.js';
import User from '../models/User.js';
import { errorResponse } from '../utils/apiResponse.js';

export async function protect(req, res, next) {
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return errorResponse(res, 401, 'Sign in required');
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    return errorResponse(res, 401, 'Invalid or expired session');
  }
  if (!/^[a-f\d]{24}$/i.test(decoded.id)) return errorResponse(res, 401, 'Invalid session');
  req.user = await User.findById(decoded.id).select('-password');
  if (!req.user) return errorResponse(res, 401, 'Invalid session');
  next();
}
