import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Course name is required.'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Course code is required.'],
      trim: true,
      uppercase: true,
      unique: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
      index: true,
    },
    durationSemesters: {
      type: Number,
      default: 8,
      min: 1,
      max: 12,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Course = mongoose.model('Course', courseSchema);
