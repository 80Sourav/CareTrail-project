import Appointment from '../models/Appointment.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import mongoose from 'mongoose';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getAppointments = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const appointments = await Appointment.find({ user: userId }).sort({ appointmentDate: 1 });
    return successResponse(res, 200, 'Appointments list retrieved', appointments);
  } catch (error) {
    next(error);
  }
};

export const createAppointment = async (req, res, next) => {
  try {
    const { doctorName, specialization, hospitalLocation, appointmentDate, notes } = req.body;
    const userId = req.user._id;

    if (!doctorName || !appointmentDate) {
      return errorResponse(res, 400, 'Doctor name and appointment date are required');
    }

    const apptData = {
      user: userId,
      doctorName,
      specialization: specialization || 'General Physician',
      hospitalLocation: hospitalLocation || '',
      appointmentDate,
      notes: notes || '',
      status: 'scheduled',
    };

    const appt = await Appointment.create(apptData);
    return successResponse(res, 201, 'Appointment scheduled successfully', appt);
  } catch (error) {
    next(error);
  }
};

export const updateAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isValidObjectId(id)) {
      const appt = await Appointment.findById(id);
      if (appt) {
        // Ownership verification
        if (req.user && appt.user.toString() !== req.user._id.toString()) {
          return errorResponse(res, 403, 'Forbidden: You do not have permission to update this appointment');
        }

        for (const key of ['doctorName', 'specialization', 'hospitalLocation', 'appointmentDate', 'notes', 'status']) {
          if (req.body[key] !== undefined) appt[key] = req.body[key];
        }
        const updated = await appt.save();
        return successResponse(res, 200, 'Appointment updated successfully', updated);
      }
    }

    return errorResponse(res, 404, 'Appointment not found');
  } catch (error) {
    next(error);
  }
};

export const deleteAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isValidObjectId(id)) {
      const appt = await Appointment.findById(id);
      if (appt) {
        // Ownership verification
        if (req.user && appt.user.toString() !== req.user._id.toString()) {
          return errorResponse(res, 403, 'Forbidden: You do not have permission to delete this appointment');
        }

        await appt.deleteOne();
        return successResponse(res, 200, 'Appointment deleted successfully');
      }
    }

    return errorResponse(res, 404, 'Appointment not found');
  } catch (error) {
    next(error);
  }
};
