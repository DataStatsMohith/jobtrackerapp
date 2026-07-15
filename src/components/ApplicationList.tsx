'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, ChevronDown, Search } from 'lucide-react';
import type { Job, JobStatus } from '@/hooks/useJobTracker';

interface ApplicationListProps {
  jobs: Job[];
  onUpdateStatus: (id: string, status: JobStatus) => void;
}

const STATUS_OPTIONS: JobStatus[] = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

const STATUS_STYLES: Record<JobStatus, string> = {
  Applied: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  Interviewing: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Offer: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Rejected: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
};

export default function ApplicationList({ jobs, onUpdateStatus }: ApplicationListProps) {
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!openId) return;
    const closeDropdown = () => setOpenId(null);
    window.addEventListener('click', closeDropdown);
    return () => window.removeEventListener('click', closeDropdown);
  }, [openId]);

  const filtered = useMemo(() => {
    const sorted = [...jobs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      (job) => job.role.toLowerCase().includes(q) || job.company.toLowerCase().includes(q),
    );
  }, [jobs, query]);

  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5 dark:bg-slate-900 dark:ring-slate-700">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
          <Briefcase className="h-4 w-4 text-indigo-500" />
          Applications
        </h2>
        <span className="text-xs font-semibold text-slate-400">{jobs.length} total</span>
      </div>

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search role or company..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm text-slate-700 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          {jobs.length === 0
            ? 'No applications logged yet. Slide to log your first one!'
            : 'No matches found.'}
        </p>
      ) : (
        <ul className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
          {filtered.map((job) => (
            <li
              key={job.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/60"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {job.role}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {job.company} ·{' '}
                  {new Date(job.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
              </div>

              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpenId(openId === job.id ? null : job.id);
                  }}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[job.status]}`}
                >
                  {job.status}
                  <ChevronDown className="h-3 w-3" />
                </button>

                <AnimatePresence>
                  {openId === job.id && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.95 }}
                      onClick={(event) => event.stopPropagation()}
                      className="absolute right-0 z-20 mt-1.5 w-36 overflow-hidden rounded-xl bg-white py-1 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700"
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            onUpdateStatus(job.id, option);
                            setOpenId(null);
                          }}
                          className={`block w-full px-3 py-2 text-left text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-700 ${
                            option === job.status
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
