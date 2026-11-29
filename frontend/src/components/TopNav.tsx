import { useEffect, useState } from 'react';
import { Search, Bell, Plus, Mic } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { dataApi } from '../services/api';

export default function TopNav({ onQuickAdd }: { onQuickAdd?: () => void }) {
  const { theme, setTheme, themes } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    dataApi.notifications().then(({ data }) => setUnread(data.filter((n: any) => !n.read).length)).catch(() => {});
  }, []);

  return (
    <header className="flex items-center gap-3 p-4 sticky top-0 z-20 bg-slate-950/80 backdrop-blur border-b border-white/10">
      <div className="relative flex-1 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search habits, subjects, goals…" value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && query.trim()) navigate(`/habits?search=${encodeURIComponent(query)}`); }} />
      </div>
      <select className="input w-auto" value={theme} onChange={(e) => setTheme(e.target.value as any)} aria-label="Theme">
        {themes.map(t => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
      </select>
      <button className="btn btn-ghost relative" title="Notifications" onClick={() => navigate('/settings')}>
        <Bell size={18} />{unread > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full px-1.5">{unread}</span>}
      </button>
      <button className="btn btn-ghost" title="Voice command" onClick={() => navigate('/habits?voice=1')}><Mic size={18} /></button>
      <button className="btn btn-primary" onClick={onQuickAdd || (() => navigate('/habits'))}><Plus size={16} /> Quick-add</button>
      <button className="w-9 h-9 rounded-full bg-[var(--accent)] text-black font-bold flex items-center justify-center" title={user?.name} onClick={() => navigate('/settings')}>
        {user?.name?.[0]?.toUpperCase() || '?'}
      </button>
    </header>
  );
}
