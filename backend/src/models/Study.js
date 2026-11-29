const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  color: { type: String, default: '#3b82f6' },
  dailyTargetMinutes: { type: Number, default: 60 },
  topics: [{
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    completedAt: Date,
  }],
}, { timestamps: true });

const studySessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySubject', required: true },
  topic: { type: String, default: '' },
  startedAt: { type: Date, required: true },
  endedAt: Date,
  durationMinutes: { type: Number, default: 0 },
  date: { type: String, required: true }, // YYYY-MM-DD, local date of start
  notes: { type: String, default: '' },
  // Manual entries (e.g. "Add two hours of coding") carry a source flag.
  source: { type: String, enum: ['timer', 'manual', 'voice'], default: 'timer' },
}, { timestamps: true });

studySessionSchema.index({ user: 1, date: 1 });

module.exports = {
  StudySubject: mongoose.model('StudySubject', subjectSchema),
  StudySession: mongoose.model('StudySession', studySessionSchema),
};
