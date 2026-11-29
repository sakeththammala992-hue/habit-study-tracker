import { useEffect, useState } from 'react';
import { dataApi } from '../services/api';
import Heatmap from '../components/Heatmap';
import { todayStr } from '../utils/helpers';

export default function CalendarPage() {
  const year = new Date().getFullYear();
  const [data, setData] = useState<any>(null);
  const [selected, setSelected] = useState<{ date: string; count: number } | null>(null);
  const [detail, setDetail] = useState<any[]>([]);

  useEffect(() => { dataApi.heatmap(year).then(({ data }) => setData(data)); }, [year]);

  const select = async (date: string, count: number) => {
    setSelected({ date, count });
    const { data } = await dataApi.timeline({ from: date, to: date });
    setDetail(data);
  };

  const activeDays = data ? Object.keys(data.counts || {}).length : 0;
  const total = data ? Object.values(data.counts || {}).reduce((a: number, c: any) => a + c, 0) : 0;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Activity Calendar — {year}</h1>
      <div className="card">
        <p className="text-sm text-slate-400 mb-3">{activeDays} active days · {total} habit completions this year. Click any day for details.</p>
        <Heatmap counts={data?.counts || {}} year={year} onSelect={select} />
      </div>
      {selected && (
        <div className="card">
          <h2 className="font-semibold">{selected.date} — {selected.count} habit{selected.count === 1 ? '' : 's'} completed</h2>
          {detail.length === 0 ? <p className="text-sm text-slate-400">Nothing logged on this day.</p> :
            detail.map((d: any, i: number) => <p key={i} className="text-sm py-1">{d.title} ({d.type})</p>)}
          {data?.studyMinutes?.[selected.date] ? <p className="text-sm">Study: {data.studyMinutes[selected.date]} minutes</p> : null}
        </div>
      )}
    </div>
  );
}

export function TimelinePage() {
  const [items, setItems] = useState<any[]>([]);
  const [category, setCategory] = useState('');
  useEffect(() => { dataApi.timeline({ category: category || undefined }).then(({ data }) => setItems(data)); }, [category]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Personal Life Timeline</h1>
      <select className="input w-64" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All categories</option>
        <option>Health and Fitness</option><option>Education and Study</option><option>Personal Development</option>
        <option>Productivity</option><option>Reading</option><option>Technology and Coding</option>
        <option>Sleep and Wellness</option><option>Career Development</option><option>Other</option>
      </select>
      <div className="card">
        {items.length === 0 ? <p className="text-sm text-slate-400">Nothing logged yet — complete a habit or study session and it will appear here.</p> :
          items.map((it: any, i: number) => <p key={i} className="text-sm py-2 border-b border-white/5"><b>{it.date}</b> · {it.title} <span className="text-slate-400">({it.type}{it.category ? ` · ${it.category}` : ''})</span></p>)}
      </div>
    </div>
  );
}
