import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { authApi, dataApi } from '../services/api';
import { downloadJson } from '../utils/helpers';

const WIDGETS = ['today-habits', 'productivity-overview', 'weekly-performance', 'monthly-progress', 'heatmap', 'study-stats', 'ai-recommendations', 'upcoming-goals', 'recent-activity'];

export default function SettingsPage() {
  const { user, refresh, logout } = useAuth();
  const { theme, setTheme, themes, accent, setAccent } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState('');
  const [prefs, setPrefs] = useState<any>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => { dataApi.preferences().then(({ data }) => setPrefs(data)); }, []);

  const savePrefs = async (patch: any) => {
    const { data } = await dataApi.updatePreferences(patch);
    setPrefs(data);
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="text-2xl font-bold">Settings</h1>
      {msg && <p className="text-sm text-[var(--accent)]">{msg}</p>}

      <div className="card space-y-2">
        <h2 className="font-semibold">Profile</h2>
        <label className="label">Name</label><input className="input" value={name} onChange={e => setName(e.target.value)} />
        <label className="label">Bio</label><input className="input" value={bio} onChange={e => setBio(e.target.value)} placeholder="A line about you" />
        <label className="label">Email</label><input className="input" value={user?.email || ''} disabled />
        <button className="btn btn-primary" onClick={async () => { await authApi.updateMe({ name, bio }); await refresh(); setMsg('Profile saved.'); }}>Save profile</button>
      </div>

      <div className="card space-y-2">
        <h2 className="font-semibold">Theme &amp; accent</h2>
        <div className="flex gap-2 flex-wrap">{themes.map(t => <button key={t} className={`btn ${theme === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTheme(t)}>{t}</button>)}</div>
        <label className="label">Accent colour</label>
        <input type="color" value={accent} onChange={e => setAccent(e.target.value)} />
      </div>

      <div className="card space-y-2">
        <h2 className="font-semibold">Productivity preferences</h2>
        <label className="text-sm flex gap-2 items-center">Daily study target (min)
          <input className="input w-24" type="number" value={prefs?.dailyStudyTargetMinutes ?? 120} onChange={e => savePrefs({ dailyStudyTargetMinutes: Number(e.target.value) })} /></label>
        <label className="text-sm flex gap-2 items-center">Daily focus target (min)
          <input className="input w-24" type="number" value={prefs?.dailyFocusTargetMinutes ?? 50} onChange={e => savePrefs({ dailyFocusTargetMinutes: Number(e.target.value) })} /></label>
        <label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={prefs?.notificationsEnabled ?? true} onChange={e => savePrefs({ notificationsEnabled: e.target.checked })} /> Browser notifications</label>
        <label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={prefs?.emailNotifications ?? false} onChange={e => savePrefs({ emailNotifications: e.target.checked })} /> Email notifications</label>
        <label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={prefs?.whatsappReminders ?? false} onChange={e => savePrefs({ whatsappReminders: e.target.checked })} /> WhatsApp reminders (approved provider only)</label>
        <label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={prefs?.weeklyReportEnabled ?? true} onChange={e => savePrefs({ weeklyReportEnabled: e.target.checked })} /> Weekly AI growth report</label>
      </div>

      <div className="card space-y-2">
        <h2 className="font-semibold">Privacy controls</h2>
        <label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={prefs?.privacy?.showOnLeaderboards ?? false} onChange={e => savePrefs({ privacy: { ...prefs?.privacy, showOnLeaderboards: e.target.checked } })} /> Show me on leaderboards</label>
        <label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={prefs?.privacy?.shareHabitsWithFriends ?? true} onChange={e => savePrefs({ privacy: { ...prefs?.privacy, shareHabitsWithFriends: e.target.checked } })} /> Share habits with friends</label>
        <label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={prefs?.privacy?.shareStudyWithFriends ?? true} onChange={e => savePrefs({ privacy: { ...prefs?.privacy, shareStudyWithFriends: e.target.checked } })} /> Share study progress with friends</label>
      </div>

      <div className="card space-y-2">
        <h2 className="font-semibold">Dashboard customisation</h2>
        <p className="text-sm text-slate-400">Choose which widgets appear on your dashboard. Your layout is saved to your account and restored after logout.</p>
        <div className="flex flex-wrap gap-2">
          {WIDGETS.map(w => {
            const on = (prefs?.dashboardWidgets || WIDGETS).includes(w);
            return <button key={w} className={`btn ${on ? 'btn-primary' : 'btn-ghost'}`} onClick={() => {
              const cur = prefs?.dashboardWidgets || WIDGETS;
              savePrefs({ dashboardWidgets: on ? cur.filter((x: string) => x !== w) : [...cur, w] });
            }}>{w}</button>;
          })}
        </div>
        <label className="label">Layout</label>
        <select className="input w-48" value={prefs?.dashboardLayout || 'comfortable'} onChange={e => savePrefs({ dashboardLayout: e.target.value })}>
          <option value="comfortable">Comfortable</option><option value="compact">Compact</option><option value="grid">Grid</option>
        </select>
      </div>

      <div className="card space-y-2">
        <h2 className="font-semibold">Account &amp; data</h2>
        <div className="flex gap-2 flex-wrap">
          <button className="btn btn-ghost" onClick={async () => { const { data } = await dataApi.exportData(); downloadJson('habit-tracker-export.json', data); }}>Export my data (JSON)</button>
          <button className="btn btn-ghost" onClick={logout}>Logout</button>
          <button className="btn btn-ghost text-red-400" onClick={async () => { if (window.confirm('Delete your account and ALL your data? This cannot be undone.')) { await authApi.deleteMe(); logout(); } }}>Delete account</button>
        </div>
      </div>
    </div>
  );
}
