const express = require('express');
const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');
const { StudySession, StudySubject } = require('../models/Study');
const { Goal, Achievement, Notification, ProductivityReport, UserPreferences } = require('../models/Misc');
const { protect } = require('../middleware/auth');
const { getStreaks, getDailyStats, getWeeklySeries, getHeatmap, localDate, addDays, range } = require('../utils/stats');
const { callProvider, localCoachAdvice, localPredictions } = require('../utils/ai');
const { gardenState } = require('../utils/garden');

const router = express.Router();
router.use(protect);

async function buildSummary(userId) {
  const today = localDate();
  const daily = await getDailyStats(userId, today);
  const streaks = await getStreaks(userId);
  const week = await getWeeklySeries(userId);
  const monthStart = today.slice(0, 8) + '01';
  const monthLogs = await HabitCompletion.countDocuments({ user: userId, date: { $gte: monthStart, $lte: today }, completed: true });
  const monthDue = week.length; // weekly series used for monthly progress approximation below
  const studyAgg = await StudySession.aggregate([{ $match: { user: userId } }, { $group: { _id: null, minutes: { $sum: '$durationMinutes' } } }]);
  const totalStudyMinutes = studyAgg[0]?.minutes || 0;
  const weeklyAvgPercent = Math.round(week.reduce((a, d) => a + d.dailyPercent, 0) / 7);
  const bestDay = [...week].sort((a, b) => b.dailyPercent - a.dailyPercent)[0];
  const habits = await Habit.find({ user: userId, isActive: true }).lean();
  const missed = [];
  for (const h of habits) {
    const c = await HabitCompletion.countDocuments({ user: userId, habit: h._id, date: { $gte: addDays(today, -28), $lte: today }, completed: true });
    missed.push({ name: h.name, completed: c, missed: 28 - c });
  }
  missed.sort((a, b) => b.missed - a.missed);
  return { today, daily, streaks, week, totalStudyMinutes, weeklyAvgPercent, bestDay, missedHabits: missed, monthCompletions: monthLogs, habits };
}

router.get('/dashboard', async (req, res) => {
  const s = await buildSummary(req.user._id);
  const goals = await Goal.find({ user: req.user._id, status: 'active' }).sort({ targetDate: 1 }).limit(5);
  const recent = await HabitCompletion.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(10).populate('habit', 'name color');
  const heat = await getHeatmap(req.user._id, new Date().getFullYear());
  const prefs = await UserPreferences.findOne({ user: req.user._id });
  res.json({
    ...s.daily, streaks: s.streaks, totalStudyHours: +(s.totalStudyMinutes / 60).toFixed(1),
    weeklyScore: s.weeklyAvgPercent, monthlyCompletions: s.monthCompletions,
    weeklySeries: s.week, upcomingGoals: goals, recentActivity: recent,
    heatmap: heat, preferences: prefs,
  });
});

router.get('/analytics', async (req, res) => {
  const { period = 'weekly' } = req.query;
  const today = localDate();
  const days = period === 'daily' ? 1 : period === 'monthly' ? 30 : period === 'yearly' ? 365 : 7;
  const start = addDays(today, -(days - 1));
  const dates = range(start, today);
  const series = [];
  for (const d of dates) series.push(await getDailyStats(req.user._id, d));
  const habits = await Habit.find({ user: req.user._id }).lean();
  const habitRates = [];
  for (const h of habits) {
    const done = await HabitCompletion.countDocuments({ user: req.user._id, habit: h._id, date: { $gte: start, $lte: today }, completed: true });
    habitRates.push({ name: h.name, color: h.color, completed: done, rate: Math.round((done / dates.length) * 100) });
  }
  const s = await buildSummary(req.user._id);
  const total = series.reduce((a, d) => a + d.dailyPercent, 0);
  res.json({
    period, series,
    consistencyScore: series.length ? Math.round(total / series.length) : 0,
    habitRates, streaks: s.streaks,
    bestDay: s.bestDay, missedHabits: s.missedHabits,
    totalStudyMinutes: s.totalStudyMinutes,
  });
});

router.get('/heatmap', async (req, res) => {
  const year = Number(req.query.year) || new Date().getFullYear();
  res.json(await getHeatmap(req.user._id, year));
});

router.get('/timeline', async (req, res) => {
  const { from, to, category } = req.query;
  const items = [];
  const q = { user: req.user._id };
  if (from || to) q.date = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  const logs = await HabitCompletion.find(q).sort({ date: -1 }).limit(200).populate('habit', 'name category color');
  logs.forEach(l => { if (!category || l.habit?.category === category) items.push({ type: 'habit', date: l.date, title: l.habit?.name, category: l.habit?.category, color: l.habit?.color }); });
  const sessions = await StudySession.find({ user: req.user._id }).sort({ startedAt: -1 }).limit(200).populate('subject', 'name color');
  sessions.forEach(s => { if (!category || category === 'Education and Study') items.push({ type: 'study', date: s.date, title: `${s.subject?.name || 'Study'} — ${s.durationMinutes} min`, category: 'Education and Study' }); });
  items.sort((a, b) => b.date.localeCompare(a.date));
  res.json(items);
});

// --- AI Coach ---
router.post('/coach/chat', async (req, res) => {
  const s = await buildSummary(req.user._id);
  const context = `User data: ${s.daily.completedToday}/${s.daily.dueToday} habits done today (${s.daily.dailyPercent}%), streak ${s.streaks.current} days (longest ${s.streaks.longest}), total study ${(s.totalStudyMinutes / 60).toFixed(1)}h, weekly avg ${s.weeklyAvgPercent}%, most-missed habit: ${s.missedHabits[0]?.name || 'none'}. Question: ${req.body.message}`;
  let answer = null, source = 'local';
  try { answer = await callProvider(context); if (answer) source = 'ai'; } catch { answer = null; }
  if (!answer) {
    const tips = localCoachAdvice(s);
    answer = `Based on your actual data — ${s.daily.completedToday} of ${s.daily.dueToday} habits done today, ${s.streaks.current}-day streak, ${(s.totalStudyMinutes / 60).toFixed(1)} hours studied in total — ${tips.join(' ')}`;
  }
  res.json({ answer, source });
});

router.get('/coach/recommendations', async (req, res) => {
  const s = await buildSummary(req.user._id);
  let recommendations = localCoachAdvice(s);
  let source = 'local';
  try {
    const ai = await callProvider(`Give 3 short habit recommendations from this summary: ${JSON.stringify({ dailyPercent: s.daily.dailyPercent, streak: s.streaks.current, missed: s.missedHabits.slice(0, 3), bestDay: s.bestDay })}`);
    if (ai) { recommendations = ai.split('\n').filter(Boolean).slice(0, 3); source = 'ai'; }
  } catch { /* keep local recommendations */ }
  res.json({ recommendations, source });
});

router.get('/coach/predictions', async (req, res) => {
  const s = await buildSummary(req.user._id);
  res.json(localPredictions(s));
});

// --- Daily Planner (AI, editable / regenerable / approvable) ---
router.post('/planner/generate', async (req, res) => {
  const { goals = [], tasks = [], availableHours = 4, priorities = [], studyTargetMinutes = 60 } = req.body;
  const s = await buildSummary(req.user._id);
  const habits = s.habits.map(h => h.name);
  let blocks = null, source = 'local';
  try {
    const ai = await callProvider(`Build a realistic daily schedule as JSON array of {time, title, minutes} for: goals ${goals.join(', ')}, tasks ${tasks.join(', ')}, available ${availableHours}h, priorities ${priorities.join(', ')}, study target ${studyTargetMinutes} min, habits ${habits.join(', ')}. Include breaks.`);
    if (ai) { blocks = JSON.parse(ai.match(/\[.*\]/s)?.[0] || 'null'); if (blocks) source = 'ai'; }
  } catch { /* fall through to local plan */ }
  if (!blocks) {
    blocks = [];
    let hour = 7;
    const add = (title, minutes) => { blocks.push({ time: `${String(hour).padStart(2, '0')}:00`, title, minutes }); hour += Math.max(1, Math.round(minutes / 60)); };
    habits.slice(0, 3).forEach(h => add(h, 30));
    add(`Study — ${studyTargetMinutes} min`, studyTargetMinutes);
    tasks.slice(0, 3).forEach(t => add(t, 45));
    add('Break / rest', 30);
    goals.slice(0, 2).forEach(g => add(g, 30));
  }
  res.json({ blocks, source, approved: false });
});

// --- Weekly AI Growth Report ---
router.get('/reports/weekly', async (req, res) => {
  const s = await buildSummary(req.user._id);
  const weekStart = addDays(localDate(), -6);
  let existing = await ProductivityReport.findOne({ user: req.user._id, weekStart });
  const stats = {
    completedHabits: s.week.reduce((a, d) => a + d.completedToday, 0),
    studyHours: +(s.week.reduce((a, d) => a + d.studyMinutes, 0) / 60).toFixed(1),
    focusMinutes: s.week.reduce((a, d) => a + d.focusMinutes, 0),
    bestDay: s.bestDay, consistency: s.weeklyAvgPercent, missedHabits: s.missedHabits.slice(0, 3),
  };
  const recommendations = localCoachAdvice(s);
  if (!existing) {
    existing = await ProductivityReport.create({ user: req.user._id, weekStart, weekEnd: localDate(), stats, recommendations, aiSummary: `This week you completed ${stats.completedHabits} habits and studied ${stats.studyHours} hours, with ${stats.consistency}% consistency.`, generatedBy: 'local' });
  }
  res.json(existing);
});

// --- Garden, achievements, life balance ---
router.get('/garden', async (req, res) => {
  const total = await HabitCompletion.countDocuments({ user: req.user._id, completed: true });
  const { current } = await getStreaks(req.user._id);
  res.json(gardenState(total, current));
});

router.get('/achievements', async (req, res) => {
  const unlocked = await Achievement.find({ user: req.user._id }).sort({ unlockedAt: -1 });
  const { BADGES } = require('../utils/achievements');
  res.json({ xp: req.user.xp, level: req.user.level, unlocked, all: BADGES });
});

router.get('/life-balance', async (req, res) => {
  // Scores are computed from habit categories actually logged — never invented.
  const categories = ['Health', 'Fitness', 'Education', 'Career', 'Sleep', 'Personal Development'];
  const map = { Health: 'Health and Fitness', Fitness: 'Health and Fitness', Education: 'Education and Study', Career: 'Career Development', Sleep: 'Sleep and Wellness', 'Personal Development': 'Personal Development' };
  const scores = [];
  for (const c of categories) {
    const habits = await Habit.find({ user: req.user._id, category: map[c] });
    if (!habits.length) { scores.push({ area: c, score: 0, habits: 0 }); continue; }
    const done = await HabitCompletion.countDocuments({ user: req.user._id, habit: { $in: habits.map(h => h._id) }, date: { $gte: addDays(localDate(), -6) }, completed: true });
    const possible = habits.length * 7;
    scores.push({ area: c, score: Math.round((done / possible) * 100), habits: habits.length });
  }
  res.json({ scores, disclaimer: 'The Life Balance Score is a productivity visualisation based on your logged habits. It is not a medical or psychological assessment.' });
});

router.get('/notifications', async (req, res) => res.json(await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50)));
router.put('/notifications/:id/read', async (req, res) => {
  await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true });
  res.json({ message: 'Marked read' });
});

module.exports = router;
