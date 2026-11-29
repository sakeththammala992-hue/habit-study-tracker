import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import { dataApi } from '../services/api';

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('weekly');
  const [data, setData] = useState<any>(null);
  const [balance, setBalance] = useState<any>(null);

  useEffect(() => {
    dataApi.analytics(period).then(({ data }) => setData(data));
    dataApi.lifeBalance().then(({ data }) => setBalance(data));
  }, [period]);

  if (!data) return <div className="p-8">Loading analytics…</div>;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <select className="input w-auto" value={period} onChange={e => setPeriod(e.target.value)}>
          <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option>
        </select>
      </div>
      <div className="grid md:grid-cols-3 gap-3">
        <div className="card"><p className="text-xs text-slate-400">Consistency score</p><p className="text-3xl font-bold">{data.consistencyScore}%</p></div>
        <div className="card"><p className="text-xs text-slate-400">Current streak</p><p className="text-3xl font-bold">{data.streaks?.current ?? 0} days</p><p className="text-xs text-slate-400">Longest: {data.streaks?.longest ?? 0} days</p></div>
        <div className="card"><p className="text-xs text-slate-400">Best day</p><p className="text-3xl font-bold">{data.bestDay?.day || '—'}</p><p className="text-xs text-slate-400">{data.bestDay ? `${data.bestDay.percent}% complete` : 'Log habits to see this'}</p></div>
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Productivity trend</h2>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.series}><XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} /><YAxis domain={[0, 100]} /><Tooltip /><Line type="monotone" dataKey="dailyPercent" stroke="var(--accent)" strokeWidth={2} /></LineChart>
        </ResponsiveContainer></div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-2">Habit-wise completion rate</h2>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.habitRates} layout="vertical"><XAxis type="number" domain={[0, 100]} /><YAxis type="category" dataKey="name" width={120} /><Tooltip /><Bar dataKey="rate" fill="var(--accent)" radius={[0, 6, 6, 0]} /></BarChart>
          </ResponsiveContainer></div>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-2">Life Balance Score</h2>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%">
            <RadarChart data={balance?.scores || []}><PolarGrid /><PolarAngleAxis dataKey="area" /><Radar dataKey="score" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.4} /></RadarChart>
          </ResponsiveContainer></div>
          <p className="text-xs text-slate-400">{balance?.disclaimer}</p>
        </div>
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Missed habits analysis</h2>
        {(data.missedHabits || []).length === 0 ? <p className="text-sm text-slate-400">No missed habits in this period.</p> :
          (data.missedHabits || []).map((h: any) => <p key={h.name} className="text-sm py-1">{h.name}: missed {h.missed} of the last 28 days</p>)}
      </div>
    </div>
  );
}
