import { useEffect, useState } from 'react';
import { Play, Square, Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { studyApi, dataApi } from '../services/api';
import { fmtMinutes } from '../utils/helpers';

export default function StudyPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [target, setTarget] = useState(60);
  const [active, setActive] = useState<any>(null);
  const [elapsed, setElapsed] = useState(0);
  const [selected, setSelected] = useState('');

  const load = async () => {
    const [{ data: s }, { data: sess }] = await Promise.all([studyApi.subjects(), studyApi.sessions()]);
    setSubjects(s); setSessions(sess);
    if (s.length && !selected) setSelected(s[0]._id);
  };
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - new Date(active.startedAt).getTime()) / 1000)), 1000);
    return () => clearInterval(t);
  }, [active]);

  const totalMinutes = sessions.reduce((a: number, s: any) => a + (s.durationMinutes || 0), 0);
  const bySubject: Record<string, number> = {};
  sessions.forEach((s: any) => { const n = s.subject?.name || 'Unknown'; bySubject[n] = (bySubject[n] || 0) + (s.durationMinutes || 0); });
  const chart = Object.entries(bySubject).map(([name, minutes]) => ({ name, minutes }));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Study Tracker</h1>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-2">Live study timer</h2>
          {active ? (
            <div>
              <p className="text-4xl font-mono font-bold">{String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}</p>
              <p className="text-sm text-slate-400">Studying {subjects.find(s => s._id === active.subject)?.name}</p>
              <button className="btn btn-primary mt-3" onClick={async () => { await studyApi.stopSession(active._id); setActive(null); load(); }}><Square size={16} /> Stop session</button>
            </div>
          ) : (
            <div className="space-y-2">
              <select className="input" value={selected} onChange={e => setSelected(e.target.value)}>
                {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
              <button className="btn btn-primary" disabled={!selected} onClick={async () => { const { data } = await studyApi.startSession(selected); setActive(data); setElapsed(0); }}><Play size={16} /> Start session</button>
            </div>
          )}
          <p className="text-sm mt-3">Total logged: <b>{fmtMinutes(totalMinutes)}</b> across {sessions.length} sessions.</p>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-2">Add a subject</h2>
          <form onSubmit={async (e) => { e.preventDefault(); await studyApi.createSubject({ name, dailyTargetMinutes: target }); setName(''); load(); }} className="space-y-2">
            <input className="input" placeholder="Subject name" value={name} onChange={e => setName(e.target.value)} required />
            <label className="label">Daily target (minutes)</label>
            <input className="input" type="number" min={5} value={target} onChange={e => setTarget(Number(e.target.value))} />
            <button className="btn btn-primary"><Plus size={16} /> Add subject</button>
          </form>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-2">Subject-wise progress</h2>
          {subjects.length === 0 ? <p className="text-sm text-slate-400">No subjects yet.</p> :
            subjects.map((s: any) => {
              const done = sessions.filter(x => x.subject?._id === s._id).reduce((a: number, x: any) => a + (x.durationMinutes || 0), 0);
              return <div key={s._id} className="py-1 text-sm">{s.name}: {fmtMinutes(done)} logged · target {s.dailyTargetMinutes}m/day · {s.topics?.filter((t: any) => t.completed).length || 0}/{s.topics?.length || 0} topics done</div>;
            })}
        </div>
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Study hours by subject</h2>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart}><XAxis dataKey="name" /><YAxis /><Tooltip formatter={(v: any) => [`${v} min`, 'Study']} /><Bar dataKey="minutes" fill="var(--accent)" radius={[6, 6, 0, 0]} /></BarChart>
        </ResponsiveContainer></div>
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Session history</h2>
        {sessions.slice(0, 20).map((s: any) => <p key={s._id} className="text-sm py-1 border-b border-white/5">{s.subject?.name} — {s.durationMinutes} min — {s.date} {s.topic ? `· ${s.topic}` : ''}</p>)}
        {sessions.length === 0 && <p className="text-sm text-slate-400">No sessions yet. Start the timer above.</p>}
      </div>
    </div>
  );
}
