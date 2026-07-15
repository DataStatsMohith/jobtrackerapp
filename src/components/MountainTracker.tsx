'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { MountainSnow } from 'lucide-react';
import peakIcon from '@/app/icon.png';

interface MountainTrackerProps {
  total: number;
  goal: number;
}

export default function MountainTracker({ total, goal }: MountainTrackerProps) {
  const percent = Math.min((total / goal) * 100, 100);
  const remaining = Math.max(goal - total, 0);

  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6 dark:bg-slate-900 dark:ring-slate-700">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
          <MountainSnow className="h-4 w-4 text-emerald-600" />
          Summit Progress
        </h2>
        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
          {percent.toFixed(1)}%
        </span>
      </div>

      <div className="relative h-56 w-full overflow-hidden rounded-2xl bg-gradient-to-b from-sky-200 via-sky-50 to-emerald-50 sm:h-64 dark:from-slate-700 dark:via-slate-800 dark:to-slate-800">
        <div className="absolute top-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold whitespace-nowrap text-slate-600 shadow dark:bg-slate-900/80 dark:text-slate-200">
          🚩 1,000 Milestone
        </div>

        {percent >= 100 && (
          <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -12 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            className="absolute top-2 right-2 z-10"
          >
            <motion.div
              animate={{
                boxShadow: ['0 0 0 0 rgba(251,191,36,0.6)', '0 0 0 8px rgba(251,191,36,0)'],
              }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              className="rounded-xl ring-2 ring-amber-300"
            >
              <Image
                src={peakIcon}
                alt="Summit reached"
                width={40}
                height={40}
                className="rounded-xl shadow-lg"
              />
            </motion.div>
          </motion.div>
        )}

        <div
          className="absolute bottom-0 left-1/2 h-[85%] w-[92%] -translate-x-1/2 bg-gradient-to-t from-slate-500 via-emerald-600 to-slate-200 dark:from-slate-900 dark:via-emerald-800 dark:to-slate-400"
          style={{ clipPath: 'polygon(50% 0%, 92% 100%, 8% 100%)' }}
        />
        <div
          className="absolute bottom-0 left-1/2 h-[56%] w-[58%] -translate-x-1/2 bg-gradient-to-t from-emerald-800 via-emerald-600 to-emerald-400 opacity-90"
          style={{ clipPath: 'polygon(50% 0%, 85% 100%, 15% 100%)' }}
        />

        <motion.div
          className="absolute left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
          initial={{ bottom: '8%' }}
          animate={{ bottom: `${8 + percent * 0.78}%` }}
          transition={{ type: 'spring', stiffness: 60, damping: 14 }}
        >
          <span className="text-2xl drop-shadow-md sm:text-3xl">🧗</span>
        </motion.div>

        <div className="absolute bottom-0 left-0 h-3 w-full bg-emerald-900/70 dark:bg-slate-950/70" />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 sm:text-sm dark:bg-slate-800 dark:text-slate-300">
        <span>Climbed {total.toLocaleString()} steps 🥾</span>
        <span>{remaining.toLocaleString()} steps left to the summit!</span>
      </div>
    </div>
  );
}
