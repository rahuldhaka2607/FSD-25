import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required.'],
      trim: true,
      maxlength: 180,
    },
    body: {
      type: String,
      required: [true, 'Announcement message is required.'],
      trim: true,
      maxlength: 3000,
    },
    scope: {
      type: String,
      enum: ['College', 'Department', 'Section'],
      default: 'College',
      index: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true,
    },
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Section',
      default: null,
      index: true,
    },
    isImportant: {
      type: Boolean,
      default: false,
    },
    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    readBy: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'User',
      default: [],
    },
  },
  { timestamps: true }
);

announcementSchema.index({ isPinned: -1, publishedAt: -1 });

export const Announcement = mongoose.model('Announcement', announcementSchema);
