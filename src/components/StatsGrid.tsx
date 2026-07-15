'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Crown, Flame, Target, XCircle } from 'lucide-react';
import type { JobTrackerStats } from '@/hooks/useJobTracker';

interface StatsGridProps {
  stats: JobTrackerStats;
}

export default function StatsGrid({ stats }: StatsGridProps) {
  const percent = Math.min((stats.total / stats.goal) * 100, 100);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5 dark:bg-slate-900 dark:ring-slate-700">
        <div className="mb-2 flex items-center justify-between text-sm font-bold text-slate-700 dark:text-slate-200">
          <span className="flex items-center gap-1.5">
            <Target className="h-4 w-4 text-blue-500" />
            Milestone Progress
          </span>
          <span>
            {stats.total.toLocaleString()} / {stats.goal.toLocaleString()}
          </span>
        </div>
        <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 to-lime-400"
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ type: 'spring', stiffness: 50, damping: 16 }}
          />
        </div>
        <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          {stats.remaining.toLocaleString()} applications remaining to the 1,000 goal
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          icon={<Flame className="h-5 w-5 text-orange-500" />}
          label="Day Streak"
          value={`${stats.currentStreak}`}
          sub={stats.currentStreak > 0 ? 'Keep it going!' : 'Log today to start!'}
          accent="from-orange-50 to-amber-50 dark:from-orange-950/40 dark:to-amber-950/30"
        />
        <StatCard
          icon={<Crown className="h-5 w-5 text-yellow-500" />}
          label="Longest Streak"
          value={`${stats.longestStreak}`}
          sub={`${stats.totalActiveDays} active days total`}
          accent="from-yellow-50 to-amber-50 dark:from-yellow-950/40 dark:to-amber-950/30"
        />
        <StatCard
          icon={<XCircle className="h-5 w-5 text-rose-500" />}
          label="Rejections"
          value={`${stats.rejected}`}
          sub={`${stats.rejectedPercent.toFixed(1)}% of total`}
          accent="from-rose-50 to-red-50 dark:from-rose-950/40 dark:to-red-950/30"
          className="col-span-2 sm:col-span-1"
        />
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  sub: string;
  accent: string;
  className?: string;
}

function StatCard({ icon, label, value, sub, accent, className }: StatCardProps) {
  return (
    <div
      className={`rounded-2xl bg-gradient-to-br ${accent} p-3.5 shadow-sm ring-1 ring-slate-200/70 dark:ring-slate-700/60 ${className ?? ''}`}
    >
      <div className="mb-1 flex items-center gap-1.5">
        {icon}
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{label}</span>
      </div>
      <div className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{value}</div>
      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{sub}</div>
    </div>
  );
}
