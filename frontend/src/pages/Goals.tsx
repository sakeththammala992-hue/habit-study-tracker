import { useEffect, useState } from 'react';
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { dataApi } from '../services/api';

export default function GoalsPage() {
  const [goals, setGoals] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [milestone, setMilestone] = useState<Record<string, string>>({});

  const load = async () => { const { data } = await dataApi.goals(); setGoals(data); };
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await dataApi.createGoal({ title, targetDate: targetDate || undefined, imageUrl, notes });
    setTitle(''); setTargetDate(''); setImageUrl(''); setNotes(''); load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Goals &amp; Future Self Vision Board</h1>
      <form onSubmit={submit} className="card space-y-2">
        <input className="input" placeholder="Long-term goal — e.g. Read 24 books this year" value={title} onChange={e => setTitle(e.target.value)} required />
        <div className="flex gap-2 flex-wrap">
          <input className="input w-48" type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} />
          <input className="input flex-1" placeholder="Motivational image URL (optional)" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
        </div>
        <textarea className="input" placeholder="Personal notes…" value={notes} onChange={e => setNotes(e.target.value)} />
        <button className="btn btn-primary"><Plus size={16} /> Add goal</button>
      </form>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {goals.map((g: any) => (
          <div key={g._id} className="card">
            {g.imageUrl && <img src={g.imageUrl} alt="" className="rounded-xl w-full h-32 object-cover mb-2" />}
            <div className="flex justify-between"><p className="font-semibold">{g.title}</p>
              <button onClick={async () => { await dataApi.deleteGoal(g._id); load(); }}><Trash2 size={16} /></button></div>
            <p className="text-xs text-slate-400">{g.targetDate ? `Target: ${new Date(g.targetDate).toLocaleDateString()}` : 'No target date'} · {g.status} · {g.progress}%</p>
            <div className="w-full bg-white/10 rounded-full h-2 my-2"><div className="bg-[var(--accent)] h-2 rounded-full" style={{ width: `${g.progress}%` }} /></div>
            {g.notes && <p className="text-sm text-slate-400">{g.notes}</p>}
            <div className="mt-2 space-y-1">
              {(g.milestones || []).map((m: any) => (
                <label key={m._id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={m.completed} onChange={async (e) => { await dataApi.toggleMilestone(g._id, m._id, e.target.checked); load(); }} /> {m.title}
                </label>
              ))}
              <div className="flex gap-2">
                <input className="input" placeholder="Add milestone" value={milestone[g._id] || ''} onChange={e => setMilestone({ ...milestone, [g._id]: e.target.value })} />
                <button className="btn btn-ghost" onClick={async () => { if (milestone[g._id]) { await dataApi.addMilestone(g._id, milestone[g._id]); setMilestone({ ...milestone, [g._id]: '' }); load(); } }}>Add</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {goals.length === 0 && <p className="text-slate-400 flex items-center gap-2"><ImageIcon size={16} /> Your vision board is empty — add a long-term goal with an image, target date and milestones above.</p>}
    </div>
  );
}
