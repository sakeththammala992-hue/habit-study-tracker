import { useEffect, useState } from 'react';
import { Send, Bot } from 'lucide-react';
import { dataApi } from '../services/api';

export default function CoachPage() {
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [predictions, setPredictions] = useState<any>(null);
  const [source, setSource] = useState('');

  useEffect(() => {
    dataApi.recommendations().then(({ data }) => setRecommendations(data.recommendations || []));
    dataApi.predictions().then(({ data }) => setPredictions(data));
  }, []);

  const ask = async (q: string) => {
    if (!q.trim()) return;
    setMessages(m => [...m, { role: 'user', text: q }]);
    setInput('');
    const { data } = await dataApi.coachChat(q);
    setSource(data.source);
    setMessages(m => [...m, { role: 'assistant', text: data.answer }]);
  };

  const suggestions = [
    'How productive was I this week?',
    'Which habits am I missing?',
    'How many hours did I study this month?',
    'What is my current longest streak?',
    'Which day was my most productive?',
    'How can I improve my consistency?',
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Bot /> AI Habit Coach</h1>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-2">Chat with your productivity data</h2>
          <div className="h-72 overflow-y-auto space-y-2 mb-3">
            {messages.length === 0 && <p className="text-sm text-slate-400">Ask anything about your real logged data — the coach answers from your stored habits, study and focus sessions.</p>}
            {messages.map((m, i) => <p key={i} className={`text-sm p-2 rounded-xl ${m.role === 'user' ? 'bg-white/10 ml-8' : 'bg-[var(--accent)]/10 mr-8'}`}>{m.text}</p>)}
          </div>
          <div className="flex gap-2">
            <input className="input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') ask(input); }} placeholder="Ask about your week…" />
            <button className="btn btn-primary" onClick={() => ask(input)}><Send size={16} /></button>
          </div>
          {source && <p className="text-xs text-slate-400 mt-2">Answered from your data · source: {source === 'ai' ? 'AI model' : 'local data engine'}</p>}
          <div className="flex flex-wrap gap-2 mt-3">{suggestions.map(s => <button key={s} className="btn btn-ghost text-xs" onClick={() => ask(s)}>{s}</button>)}</div>
        </div>
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-semibold mb-2">AI Recommendations</h2>
            {recommendations.map((r, i) => <p key={i} className="text-sm py-1">• {r}</p>)}
          </div>
          <div className="card">
            <h2 className="font-semibold mb-2">Productivity Prediction <span className="text-xs text-amber-400">— estimate</span></h2>
            {predictions ? <>
              <p className="text-sm">{predictions.suggestion}</p>
              <p className="text-sm mt-1">Most productive day: <b>{predictions.mostProductiveDay || '—'}</b></p>
              <p className="text-sm">Predicted weekly completion: <b>{predictions.predictedWeeklyPercent}%</b></p>
              <p className="text-xs text-slate-400 mt-2">{predictions.note}</p>
            </> : <p className="text-sm text-slate-400">Loading…</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
