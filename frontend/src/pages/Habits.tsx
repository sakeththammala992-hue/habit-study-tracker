import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Trash2, Pencil, Mic, CheckCircle2 } from 'lucide-react';
import { habitsApi } from '../services/api';
import { CATEGORIES, HABIT_COLORS, todayStr } from '../utils/helpers';
import { isVoiceSupported as voiceOk, listenOnce as listen, parseVoiceCommand as parse } from '../hooks/useVoice';

export default function HabitsPage() {
  const [habits, setHabits] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]);
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [editing, setEditing] = useState<any>(null);
  const [voiceText, setVoiceText] = useState('');
  const [confirm, setConfirm] = useState<any>(null);
  const [params] = useSearchParams();

  const load = async () => { const { data } = await habitsApi.list(); setHabits(data); };
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) await habitsApi.update(editing._id, { name, category, color });
    else await habitsApi.create({ name, category, color, schedule: { type: 'daily', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }, startDate: todayStr() });
    setName(''); setEditing(null); load();
  };

  const handleVoice = () => {
    if (!voiceOk()) { alert('Voice input is not supported in this browser.'); return; }
    listen((text) => {
      setVoiceText(text);
      const cmd = parse(text);
      if (cmd.type === 'complete-habit') {
        const match = habits.find(h => h.name.toLowerCase().includes(cmd.habitName));
        if (match) setConfirm({ label: `Mark "${match.name}" complete?`, action: async () => { await habitsApi.toggle(match._id); setConfirm(null); load(); } });
        else alert(`No habit matching "${cmd.habitName}" was found.`);
      } else if (cmd.type === 'create-habit') {
        setName(cmd.habitName);
        setConfirm({ label: `Create a new habit called "${cmd.habitName}"?`, action: async () => { await habitsApi.create({ name: cmd.habitName, category: 'Other', color: HABIT_COLORS[0], schedule: { type: 'daily', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] } }); setConfirm(null); load(); } });
      } else alert(`Heard: "${text}". Try: "Mark my reading habit complete" or "Create a new fitness habit".`);
    }, () => alert('Could not hear you — please try again.'));
  };

  const filtered = habits.filter(h => !params.get('search') || h.name.toLowerCase().includes(params.get('search')!.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Habits</h1>
        <button className="btn btn-ghost" onClick={handleVoice}><Mic size={16} /> Voice command</button>
      </div>
      {voiceText && <p className="text-sm text-slate-400">Heard: “{voiceText}”</p>}
      {confirm && (
        <div className="card flex items-center justify-between">
          <p>{confirm.label}</p>
          <div className="flex gap-2"><button className="btn btn-primary" onClick={confirm.action}>Confirm</button><button className="btn btn-ghost" onClick={() => setConfirm(null)}>Cancel</button></div>
        </div>
      )}
      <form onSubmit={submit} className="card flex flex-wrap gap-2 items-end">
        <div className="flex-1 min-w-48"><label className="label">Habit name</label><input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Read 20 pages" /></div>
        <div><label className="label">Category</label><select className="input" value={category} onChange={e => setCategory(e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label">Colour</label><div className="flex gap-1">{HABIT_COLORS.map(c => <button type="button" key={c} className="w-7 h-7 rounded-full" style={{ background: c, outline: color === c ? '2px solid white' : 'none' }} onClick={() => setColor(c)} />)}</div></div>
        <button className="btn btn-primary"><Plus size={16} /> {editing ? 'Save changes' : 'Add habit'}</button>
      </form>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((h: any) => (
          <div key={h._id} className="card">
            <div className="flex items-start justify-between">
              <div><p className="font-semibold flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: h.color }} />{h.name}</p>
                <p className="text-xs text-slate-400">{h.category} · {h.schedule?.type} · from {new Date(h.startDate).toLocaleDateString()}</p></div>
              <div className="flex gap-1">
                <button title="Edit" onClick={() => { setEditing(h); setName(h.name); setCategory(h.category); setColor(h.color); }}><Pencil size={16} /></button>
                <button title="Delete" onClick={async () => { if (window.confirm(`Delete "${h.name}" and its history?`)) { await habitsApi.remove(h._id); load(); } }}><Trash2 size={16} /></button>
              </div>
            </div>
            <button className="btn btn-ghost w-full mt-3 justify-center" onClick={async () => { await habitsApi.toggle(h._id); load(); }}>
              <CheckCircle2 size={16} /> Mark complete today
            </button>
          </div>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-slate-400">No habits yet — add your first one above. Habits, streaks and history are all stored per user.</p>}
    </div>
  );
}
