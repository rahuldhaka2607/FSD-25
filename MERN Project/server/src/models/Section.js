import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Section name is required.'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Section code is required.'],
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
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: true,
      index: true,
    },
    capacity: {
      type: Number,
      default: 60,
      min: 1,
      max: 300,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

sectionSchema.index({ department: 1, semester: 1, name: 1 }, { unique: true });

export const Section = mongoose.model('Section', sectionSchema);
