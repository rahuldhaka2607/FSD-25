import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required.'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Subject code is required.'],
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
    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: true,
      index: true,
    },
    credits: {
      type: Number,
      default: 4,
      min: 1,
      max: 8,
    },
    type: {
      type: String,
      enum: ['Theory', 'Lab', 'Elective'],
      default: 'Theory',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

subjectSchema.index({ department: 1, semester: 1 });

export const Subject = mongoose.model('Subject', subjectSchema);
