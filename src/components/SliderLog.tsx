'use client';

import { type FormEvent, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';
import { ChevronsRight, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { JobStatus, NewJobInput } from '@/hooks/useJobTracker';

interface SliderLogProps {
  onAddJob: (input: NewJobInput) => void;
}

const STATUS_OPTIONS: JobStatus[] = ['Applied', 'Interviewing', 'Offer', 'Rejected'];
const SUCCESS_THRESHOLD = 180;

export default function SliderLog({ onAddJob }: SliderLogProps) {
  const x = useMotionValue(0);
  const [isOpen, setIsOpen] = useState(false);
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState<JobStatus>('Applied');
  const [error, setError] = useState<string | null>(null);

  const closeModal = () => {
    setIsOpen(false);
    setRole('');
    setCompany('');
    setStatus('Applied');
    setError(null);
  };

  const handleDragEnd = () => {
    const success = x.get() > SUCCESS_THRESHOLD;
    animate(x, 0, { type: 'spring', stiffness: 400, damping: 40 });
    if (success) setIsOpen(true);
  };

  const fireConfetti = () => {
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b'],
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!role.trim() || !company.trim()) {
      setError('Please fill in both role and company.');
      return;
    }
    onAddJob({ role: role.trim(), company: company.trim(), status });
    fireConfetti();
    closeModal();
  };

  return (
    <>
      <div className="relative mx-auto flex h-14 w-full max-w-[240px] items-center rounded-full bg-slate-100 p-1 shadow-inner ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <span className="pointer-events-none absolute left-16 right-3 text-center text-[11px] font-bold tracking-wide text-slate-400 uppercase dark:text-slate-500">
          Slide to log
        </span>
        <motion.div
          className="z-10 flex h-12 w-12 cursor-grab items-center justify-center rounded-full bg-gradient-to-br from-lime-400 to-green-500 text-white shadow-lg active:cursor-grabbing"
          drag="x"
          dragConstraints={{ left: 0, right: 200 }}
          dragElastic={0.1}
          dragMomentum={false}
          style={{ x }}
          onDragEnd={handleDragEnd}
          whileTap={{ scale: 1.05 }}
        >
          <ChevronsRight className="h-6 w-6" />
        </motion.div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ y: 60, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl dark:bg-slate-900"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Log an application</h3>
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Role
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(event) => setRole(event.target.value)}
                    placeholder="e.g. Frontend Engineer"
                    autoFocus
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Company
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value as JobStatus)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                {error && <p className="text-xs font-medium text-red-500">{error}</p>}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-lime-400 to-green-500 py-3 text-sm font-bold text-white shadow-md transition active:scale-[0.98]"
                >
                  Log Application
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
