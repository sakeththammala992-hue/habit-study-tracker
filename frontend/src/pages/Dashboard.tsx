import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Flame, BookOpen, Target, TrendingUp, CalendarDays } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import { dataApi, habitsApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import StatCard from '../components/StatCard';
import Heatmap from '../components/Heatmap';
import { fmtMinutes } from '../utils/helpers';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [habits, setHabits] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [{ data: d }, { data: h }, { data: r }] = await Promise.all([dataApi.dashboard(), habitsApi.list(), dataApi.recommendations()]);
    setData(d); setHabits(h); setRecommendations(r.recommendations || []); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  if (loading || !data) return <div className="p-8">Loading your dashboard…</div>;
  const today = new Date();
  const completedToday = data.completedToday ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.name} 👋</h1>
        <p className="text-slate-400 text-sm">{today.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · {today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={Target} label="Total habits" value={data.totalHabits} />
        <StatCard icon={CheckCircle2} label="Completed today" value={completedToday} sub={`${data.pendingToday ?? 0} pending`} />
        <StatCard icon={TrendingUp} label="Daily completion" value={`${data.dailyPercent ?? 0}%`} />
        <StatCard icon={Flame} label="Current streak" value={`${data.streaks?.current ?? 0} days`} sub={`Longest: ${data.streaks?.longest ?? 0} days`} />
        <StatCard icon={BookOpen} label="Total study hours" value={data.totalStudyHours ?? 0} />
        <StatCard icon={CalendarDays} label="Weekly score" value={`${data.weeklyScore ?? 0}%`} sub={`${data.monthlyCompletions ?? 0} completions this month`} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-3">Today's Habits</h2>
          {habits.length === 0 ? <p className="text-sm text-slate-400">No habits yet. <Link className="text-[var(--accent)]" to="/habits">Add your first habit</Link>.</p> :
            habits.map((h: any) => (
              <div key={h._id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: h.color }} />{h.name} <span className="text-xs text-slate-400">{h.category}</span></span>
                <button onClick={async () => { await habitsApi.toggle(h._id); load(); }} aria-label={`Toggle ${h.name}`}>
                  <CheckCircle2 className="text-[var(--accent)]" />
                </button>
              </div>
            ))}
          <p className="text-xs text-slate-400 mt-2">Tap the tick to mark a habit complete for today. Progress is computed from your logs.</p>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-3">Weekly Performance</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklySeries || []}>
                <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(v: any) => [`${v}%`, 'Completion']} />
                <Bar dataKey="dailyPercent" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-400 mt-2">Monthly progress: {data.monthlyCompletions ?? 0} habit completions this month.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-3">Activity Heatmap</h2>
          <Heatmap counts={data.heatmap?.counts || {}} />
          <p className="text-xs text-slate-400 mt-2">Click a day to see details on the <Link className="text-[var(--accent)]" to="/calendar">Activity Calendar</Link>.</p>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-3">Study Statistics</h2>
          <p className="text-sm">Total study time: <b>{data.totalStudyHours ?? 0} hours</b> · Today: <b>{fmtMinutes(data.studyMinutes ?? 0)}</b> · Focus today: <b>{fmtMinutes(data.focusMinutes ?? 0)}</b></p>
          <h2 className="font-semibold mt-4 mb-2">AI Recommendations</h2>
          {recommendations.length === 0 ? <p className="text-sm text-slate-400">Log some habits first — recommendations are generated from your real data.</p> :
            <ul className="list-disc pl-5 text-sm space-y-1">{recommendations.map((r, i) => <li key={i}>{r}</li>)}</ul>}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-3">Upcoming Goals</h2>
          {(data.upcomingGoals || []).length === 0 ? <p className="text-sm text-slate-400">No upcoming goals. <Link className="text-[var(--accent)]" to="/goals">Add one on your vision board</Link>.</p> :
            (data.upcomingGoals || []).map((g: any) => <p key={g._id} className="text-sm py-1">🎯 {g.title} {g.targetDate ? `— due ${new Date(g.targetDate).toLocaleDateString()}` : ''}</p>)}
        </div>
        <div className="card">
          <h2 className="font-semibold mb-3">Recent Activities</h2>
          {(data.recentActivity || []).length === 0 ? <p className="text-sm text-slate-400">Nothing logged yet.</p> :
            (data.recentActivity || []).map((a: any) => <p key={a._id} className="text-sm py-1 flex items-center gap-2"><Circle size={12} className="text-[var(--accent)]" /> {a.habit?.name} — {a.date}</p>)}
          <Link className="text-[var(--accent)] text-sm" to="/timeline">View full timeline →</Link>
        </div>
      </div>
    </div>
  );
}
