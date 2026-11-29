import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { studyApi } from '../services/api';

// Deep Focus Mode — Pomodoro. Defaults 25 min focus / 5 min break, customisable.
export default function FocusPage() {
  const [focusMin, setFocusMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [cycles, setCycles] = useState(0);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => { studyApi.focusSessions().then(({ data }) => setHistory(data)).catch(() => {}); }, []);
  useEffect(() => { setSeconds((mode === 'focus' ? focusMin : breakMin) * 60); }, [focusMin, breakMin, mode]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) {
          clearInterval(t);
          if (mode === 'focus') {
            const c = cycles + 1; setCycles(c);
            studyApi.logFocus({ focusMinutes: focusMin, breakMinutes: breakMin, cyclesCompleted: 1 }).then(() => studyApi.focusSessions().then(({ data }) => setHistory(data)));
            alert('Focus session complete. Take a break!');
            setMode('break');
          } else { setMode('focus'); alert('Break over — ready to focus again?'); }
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, mode]);

  const totalToday = history.reduce((a: number, s: any) => a + (s.focusMinutes || 0), 0);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Deep Focus Mode</h1>
      <div className="card text-center max-w-xl mx-auto">
        <p className="text-sm text-slate-400">{mode === 'focus' ? 'Focus time' : 'Break time'} · Cycle {cycles + 1}</p>
        <p className="text-7xl font-mono font-bold my-4">{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</p>
        <div className="flex justify-center gap-2">
          <button className="btn btn-primary" onClick={() => setRunning(!running)}>{running ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Start</>}</button>
          <button className="btn btn-ghost" onClick={() => { setRunning(false); setSeconds(focusMin * 60); setMode('focus'); }}><RotateCcw size={16} /> Reset</button>
        </div>
        <div className="flex gap-3 justify-center mt-4">
          <label className="text-sm">Focus (min) <input className="input w-20" type="number" min={5} max={120} value={focusMin} onChange={e => setFocusMin(Number(e.target.value))} /></label>
          <label className="text-sm">Break (min) <input className="input w-20" type="number" min={1} max={30} value={breakMin} onChange={e => setBreakMin(Number(e.target.value))} /></label>
        </div>
        <p className="text-sm text-slate-400 mt-3">Focus logged so far: {totalToday} minutes across {history.length} sessions. Take breaks — rest is part of the routine.</p>
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Focus history</h2>
        {history.slice(0, 15).map((s: any) => <p key={s._id} className="text-sm py-1 border-b border-white/5">{s.focusMinutes} min focus · {s.date}</p>)}
        {history.length === 0 && <p className="text-sm text-slate-400">No focus sessions yet.</p>}
      </div>
    </div>
  );
}
