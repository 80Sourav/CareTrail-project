import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET?.trim()) {
  throw new Error('JWT_SECRET is required in production');
}

const jwtSecret = process.env.JWT_SECRET?.trim() ? process.env.JWT_SECRET : randomBytes(32);

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET is missing. Local sessions will expire when the server restarts.');
}

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, jwtSecret, { expiresIn: '30d' });
};

export const verifyToken = (token) => jwt.verify(token, jwtSecret);

export default generateToken;
