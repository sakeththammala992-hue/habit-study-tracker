const express = require('express');
const { StudySubject, StudySession } = require('../models/Study');
const { FocusSession } = require('../models/Misc');
const { protect } = require('../middleware/auth');
const { checkAchievements } = require('../utils/achievements');
const { localDate } = require('../utils/stats');

const router = express.Router();
router.use(protect);

// --- Subjects ---
router.get('/subjects', async (req, res) => res.json(await StudySubject.find({ user: req.user._id })));
router.post('/subjects', async (req, res) => {
  const s = await StudySubject.create({ ...req.body, user: req.user._id });
  res.status(201).json(s);
});
router.put('/subjects/:id', async (req, res) => {
  const s = await StudySubject.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
  if (!s) return res.status(404).json({ message: 'Subject not found' });
  res.json(s);
});
router.delete('/subjects/:id', async (req, res) => {
  await StudySubject.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ message: 'Subject deleted' });
});
router.post('/subjects/:id/topics', async (req, res) => {
  const s = await StudySubject.findOne({ _id: req.params.id, user: req.user._id });
  if (!s) return res.status(404).json({ message: 'Subject not found' });
  s.topics.push({ title: req.body.title });
  await s.save();
  res.json(s);
});
router.put('/subjects/:id/topics/:topicId', async (req, res) => {
  const s = await StudySubject.findOne({ _id: req.params.id, user: req.user._id });
  const t = s?.topics.id(req.params.topicId);
  if (!t) return res.status(404).json({ message: 'Topic not found' });
  t.completed = req.body.completed ?? !t.completed;
  t.completedAt = t.completed ? new Date() : undefined;
  await s.save();
  res.json(s);
});

// --- Study sessions (live timer: start, then stop) ---
router.get('/sessions', async (req, res) => {
  const q = { user: req.user._id };
  if (req.query.from || req.query.to) q.date = { ...(req.query.from ? { $gte: req.query.from } : {}), ...(req.query.to ? { $lte: req.query.to } : {}) };
  res.json(await StudySession.find(q).sort({ startedAt: -1 }).limit(500).populate('subject', 'name color'));
});
router.post('/sessions/start', async (req, res) => {
  const session = await StudySession.create({
    user: req.user._id, subject: req.body.subject, topic: req.body.topic || '',
    startedAt: new Date(), date: localDate(), source: req.body.source || 'timer',
  });
  res.status(201).json(session);
});
router.post('/sessions/:id/stop', async (req, res) => {
  const s = await StudySession.findOne({ _id: req.params.id, user: req.user._id });
  if (!s) return res.status(404).json({ message: 'Session not found' });
  s.endedAt = new Date();
  s.durationMinutes = Math.max(1, Math.round((s.endedAt - s.startedAt) / 60000));
  await s.save();
  req.user.addXp(5);
  await req.user.save();
  await checkAchievements(req.user);
  res.json(s);
});
// Manual entry, e.g. "Add two hours of coding" (voice or form).
router.post('/sessions/manual', async (req, res) => {
  const { subject, topic, durationMinutes, date } = req.body;
  const s = await StudySession.create({
    user: req.user._id, subject, topic: topic || '',
    startedAt: new Date(), endedAt: new Date(),
    durationMinutes: Number(durationMinutes), date: date || localDate(), source: req.body.source || 'manual',
  });
  req.user.addXp(5);
  await req.user.save();
  res.status(201).json(s);
});

// --- Focus (Pomodoro) sessions ---
router.get('/focus', async (req, res) => res.json(await FocusSession.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(200)));
router.post('/focus', async (req, res) => {
  const f = await FocusSession.create({ ...req.body, user: req.user._id, date: localDate() });
  req.user.addXp(15);
  await req.user.save();
  const unlocked = await checkAchievements(req.user);
  res.status(201).json({ ...f.toObject(), unlocked });
});

module.exports = router;
