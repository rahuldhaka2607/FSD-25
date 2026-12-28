import mongoose from 'mongoose';

const fileMetaSchema = new mongoose.Schema(
  {
    storage: { type: String, enum: ['gridfs', 'cloudinary'], default: 'gridfs' },
    filename: { type: String, default: '' },
    url: { type: String, default: '' },
    fileId: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    size: { type: Number, default: 0 },
  },
  { _id: false }
);

const attemptHistorySchema = new mongoose.Schema(
  {
    attemptNumber: Number,
    filename: String,
    url: String,
    submittedAt: Date,
    isLate: Boolean,
    notes: String,
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    file: {
      type: fileMetaSchema,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    attemptNumber: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['Submitted', 'Submitted late', 'Graded'],
      default: 'Submitted',
      index: true,
    },
    marksAwarded: {
      type: Number,
      min: 0,
      default: null,
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    gradedAt: {
      type: Date,
      default: null,
    },
    history: {
      type: [attemptHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

export const Submission = mongoose.model('Submission', submissionSchema);
