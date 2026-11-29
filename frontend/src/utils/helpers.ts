export const CATEGORIES = [
  'Health and Fitness', 'Education and Study', 'Personal Development',
  'Productivity', 'Reading', 'Technology and Coding', 'Sleep and Wellness',
  'Career Development', 'Other',
];
export const HABIT_COLORS = ['#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#f59e0b', '#14b8a6', '#ef4444'];
export const HABIT_ICONS = ['target', 'book', 'dumbbell', 'code', 'moon', 'briefcase', 'heart', 'zap', 'music', 'pen'];

export function todayStr(d = new Date()): string {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function fmtMinutes(min: number): string {
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}
export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
