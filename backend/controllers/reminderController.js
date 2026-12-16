import Reminder from '../models/Reminder.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import mongoose from 'mongoose';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getReminders = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const reminders = await Reminder.find({ user: userId }).sort({ createdAt: -1 });
    return successResponse(res, 200, 'Reminders list retrieved', reminders);
  } catch (error) {
    next(error);
  }
};

export const createReminder = async (req, res, next) => {
  try {
    const { title, type, time, days } = req.body;
    const userId = req.user._id;

    if (!title || !time) {
      return errorResponse(res, 400, 'Title and time are required for a reminder');
    }

    const reminderData = {
      user: userId,
      title,
      type: type || 'medicine',
      time,
      days: days && days.length > 0 ? days : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: true,
    };

    const reminder = await Reminder.create(reminderData);
    return successResponse(res, 201, 'Reminder created successfully', reminder);
  } catch (error) {
    next(error);
  }
};

export const updateReminder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isValidObjectId(id)) {
      const reminder = await Reminder.findById(id);
      if (reminder) {
        // Ownership verification
        if (req.user && reminder.user.toString() !== req.user._id.toString()) {
          return errorResponse(res, 403, 'Forbidden: You do not have permission to update this reminder');
        }

        for (const key of ['title', 'type', 'time', 'days', 'isActive']) {
          if (req.body[key] !== undefined) reminder[key] = req.body[key];
        }
        const updated = await reminder.save();
        return successResponse(res, 200, 'Reminder updated successfully', updated);
      }
    }

    return errorResponse(res, 404, 'Reminder not found');
  } catch (error) {
    next(error);
  }
};

export const deleteReminder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isValidObjectId(id)) {
      const reminder = await Reminder.findById(id);
      if (reminder) {
        // Ownership verification
        if (req.user && reminder.user.toString() !== req.user._id.toString()) {
          return errorResponse(res, 403, 'Forbidden: You do not have permission to delete this reminder');
        }

        await reminder.deleteOne();
        return successResponse(res, 200, 'Reminder deleted successfully');
      }
    }

    return errorResponse(res, 404, 'Reminder not found');
  } catch (error) {
    next(error);
  }
};
