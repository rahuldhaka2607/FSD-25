import mongoose from 'mongoose';

const fileAttachmentSchema = new mongoose.Schema(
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

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Assignment title is required.'],
      trim: true,
      maxlength: 160,
    },
    instructions: {
      type: String,
      required: [true, 'Assignment instructions are required.'],
      trim: true,
      maxlength: 4000,
    },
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
    maxMarks: {
      type: Number,
      required: true,
      min: 1,
      max: 200,
      default: 20,
    },
    dueDate: {
      type: Date,
      required: [true, 'Submission deadline is required.'],
      index: true,
    },
    allowResubmission: {
      type: Boolean,
      default: true,
    },
    attachment: {
      type: fileAttachmentSchema,
      default: null,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

assignmentSchema.index({ section: 1, dueDate: 1 });
assignmentSchema.index({ faculty: 1, createdAt: -1 });

export const Assignment = mongoose.model('Assignment', assignmentSchema);
