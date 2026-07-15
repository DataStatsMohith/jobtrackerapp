'use client';

import { motion } from 'framer-motion';
import type { DayCount } from '@/hooks/useJobTracker';

interface WeeklyChartProps {
  data: DayCount[];
}

export default function WeeklyChart({ data }: WeeklyChartProps) {
  const max = Math.max(1, ...data.map((day) => day.count));

  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5 dark:bg-slate-900 dark:ring-slate-700">
      <h2 className="mb-3 text-sm font-bold text-slate-700 dark:text-slate-200">This Week</h2>
      <div className="flex items-end justify-between gap-2">
        {data.map((day) => {
          const heightPercent = day.count === 0 ? 6 : Math.max(15, (day.count / max) * 100);
          return (
            <div key={day.dateKey} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="h-3 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                {day.count > 0 ? day.count : ''}
              </span>
              <div className="flex h-24 w-full items-end overflow-hidden rounded-md bg-slate-50 dark:bg-slate-800/60">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPercent}%` }}
                  transition={{ type: 'spring', stiffness: 80, damping: 16 }}
                  className={`w-full rounded-t-md ${
                    day.isToday
                      ? 'bg-gradient-to-t from-emerald-500 to-lime-400'
                      : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                />
              </div>
              <span
                className={`text-[11px] font-bold ${
                  day.isToday ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
