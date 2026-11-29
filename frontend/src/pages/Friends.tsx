import { useEffect, useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { dataApi } from '../services/api';

export default function FriendsPage() {
  const [friends, setFriends] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [days, setDays] = useState<7 | 30>(7);

  const load = async () => {
    const [{ data: f }, { data: c }, { data: l }] = await Promise.all([dataApi.friends(), dataApi.challenges(), dataApi.leaderboard()]);
    setFriends(f); setChallenges(c); setLeaderboard(l);
  };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Users /> Friends &amp; Challenges</h1>
      <p className="text-sm text-slate-400">Optional and private — you choose what friends see, and leaderboards only include people who opted in (Settings → Privacy).</p>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-2">Add a friend</h2>
          <form onSubmit={async (e) => { e.preventDefault(); await dataApi.addFriend(email); setEmail(''); load(); }} className="flex gap-2">
            <input className="input" type="email" placeholder="Friend's email" value={email} onChange={e => setEmail(e.target.value)} required />
            <button className="btn btn-primary"><Plus size={16} /> Add</button>
          </form>
          {friends.map((f: any) => <p key={f._id} className="text-sm py-1">{f.friend?.name} — {f.status}</p>)}
          {friends.length === 0 && <p className="text-sm text-slate-400 mt-2">No friends yet.</p>}
        </div>
        <div className="card">
          <h2 className="font-semibold mb-2">Create a challenge</h2>
          <form onSubmit={async (e) => { e.preventDefault(); await dataApi.createChallenge({ title, durationDays: days }); setTitle(''); load(); }} className="space-y-2">
            <input className="input" placeholder="Challenge title" value={title} onChange={e => setTitle(e.target.value)} required />
            <select className="input" value={days} onChange={e => setDays(Number(e.target.value) as 7 | 30)}><option value={7}>7-day challenge</option><option value={30}>30-day challenge</option></select>
            <button className="btn btn-primary">Create private challenge</button>
          </form>
          {challenges.map((c: any) => <p key={c._id} className="text-sm py-1">{c.title} — {c.durationDays} days · {c.status}</p>)}
        </div>
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Leaderboard (opt-in only)</h2>
        {leaderboard.length === 0 ? <p className="text-sm text-slate-400">No one has opted in to leaderboards yet.</p> :
          leaderboard.map((u: any, i: number) => <p key={i} className="text-sm py-1">#{i + 1} {u.name} — {u.xp} XP (Level {u.level})</p>)}
      </div>
    </div>
  );
}
