const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'Personal Development' },
  targetDate: Date,
  imageUrl: { type: String, default: '' }, // vision-board image (uploaded or URL)
  notes: { type: String, default: '' },
  milestones: [{
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    completedAt: Date,
  }],
  status: { type: String, enum: ['active', 'achieved', 'archived'], default: 'active' },
  progress: { type: Number, default: 0, min: 0, max: 100 },
}, { timestamps: true });

const focusSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  habit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit' },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySubject' },
  focusMinutes: { type: Number, required: true },
  breakMinutes: { type: Number, default: 5 },
  cyclesCompleted: { type: Number, default: 1 },
  date: { type: String, required: true }, // YYYY-MM-DD
  completed: { type: Boolean, default: true },
}, { timestamps: true });

const achievementSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  key: { type: String, required: true }, // e.g. 'first-step', '7-day-warrior'
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'award' },
  xpAwarded: { type: Number, default: 0 },
  unlockedAt: { type: Date, default: Date.now },
});
achievementSchema.index({ user: 1, key: 1 }, { unique: true });

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, default: 'info' }, // reminder | achievement | report | system
  title: { type: String, required: true },
  message: { type: String, default: '' },
  read: { type: Boolean, default: false },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

const reportSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  weekStart: { type: String, required: true }, // YYYY-MM-DD (Monday)
  weekEnd: { type: String, required: true },
  stats: { type: mongoose.Schema.Types.Mixed, default: {} },
  recommendations: { type: [String], default: [] },
  aiSummary: { type: String, default: '' },
  generatedBy: { type: String, enum: ['ai', 'local'], default: 'local' },
}, { timestamps: true });

const friendSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  friend: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'blocked'], default: 'pending' },
  shareHabits: { type: Boolean, default: true },
  shareStudy: { type: Boolean, default: true },
  shareXp: { type: Boolean, default: true },
}, { timestamps: true });
friendSchema.index({ user: 1, friend: 1 }, { unique: true });

const challengeSchema = new mongoose.Schema({
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  title: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['habit', 'study', 'focus'], default: 'habit' },
  targetHabit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit' },
  durationDays: { type: Number, enum: [7, 30], default: 7 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  isPrivate: { type: Boolean, default: true },
  scores: { type: Map, of: Number, default: {} }, // userId -> points
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
}, { timestamps: true });

const preferencesSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  theme: { type: String, enum: ['dark', 'light', 'purple', 'blue', 'green', 'pink'], default: 'dark' },
  accentColor: { type: String, default: '#22c55e' },
  dailyStudyTargetMinutes: { type: Number, default: 120 },
  dailyFocusTargetMinutes: { type: Number, default: 50 },
  focusDurationMinutes: { type: Number, default: 25 },
  shortBreakMinutes: { type: Number, default: 5 },
  longBreakMinutes: { type: Number, default: 15 },
  notificationsEnabled: { type: Boolean, default: true },
  emailNotifications: { type: Boolean, default: false },
  whatsappReminders: { type: Boolean, default: false },
  weeklyReportEnabled: { type: Boolean, default: true },
  privacy: {
    showOnLeaderboards: { type: Boolean, default: false },
    shareHabitsWithFriends: { type: Boolean, default: true },
    shareStudyWithFriends: { type: Boolean, default: true },
  },
  // Dashboard layout: ordered list of visible widget ids + layout name.
  dashboardWidgets: { type: [String], default: ['today-habits', 'productivity-overview', 'weekly-performance', 'monthly-progress', 'heatmap', 'study-stats', 'ai-recommendations', 'upcoming-goals', 'recent-activity'] },
  dashboardLayout: { type: String, enum: ['comfortable', 'compact', 'grid'], default: 'comfortable' },
}, { timestamps: true });

module.exports = {
  Goal: mongoose.model('Goal', goalSchema),
  FocusSession: mongoose.model('FocusSession', focusSessionSchema),
  Achievement: mongoose.model('Achievement', achievementSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  ProductivityReport: mongoose.model('ProductivityReport', reportSchema),
  Friend: mongoose.model('Friend', friendSchema),
  Challenge: mongoose.model('Challenge', challengeSchema),
  UserPreferences: mongoose.model('UserPreferences', preferencesSchema),
};
