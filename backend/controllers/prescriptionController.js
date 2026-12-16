import Prescription from '../models/Prescription.js';
import ChatHistory from '../models/ChatHistory.js';
import { prescriptionType } from '../middleware/uploadMiddleware.js';
import Medicine from '../models/Medicine.js';
import { extractTextFromImage } from '../services/ocrService.js';
import { simplifyMedicalText } from '../services/aiService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import mongoose from 'mongoose';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Normalize and sanitize medicine objects before saving to MongoDB
 */
const normalizeMedicine = (med, userId, prescriptionId) => {
  return {
    user: userId,
    prescription: prescriptionId,
    // A prescription does not establish how much stock the user has.
    refillStock: null,
    name: med && med.name && String(med.name).trim() ? String(med.name).trim() : 'Not specified',
    dosage: med && med.dosage && String(med.dosage).trim() ? String(med.dosage).trim() : 'Not specified',
    frequency:
      med && (med.frequency || med.instructions) && String(med.frequency || med.instructions).trim()
        ? String(med.frequency || med.instructions).trim()
        : 'Not specified',
    timing: med && med.timing && String(med.timing).trim() ? String(med.timing).trim() : 'Not specified',
    duration: med && med.duration && String(med.duration).trim() ? String(med.duration).trim() : 'Not specified',
    purpose: med && med.purpose && String(med.purpose).trim() ? String(med.purpose).trim() : 'Not specified',
  };
};

// @desc    Upload & process prescription file
// @route   POST /api/prescriptions/upload
// @access  Private
export const uploadPrescription = async (req, res, next) => {
  try {
    if (!req.file) {
      return errorResponse(res, 400, 'Please upload a prescription image or PDF file');
    }

    const { title, doctorName, hospitalName } = req.body;
    const { buffer, originalname, mimetype } = req.file;
    const fileType = prescriptionType(originalname, buffer);
    if (!fileType || fileType !== mimetype) {
      return errorResponse(res, 400, 'Choose a valid JPG, PNG, WebP or PDF file.');
    }

    const extractedText = await extractTextFromImage(buffer, fileType);
    const analysis = await simplifyMedicalText(extractedText);
    const aiResult = analysis || { medicines: [], precautions: [], simpleSummary: '' };
    const message = analysis ? 'Prescription analyzed and saved' : 'Prescription saved without AI analysis';

    const userId = req.user._id;

    const defaultTitle = aiResult.doctorName && aiResult.doctorName !== 'Not specified'
      ? `Prescription from ${aiResult.doctorName}`
      : 'Medical Prescription';
    const prescriptionData = {
      user: userId,
      title: title?.trim() || defaultTitle,
      doctorName: doctorName && doctorName.trim() ? doctorName.trim() : (aiResult.doctorName || 'Not specified'),
      hospitalName: hospitalName && hospitalName.trim() ? hospitalName.trim() : (aiResult.hospitalName || 'Not specified'),
      fileType,
      fileData: buffer,
      extractedText,
      aiSummary: aiResult,
      status: analysis ? 'processed' : 'failed',
      aiProcessedAt: analysis ? new Date() : null,
    };

    const prescription = await Prescription.create(prescriptionData);
    if (aiResult.medicines?.length) {
      const docs = aiResult.medicines.map((med) => normalizeMedicine(med, userId, prescription._id));
      try {
        await Medicine.insertMany(docs);
      } catch {
        console.warn('[CareTrail] Could not save linked medicines');
      }
    }
    return successResponse(res, 201, message, prescription);
  } catch (error) {
    next(error);
  }
};

export const getPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ user: req.user._id }).sort({ createdAt: -1 });
    return successResponse(res, 200, 'Prescriptions list retrieved', prescriptions);
  } catch (error) {
    next(error);
  }
};

export const getPrescriptionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const prescription = isValidObjectId(id) && await Prescription.findOne({ _id: id, user: req.user._id });
    if (!prescription) return errorResponse(res, 404, 'Prescription not found');
    return successResponse(res, 200, 'Prescription details retrieved', prescription);
  } catch (error) {
    next(error);
  }
};

export const getPrescriptionFile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const prescription = isValidObjectId(id) && await Prescription
      .findOne({ _id: id, user: req.user._id })
      .select('fileType +fileData');
    if (!prescription?.fileData || !prescription.fileType) {
      return errorResponse(res, 404, 'Original file unavailable');
    }
    res.set('X-Content-Type-Options', 'nosniff');
    res.type(prescription.fileType).send(prescription.fileData);
  } catch (error) {
    next(error);
  }
};

export const deletePrescription = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user._id;
    const deleted = isValidObjectId(id) && await Prescription.findOneAndDelete({ _id: id, user });
    if (!deleted) return errorResponse(res, 404, 'Prescription not found');
    await Medicine.deleteMany({ prescription: id, user });
    await ChatHistory.deleteMany({ prescription: id, user });
    return successResponse(res, 200, 'Prescription deleted successfully');
  } catch (error) {
    next(error);
  }
};
