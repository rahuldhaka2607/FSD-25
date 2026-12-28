import mongoose from 'mongoose';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const timetableSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: String,
      enum: DAYS,
      required: true,
      index: true,
    },
    periodNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    startTime: {
      type: String,
      required: true,
      match: [/^\d{2}:\d{2}$/, 'startTime must use HH:mm format.'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^\d{2}:\d{2}$/, 'endTime must use HH:mm format.'],
    },
    isBreak: {
      type: Boolean,
      default: false,
    },
    breakLabel: {
      type: String,
      trim: true,
      default: '',
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      default: null,
    },
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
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
    room: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

timetableSchema.index({ section: 1, dayOfWeek: 1, startTime: 1 });
timetableSchema.index({ faculty: 1, dayOfWeek: 1, startTime: 1 });

export const Timetable = mongoose.model('Timetable', timetableSchema);
