import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required.'],
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      required: [true, 'Event description is required.'],
      trim: true,
      maxlength: 2500,
    },
    category: {
      type: String,
      enum: [
        'Hackathon',
        'Coding Competition',
        'Photography',
        'Chess Tournament',
        'Technical Workshop',
        'Cultural Activity',
        'Seminar',
      ],
      required: true,
      index: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required.'],
      trim: true,
      maxlength: 140,
    },
    startDate: {
      type: Date,
      required: true,
      index: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    registrationDeadline: {
      type: Date,
      required: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      max: 2000,
      default: 100,
    },
    organizer: {
      type: String,
      trim: true,
      default: 'CampusPlus Student Activities',
    },
    bannerTone: {
      type: String,
      enum: ['sage', 'blue', 'lavender', 'peach', 'amber'],
      default: 'sage',
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Completed', 'Cancelled'],
      default: 'Upcoming',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

export const Event = mongoose.model('Event', eventSchema);
