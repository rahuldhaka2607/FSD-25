import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required.'],
      trim: true,
      maxlength: 180,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    category: {
      type: String,
      enum: [
        'Notes',
        'Practical Manual',
        'Previous Year Paper',
        'Presentation',
        'Reference Link',
      ],
      required: true,
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
    },
    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: true,
      index: true,
    },
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Section',
      default: null,
      index: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    storage: {
      type: String,
      enum: ['gridfs', 'cloudinary', 'external'],
      default: 'gridfs',
    },
    filename: { type: String, default: '' },
    fileType: { type: String, default: 'PDF' },
    mimeType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    fileUrl: { type: String, default: '' },
    fileId: { type: String, default: '' },
    externalUrl: { type: String, trim: true, default: '' },
    downloadCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

resourceSchema.index({ semester: 1, subject: 1, category: 1 });
resourceSchema.index({ createdAt: -1 });

export const Resource = mongoose.model('Resource', resourceSchema);
