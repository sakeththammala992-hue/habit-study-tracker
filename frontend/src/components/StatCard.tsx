import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, sub, color = 'var(--accent)' }: { icon: LucideIcon; label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">{label}</span>
        <span className="p-2 rounded-xl" style={{ background: `${color}22`, color }}><Icon size={18} /></span>
      </div>
      <p className="text-2xl font-bold mt-1">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </motion.div>
  );
}
