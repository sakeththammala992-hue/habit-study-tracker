import { useMemo } from 'react';

// GitHub-style heatmap. `counts` maps YYYY-MM-DD -> completed habits that day.
// Colour intensity is proportional to activity; empty days are faint.
export default function Heatmap({ counts, onSelect, year }: { counts: Record<string, number>; onSelect?: (date: string, count: number) => void; year?: number }) {
  const y = year || new Date().getFullYear();
  const days = useMemo(() => {
    const out: { date: string; count: number }[] = [];
    const d = new Date(Date.UTC(y, 0, 1));
    while (d.getUTCFullYear() === y) {
      const s = d.toISOString().slice(0, 10);
      out.push({ date: s, count: counts[s] || 0 });
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return out;
  }, [counts, y]);

  const color = (c: number) => c === 0 ? 'rgba(255,255,255,0.07)' : c === 1 ? '#166534' : c === 2 ? '#22c55e' : c <= 4 ? '#4ade80' : '#86efac';
  return (
    <div>
      <div className="flex flex-wrap gap-[3px]">
        {days.map(({ date, count }) => (
          <button key={date} title={`${date}: ${count} habit${count === 1 ? '' : 's'} completed`}
            onClick={() => onSelect?.(date, count)}
            className="w-3 h-3 rounded-[3px] hover:ring-1 hover:ring-white" style={{ background: color(count) }} />
        ))}
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-400 mt-2"><span>Less</span>
        {[0, 1, 2, 3, 5].map(c => <span key={c} className="w-3 h-3 rounded-[3px]" style={{ background: color(c) }} />)}
        <span>More</span>
      </div>
    </div>
  );
}
