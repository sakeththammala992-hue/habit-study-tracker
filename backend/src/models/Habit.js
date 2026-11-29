const mongoose = require('mongoose');

const CATEGORIES = [
  'Health and Fitness', 'Education and Study', 'Personal Development',
  'Productivity', 'Reading', 'Technology and Coding', 'Sleep and Wellness',
  'Career Development', 'Other',
];

const habitSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, enum: CATEGORIES, default: 'Other' },
  icon: { type: String, default: 'target' },
  color: { type: String, default: '#22c55e' },
  schedule: {
    type: { type: String, enum: ['daily', 'weekly', 'custom'], default: 'daily' },
    daysOfWeek: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] }, // 0 = Sunday
    customIntervalDays: { type: Number, default: 1 },
  },
  startDate: { type: Date, default: Date.now },
  reminderTime: { type: String, default: '' }, // "HH:MM"
  reminderEnabled: { type: Boolean, default: false },
  targetMinutes: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  archived: { type: Boolean, default: false },
}, { timestamps: true });

habitSchema.index({ user: 1, name: 1 });
module.exports = mongoose.model('Habit', habitSchema);
module.exports.CATEGORIES = CATEGORIES;
