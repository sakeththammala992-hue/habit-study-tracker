const express = require('express');
const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');
const { protect } = require('../middleware/auth');
const { checkAchievements } = require('../utils/achievements');
const { localDate } = require('../utils/stats');

const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  const habits = await Habit.find({ user: req.user._id, archived: false }).sort({ createdAt: 1 });
  res.json(habits);
});

router.post('/', async (req, res) => {
  try {
    const habit = await Habit.create({ ...req.body, user: req.user._id });
    res.status(201).json(habit);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', async (req, res) => {
  const habit = await Habit.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
  if (!habit) return res.status(404).json({ message: 'Habit not found' });
  res.json(habit);
});

router.delete('/:id', async (req, res) => {
  const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ message: 'Habit not found' });
  await HabitCompletion.deleteMany({ habit: habit._id });
  res.json({ message: 'Habit deleted' });
});

// Toggle completion for a date (default today). Awards XP on first completion.
router.post('/:id/toggle', async (req, res) => {
  const date = req.body.date || localDate();
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ message: 'Habit not found' });
  const existing = await HabitCompletion.findOne({ user: req.user._id, habit: habit._id, date });
  if (existing) {
    await existing.deleteOne();
    res.json({ completed: false, date });
  } else {
    await HabitCompletion.create({ user: req.user._id, habit: habit._id, date, minutes: req.body.minutes || 0 });
    req.user.addXp(10);
    await req.user.save();
    const unlocked = await checkAchievements(req.user);
    res.json({ completed: true, date, xp: req.user.xp, level: req.user.level, unlocked });
  }
});

router.get('/:id/history', async (req, res) => {
  const logs = await HabitCompletion.find({ user: req.user._id, habit: req.params.id }).sort({ date: -1 }).limit(365);
  res.json(logs);
});

// All completions in a date range (used by the heatmap / calendar).
router.get('/logs/range', async (req, res) => {
  const { from, to } = req.query;
  const q = { user: req.user._id };
  if (from || to) q.date = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  res.json(await HabitCompletion.find(q).sort({ date: 1 }));
});

module.exports = router;
