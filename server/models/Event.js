const mongoose = require('mongoose');

const ticketTierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  sold: {
    type: Number,
    default: 0,
    min: 0,
  },
  perks: [
    {
      type: String,
      trim: true,
    },
  ],
});

const scheduleItemSchema = new mongoose.Schema(
  {
    time: { type: String, required: true },
    title: { type: String, required: true },
    speaker: { type: String, default: '' },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 220,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
    },
    category: {
      type: String,
      required: true,
      enum: ['Tech & AI', 'Music & Arts', 'Business', 'Workshops', 'Sports', 'Cultural', 'Gaming'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
    },
    startTime: {
      type: String,
      default: '10:00 AM',
    },
    endTime: {
      type: String,
      default: '06:00 PM',
    },
    bannerImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80',
    },
    highlights: [{ type: String, trim: true }],
    schedule: [scheduleItemSchema],
    ticketTiers: {
      type: [ticketTierSchema],
      validate: {
        validator: (tiers) => Array.isArray(tiers) && tiers.length > 0,
        message: 'At least one ticket tier is required',
      },
    },
    totalCapacity: {
      type: Number,
      default: 0,
    },
    totalSold: {
      type: Number,
      default: 0,
    },
    minPrice: {
      type: Number,
      default: 0,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    tags: [{ type: String, trim: true }],
    averageRating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

eventSchema.pre('save', function (next) {
  if (!this.slug || this.isModified('title')) {
    const base = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const suffix = this._id ? this._id.toString().slice(-5) : Math.random().toString(36).slice(2, 7);
    this.slug = `${base}-${suffix}`;
  }

  if (Array.isArray(this.ticketTiers) && this.ticketTiers.length > 0) {
    this.totalCapacity = this.ticketTiers.reduce((acc, t) => acc + (Number(t.quantity) || 0), 0);
    this.totalSold = this.ticketTiers.reduce((acc, t) => acc + (Number(t.sold) || 0), 0);
    this.minPrice = Math.min(...this.ticketTiers.map((t) => Number(t.price) || 0));
  }

  if (!this.endDate) {
    this.endDate = this.startDate;
  }

  next();
});

eventSchema.index({ title: 'text', description: 'text', city: 'text', venue: 'text', tags: 'text' });

module.exports = mongoose.model('Event', eventSchema);
