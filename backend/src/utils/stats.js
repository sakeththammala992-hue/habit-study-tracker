// Shared statistics helpers — every dashboard number is computed from
// stored records here, never hardcoded.
const HabitCompletion = require('../models/HabitCompletion');
const Habit = require('../models/Habit');
const { StudySession } = require('../models/Study');
const { FocusSession } = require('../models/Misc');

function localDate(d = new Date()) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD (UTC date; fine for daily buckets)
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function range(start, end) {
  const out = [];
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
  return out;
}

async function getStreaks(userId) {
  const habits = await Habit.find({ user: userId, isActive: true }).select('_id');
  if (!habits.length) return { current: 0, longest: 0 };
  const ids = habits.map(h => h._id);
  const logs = await HabitCompletion.find({ user: userId, habit: { $in: ids }, completed: true }).select('date').lean();
  const byDate = {};
  logs.forEach(l => { byDate[l.date] = (byDate[l.date] || 0) + 1; });
  const dates = Object.keys(byDate).sort();
  let longest = 0, run = 0, prev = null;
  for (const d of dates) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  let current = 0;
  let cursor = localDate();
  if (!byDate[cursor]) cursor = addDays(cursor, -1); // allow today not yet done
  while (byDate[cursor]) { current++; cursor = addDays(cursor, -1); }
  return { current, longest };
}

async function getDailyStats(userId, dateStr) {
  const habits = await Habit.find({ user: userId, isActive: true }).lean();
  const logs = await HabitCompletion.find({ user: userId, date: dateStr, completed: true }).lean();
  const completedIds = new Set(logs.map(l => String(l.habit)));
  const due = habits.filter(h => {
    if (h.schedule.type === 'daily') return true;
    if (h.schedule.type === 'weekly') return h.schedule.daysOfWeek.includes(new Date(dateStr + 'T00:00:00Z').getUTCDay());
    return true;
  });
  const completed = due.filter(h => completedIds.has(String(h._id))).length;
  const study = await StudySession.aggregate([
    { $match: { user: userId, date: dateStr } },
    { $group: { _id: null, minutes: { $sum: '$durationMinutes' } } },
  ]);
  const focus = await FocusSession.aggregate([
    { $match: { user: userId, date: dateStr } },
    { $group: { _id: null, minutes: { $sum: '$focusMinutes' } } },
  ]);
  return {
    date: dateStr,
    totalHabits: habits.length,
    dueToday: due.length,
    completedToday: completed,
    pendingToday: due.length - completed,
    dailyPercent: due.length ? Math.round((completed / due.length) * 100) : 0,
    studyMinutes: study[0]?.minutes || 0,
    focusMinutes: focus[0]?.minutes || 0,
  };
}

async function getWeeklySeries(userId, endDate = localDate()) {
  const start = addDays(endDate, -6);
  const days = range(start, endDate);
  const series = [];
  for (const d of days) series.push(await getDailyStats(userId, d));
  return series;
}

async function getHeatmap(userId, year) {
  const start = `${year}-01-01`, end = `${year}-12-31`;
  const logs = await HabitCompletion.find({ user: userId, date: { $gte: start, $lte: end }, completed: true }).lean();
  const study = await StudySession.aggregate([
    { $match: { user: userId, date: { $gte: start, $lte: end } } },
    { $group: { _id: '$date', minutes: { $sum: '$durationMinutes' } } },
  ]);
  const counts = {};
  logs.forEach(l => { counts[l.date] = (counts[l.date] || 0) + 1; });
  const studyByDate = Object.fromEntries(study.map(s => [s._id, s.minutes]));
  return { year, counts, studyMinutes: studyByDate };
}

module.exports = { localDate, addDays, range, getStreaks, getDailyStats, getWeeklySeries, getHeatmap };
