const mongoose = require('mongoose');

// One row per habit per day: the source of truth for streaks, heatmap,
// completion rates and XP. `date` is stored as YYYY-MM-DD (local date).
const completionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  habit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  completed: { type: Boolean, default: true },
  minutes: { type: Number, default: 0 },
  note: { type: String, default: '' },
}, { timestamps: true });

completionSchema.index({ user: 1, habit: 1, date: 1 }, { unique: true });
module.exports = mongoose.model('HabitCompletion', completionSchema);
