import MedicalHistory from '../models/MedicalHistory.js';
import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// @desc    Get user medical history
// @route   GET /api/medical-history
// @access  Private
export const getMedicalHistory = async (req, res, next) => {
  try {
    const userId = req.user._id;

    let history = await MedicalHistory.findOne({ user: userId });
    if (!history) {
      // Create initial empty medical history document if missing
      history = await MedicalHistory.create({
        user: userId,
        conditions: [],
        allergies: req.user.allergies || [],
        pastSurgeries: [],
        vaccinations: [],
        bloodGroup: req.user.bloodGroup || 'Not specified',
        emergencyContact: req.user.emergencyContact || '',
        notes: '',
      });
    }
    return successResponse(res, 200, 'Medical history retrieved', history);
  } catch (error) {
    next(error);
  }
};

// @desc    Update user medical history
// @route   PUT /api/medical-history
// @access  Private
export const updateMedicalHistory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { conditions, allergies, pastSurgeries, vaccinations, bloodGroup, emergencyContact, notes } = req.body;

    let history = await MedicalHistory.findOne({ user: userId });

    if (!history) {
      history = new MedicalHistory({ user: userId });
    }

    if (conditions !== undefined) history.conditions = Array.isArray(conditions) ? conditions : [];
    if (allergies !== undefined) history.allergies = Array.isArray(allergies) ? allergies : [];
    if (pastSurgeries !== undefined) history.pastSurgeries = Array.isArray(pastSurgeries) ? pastSurgeries : [];
    if (vaccinations !== undefined) history.vaccinations = Array.isArray(vaccinations) ? vaccinations : [];
    if (bloodGroup !== undefined) history.bloodGroup = bloodGroup;
    if (emergencyContact !== undefined) history.emergencyContact = emergencyContact;
    if (notes !== undefined) history.notes = notes;

    const updated = await history.save();

    // Sync bloodGroup and emergencyContact back to User model as well
    await User.findByIdAndUpdate(userId, {
      bloodGroup: history.bloodGroup,
      emergencyContact: history.emergencyContact,
      allergies: history.allergies,
    });

    return successResponse(res, 200, 'Medical history updated successfully', updated);
  } catch (error) {
    next(error);
  }
};
