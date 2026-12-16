import Medicine from '../models/Medicine.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import mongoose from 'mongoose';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getMedicines = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const medicines = await Medicine.find({ user: userId }).sort({ createdAt: -1 });
    return successResponse(res, 200, 'Medicines list retrieved', medicines);
  } catch (error) {
    next(error);
  }
};

export const createMedicine = async (req, res, next) => {
  try {
    const { name, dosage, frequency, timing, duration, purpose, refillStock } = req.body;
    const userId = req.user._id;

    if (!name || !name.trim()) {
      return errorResponse(res, 400, 'Medicine name is required');
    }

    const medicineData = {
      user: userId,
      name: name.trim(),
      dosage: dosage ? dosage.trim() : 'Not specified',
      frequency: frequency ? frequency.trim() : 'Not specified',
      timing: timing ? timing.trim() : 'Not specified',
      duration: duration ? duration.trim() : 'Not specified',
      purpose: purpose ? purpose.trim() : 'Not specified',
      refillStock: refillStock !== undefined ? Number(refillStock) : 30,
      isActive: true,
    };

    const medicine = await Medicine.create(medicineData);
    return successResponse(res, 201, 'Medicine added successfully', medicine);
  } catch (error) {
    next(error);
  }
};

export const updateMedicine = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isValidObjectId(id)) {
      const medicine = await Medicine.findById(id);
      if (medicine) {
        // Ownership verification
        if (req.user && medicine.user.toString() !== req.user._id.toString()) {
          return errorResponse(res, 403, 'Forbidden: You do not have permission to update this medicine');
        }

        for (const key of ['name', 'dosage', 'frequency', 'timing', 'duration', 'purpose', 'refillStock', 'isActive']) {
          if (req.body[key] !== undefined) medicine[key] = req.body[key];
        }
        const updated = await medicine.save();
        return successResponse(res, 200, 'Medicine updated successfully', updated);
      }
    }

    return errorResponse(res, 404, 'Medicine not found');
  } catch (error) {
    next(error);
  }
};

export const deleteMedicine = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isValidObjectId(id)) {
      const medicine = await Medicine.findById(id);
      if (medicine) {
        // Ownership verification
        if (req.user && medicine.user.toString() !== req.user._id.toString()) {
          return errorResponse(res, 403, 'Forbidden: You do not have permission to delete this medicine');
        }

        await medicine.deleteOne();
        return successResponse(res, 200, 'Medicine deleted successfully');
      }
    }

    return errorResponse(res, 404, 'Medicine not found');
  } catch (error) {
    next(error);
  }
};
