import mongoose from 'mongoose';

const semesterSchema = new mongoose.Schema(
  {
    number: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    academicYear: {
      type: String,
      required: true,
      trim: true,
      default: '2026-27',
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

semesterSchema.index({ number: 1, academicYear: 1 }, { unique: true });

export const Semester = mongoose.model('Semester', semesterSchema);
