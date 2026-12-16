import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

function session({ _id, name, email }) {
  return { _id, name, email, token: generateToken(_id) };
}

function credentials(body) {
  const { email, password } = body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !password) return null;
  if (!/^[^\s@]+@[^\s@]+$/.test(email.trim())) return null;
  return { email: email.trim().toLowerCase(), password };
}

export async function registerUser(req, res, next) {
  const login = credentials(req.body);
  const name = req.body?.name;
  if (!login || typeof name !== 'string' || !name.trim() || login.password.length < 6 ||
      Buffer.byteLength(login.password) > 72) {
    return errorResponse(res, 400, 'Check your name, email and password (6 characters minimum, 72 bytes maximum)');
  }
  try {
    const user = await User.create({ name, ...login });
    return successResponse(res, 201, 'User registered successfully', session(user));
  } catch (error) {
    if (error.code === 11000) return errorResponse(res, 409, 'Email already registered');
    next(error);
  }
}

export async function loginUser(req, res, next) {
  const login = credentials(req.body);
  if (!login) return errorResponse(res, 400, 'Please provide email and password');
  try {
    const user = await User.findOne({ email: login.email });
    if (!user || !(await user.matchPassword(login.password))) {
      return errorResponse(res, 401, 'Invalid email or password');
    }
    return successResponse(res, 200, 'Login successful', session(user));
  } catch (error) {
    next(error);
  }
}

export function getMe(req, res) {
  return successResponse(res, 200, 'User details retrieved', req.user);
}
