import mongoose from 'mongoose';

const attendanceSessionSchema = new mongoose.Schema(
  {
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
    },
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Section',
      required: true,
      index: true,
    },
    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: true,
    },
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    dateKey: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'dateKey must use YYYY-MM-DD format.'],
      index: true,
    },
    period: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },
    topic: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    presentCount: { type: Number, default: 0 },
    absentCount: { type: Number, default: 0 },
    leaveCount: { type: Number, default: 0 },
    totalCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

attendanceSessionSchema.index(
  { subject: 1, section: 1, dateKey: 1, period: 1 },
  { unique: true }
);

export const AttendanceSession = mongoose.model('AttendanceSession', attendanceSessionSchema);
