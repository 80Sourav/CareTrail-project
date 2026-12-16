import mongoose from 'mongoose';

const prescriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Prescription title is required'],
      trim: true,
    },
    doctorName: {
      type: String,
      default: '',
    },
    hospitalName: {
      type: String,
      default: '',
    },
    datePrescribed: {
      type: Date,
      default: Date.now,
    },
    // Keep the original and its record in a single atomic write.
    fileData: { type: Buffer, required: true, select: false },
    fileType: {
      type: String,
      enum: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
      required: true,
    },
    filePath: { type: String, select: false }, // Pre-migration records only
    extractedText: {
      type: String,
      default: '',
    },
    aiSummary: {
      type: Object,
      default: {},
    },
    status: {
      type: String,
      enum: ['pending', 'processed', 'failed'],
      default: 'processed',
    },
    aiProcessedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      // select: false applies to queries, but create() returns all fields.
      transform(doc, ret) {
        delete ret.fileData;
        delete ret.filePath;
      },
    },
  }
);

const Prescription = mongoose.model('Prescription', prescriptionSchema);
export default Prescription;
