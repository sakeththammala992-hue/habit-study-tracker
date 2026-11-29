import { useEffect, useState } from 'react';
import { Sprout } from 'lucide-react';
import { dataApi } from '../services/api';

const EMOJI: Record<string, string> = { Seed: '🌱', Sprout: '🌿', Sapling: '🌳', Blooming: '🌸', Flourishing: '🌺', Stem: '🌻', Bud: '🌷', Sunflower: '🌻', Acorn: '🌰', Seedling: '🌱', 'Young Oak': '🌳', 'Mighty Oak': '🌳', Shoot: '🌱', Leaf: '🍃', Lotus: '🪷' };

export default function GardenPage() {
  const [garden, setGarden] = useState<any>(null);
  useEffect(() => { dataApi.garden().then(({ data }) => setGarden(data)); }, []);
  if (!garden) return <div className="p-8">Loading your garden…</div>;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Sprout /> Virtual Growth Garden</h1>
      <p className="text-sm text-slate-400">Every completed habit helps your plants grow. Missing a day only pauses growth — it never destroys what you have already earned.</p>
      <p className="text-sm">Total completions: <b>{garden.totalCompletions}</b> · Current streak: <b>{garden.currentStreak} days</b> · Current stage: <b>{garden.currentStage}</b> ({garden.growthPercent}% to next stage)</p>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        {garden.plants.map((p: any) => (
          <div key={p.id} className="card text-center">
            <p className="text-5xl">{EMOJI[p.stage] || '🌱'}</p>
            <p className="font-semibold mt-2">{p.name}</p>
            <p className="text-sm text-slate-400">{p.unlocked ? `Stage: ${p.stage}` : 'Locked — complete 20 more habits to unlock'}</p>
            <div className="w-full bg-white/10 rounded-full h-2 mt-2"><div className="bg-[var(--accent)] h-2 rounded-full" style={{ width: `${p.unlocked ? garden.growthPercent : 0}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AchievementsPage() {
  const [data, setData] = useState<any>(null);
  const [report, setReport] = useState<any>(null);
  useEffect(() => {
    dataApi.achievements().then(({ data }) => setData(data));
    dataApi.weeklyReport().then(({ data }) => setReport(data));
  }, []);
  if (!data) return <div className="p-8">Loading…</div>;
  const unlockedKeys = new Set((data.unlocked || []).map((a: any) => a.key));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Achievements</h1>
      <div className="card"><p>Level <b>{data.level}</b> · <b>{data.xp} XP</b> · {100 - (data.xp % 100)} XP to next level</p>
        <div className="w-full bg-white/10 rounded-full h-2 mt-2"><div className="bg-[var(--accent)] h-2 rounded-full" style={{ width: `${data.xp % 100}%` }} /></div></div>
      <div className="grid md:grid-cols-3 gap-3">
        {data.all.map((b: any) => (
          <div key={b.key} className={`card ${unlockedKeys.has(b.key) ? '' : 'opacity-50'}`}>
            <p className="text-3xl">🏆</p><p className="font-semibold">{b.title}</p>
            <p className="text-sm text-slate-400">{b.description} · +{b.xp} XP</p>
            <p className="text-sm mt-1">{unlockedKeys.has(b.key) ? '✓ Unlocked' : 'Locked'}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Weekly AI Personal Growth Report</h2>
        {report ? <>
          <p className="text-sm">{report.aiSummary}</p>
          <p className="text-sm mt-1">Completed habits: {report.stats?.completedHabits} · Study: {report.stats?.studyHours}h · Consistency: {report.stats?.consistency}%</p>
          <ul className="list-disc pl-5 text-sm mt-2">{(report.recommendations || []).map((r: string, i: number) => <li key={i}>{r}</li>)}</ul>
          <button className="btn btn-ghost mt-3" onClick={() => { const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'weekly-report.json'; a.click(); }}>Export report (JSON)</button>
        </> : <p className="text-sm text-slate-400">Loading report…</p>}
      </div>
    </div>
  );
}
