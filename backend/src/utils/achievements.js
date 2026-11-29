// Achievements + XP. Daily XP is capped (see User.addXp) and challenges
// include rest days, so the system motivates consistency without
// encouraging unhealthy overwork.
const { Achievement } = require('../models/Misc');
const HabitCompletion = require('../models/HabitCompletion');
const { StudySession } = require('../models/Study');
const { FocusSession } = require('../models/Misc');
const { getStreaks } = require('./stats');

const BADGES = [
  { key: 'first-step', title: 'First Step', description: 'Complete your first habit', icon: 'footprints', xp: 10 },
  { key: '7-day-warrior', title: '7-Day Warrior', description: 'Reach a 7-day streak', icon: 'flame', xp: 50 },
  { key: '30-day-consistency', title: '30-Day Consistency', description: 'Reach a 30-day streak', icon: 'crown', xp: 200 },
  { key: 'study-master', title: 'Study Master', description: 'Log 50 hours of study', icon: 'graduation-cap', xp: 100 },
  { key: 'focus-champion', title: 'Focus Champion', description: 'Complete 25 focus sessions', icon: 'timer', xp: 100 },
  { key: 'productivity-legend', title: 'Productivity Legend', description: 'Reach level 10', icon: 'trophy', xp: 500 },
  { key: 'early-bird', title: 'Early Bird', description: 'Complete a habit before 8am', icon: 'sunrise', xp: 20 },
  { key: 'perfect-week', title: 'Perfect Week', description: '100% completion for 7 days', icon: 'star', xp: 80 },
];

async function unlock(user, key) {
  const badge = BADGES.find(b => b.key === key);
  if (!badge) return null;
  const existing = await Achievement.findOne({ user: user._id, key });
  if (existing) return null;
  const created = await Achievement.create({ user: user._id, key, title: badge.title, description: badge.description, icon: badge.icon, xpAwarded: badge.xp });
  user.addXp(badge.xp);
  await user.save();
  return created;
}

async function checkAchievements(user) {
  const unlocked = [];
  const completions = await HabitCompletion.countDocuments({ user: user._id, completed: true });
  if (completions >= 1) unlocked.push(await unlock(user, 'first-step'));
  const { current, longest } = await getStreaks(user._id);
  if (longest >= 7) unlocked.push(await unlock(user, '7-day-warrior'));
  if (longest >= 30) unlocked.push(await unlock(user, '30-day-consistency'));
  const study = await StudySession.aggregate([{ $match: { user: user._id } }, { $group: { _id: null, m: { $sum: '$durationMinutes' } } }]);
  if ((study[0]?.m || 0) >= 3000) unlocked.push(await unlock(user, 'study-master'));
  const focusCount = await FocusSession.countDocuments({ user: user._id });
  if (focusCount >= 25) unlocked.push(await unlock(user, 'focus-champion'));
  if (user.level >= 10) unlocked.push(await unlock(user, 'productivity-legend'));
  return unlocked.filter(Boolean);
}

module.exports = { BADGES, unlock, checkAchievements };
