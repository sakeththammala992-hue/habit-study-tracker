import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ListChecks, BookOpen, Timer, CalendarDays, BarChart3, Bot, CalendarClock, Sprout, Target, Trophy, Users, Settings, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/habits', label: 'My Habits', icon: ListChecks },
  { to: '/study', label: 'Study Tracker', icon: BookOpen },
  { to: '/focus', label: 'Focus Mode', icon: Timer },
  { to: '/calendar', label: 'Activity Calendar', icon: CalendarDays },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/coach', label: 'AI Habit Coach', icon: Bot },
  { to: '/planner', label: 'Daily Planner', icon: CalendarClock },
  { to: '/garden', label: 'Growth Garden', icon: Sprout },
  { to: '/goals', label: 'Goals and Vision Board', icon: Target },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/friends', label: 'Friends and Challenges', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col border-r border-white/10 p-4 gap-1 sticky top-0 h-screen overflow-y-auto">
      <div className="flex items-center gap-2 px-2 py-3">
        <Sparkles className="text-[var(--accent)]" />
        <div>
          <p className="font-bold leading-tight">Habit &amp; Study</p>
          <p className="text-xs text-slate-400">AI Productivity Tracker</p>
        </div>
      </div>
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${isActive ? 'bg-white/10 text-white font-medium' : 'text-slate-400 hover:bg-white/5'}`}>
          <Icon size={18} /> {label}
        </NavLink>
      ))}
      <div className="mt-auto pt-4 border-t border-white/10">
        <p className="text-sm px-2">{user?.name}</p>
        <p className="text-xs text-slate-400 px-2">Level {user?.level} · {user?.xp} XP</p>
        <button className="btn btn-ghost mt-2 w-full" onClick={() => { logout(); navigate('/login'); }}><LogOut size={16} /> Logout</button>
      </div>
    </aside>
  );
}
