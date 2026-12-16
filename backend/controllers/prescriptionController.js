import Prescription from '../models/Prescription.js';
import Medicine from '../models/Medicine.js';
import { extractTextFromImage } from '../services/ocrService.js';
import { simplifyMedicalText } from '../services/aiService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import mongoose from 'mongoose';

import { readFile, unlink } from 'node:fs/promises';
import ChatHistory from '../models/ChatHistory.js';
import { fileType } from '../middleware/uploadMiddleware.js';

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
    const original = req.file.buffer;
    const contentType = fileType(original);
    if (!contentType || contentType !== req.file.mimetype) {
      return errorResponse(res, 400, 'Choose a valid image or PDF');
    }
    const extractedText = contentType === 'application/pdf' ? '' : await extractTextFromImage(original);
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
      original,
      contentType,
      extractedText,
      aiSummary: aiResult,
      status: analysis ? 'processed' : 'failed',
      aiProcessedAt: analysis ? new Date() : null,
    };

    const newPrescription = await Prescription.create(prescriptionData);

    // Safe Medicine insertion (Insert medicines into MongoDB, handle errors gracefully)
    if (aiResult.medicines && Array.isArray(aiResult.medicines) && aiResult.medicines.length > 0) {
      const medicineDocs = aiResult.medicines.map((med) => normalizeMedicine(med, userId, newPrescription._id));
      try {
        await Medicine.insertMany(medicineDocs);
        console.log(`[Prescription Pipeline] Successfully saved ${medicineDocs.length} medicines to MongoDB`);
      } catch (medErr) {
        console.error('[Prescription Pipeline Warning] Failed to insert medicines into MongoDB:', medErr.name);
      }
    }

    const data = newPrescription.toObject();
    delete data.original;
    return successResponse(res, 201, message, data);
  } catch (error) {
    next(error);
  }
};

export async function getPrescriptions(req, res) {
  const records = await Prescription.find({ user: req.user._id }).sort({ createdAt: -1 });
  return successResponse(res, 200, 'Prescriptions list retrieved', records);
}

function owned(req, fields = '') {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return null;
  return Prescription.findOne({ _id: req.params.id, user: req.user._id }).select(fields);
}

export async function getPrescriptionById(req, res) {
  const record = await owned(req);
  if (!record) return errorResponse(res, 404, 'Prescription not found');
  return successResponse(res, 200, 'Prescription details retrieved', record);
}

// Only the original Multer filename format is eligible for local access.
function legacyFile(path) {
  if (!/^uploads\/prescription-\d+\.(?:png|jpe?g|webp|pdf)$/i.test(path)) return null;
  return new URL('../../' + path, import.meta.url);
}

export async function getOriginal(req, res) {
  const record = await owned(req, '+original +filePath');
  if (!record) return errorResponse(res, 404, 'Prescription not found');
  let bytes = record.original;
  const legacy = legacyFile(record.filePath);
  if (!bytes && legacy) {
    try {
      bytes = await readFile(legacy);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  const type = bytes && fileType(bytes);
  if (!type) return errorResponse(res, 404, 'Original unavailable');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Content-Security-Policy', "default-src 'none'; sandbox");
  return res.type(type).send(bytes);
}

export async function deletePrescription(req, res) {
  const record = await owned(req, '+filePath');
  if (!record) return errorResponse(res, 404, 'Prescription not found');
  const legacy = legacyFile(record.filePath);
  if (legacy) {
    try {
      await unlink(legacy);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  // Keep the parent until dependent cleanup succeeds so deletion can be retried.
  const filter = { user: req.user._id, prescription: record._id };
  await ChatHistory.deleteMany(filter);
  await Medicine.deleteMany(filter);
  await record.deleteOne();
  return successResponse(res, 200, 'Prescription deleted successfully');
}
