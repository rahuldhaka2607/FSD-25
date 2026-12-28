import mongoose from 'mongoose';

const systemSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    campusName: {
      type: String,
      default: 'ABES Engineering College — CampusPlus',
      trim: true,
    },
    attendanceTargetPercent: {
      type: Number,
      default: 75,
      min: 50,
      max: 95,
    },
    campusTimezone: {
      type: String,
      default: 'Asia/Kolkata',
    },
    currentAcademicYear: {
      type: String,
      default: '2026-27',
    },
    currentSemesterLabel: {
      type: String,
      default: 'Odd Semester (Sem V)',
    },
    allowStudentRegistration: {
      type: Boolean,
      default: true,
    },
    requireFacultyApproval: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);
