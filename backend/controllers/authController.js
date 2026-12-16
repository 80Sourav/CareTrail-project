import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

function session(user) {
  return { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) };
}

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' ||
        !email.trim() || typeof password !== 'string' || !password) {
      return errorResponse(res, 400, 'Please fill in all required fields');
    }
    if (password.length < 6 || Buffer.byteLength(password) > 72) {
      return errorResponse(res, 400, 'Use at least 6 characters and at most 72 bytes for your password');
    }
    const user = await User.create({ name, email, password });
    return successResponse(res, 201, 'User registered successfully', session(user));
  } catch (error) {
    if (error.code === 11000) return errorResponse(res, 409, 'User already exists with this email');
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return errorResponse(res, 400, 'Please provide email and password');
    }
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return errorResponse(res, 401, 'Invalid email or password');
    }
    return successResponse(res, 200, 'Login successful', session(user));
  } catch (error) {
    next(error);
  }
};

export const getMe = (req, res) => successResponse(res, 200, 'User details retrieved', req.user);
