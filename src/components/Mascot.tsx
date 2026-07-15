'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MascotEvent } from '@/hooks/useJobTracker';

interface MascotProps {
  event: MascotEvent;
  loggedToday: boolean;
}

const IDLE_FACES = ['🥱', '🤔'];
const CELEBRATE_FACES = ['🤩', '🎉'];
const SUPPORT_FACES = ['🫡', '💪'];

const CHEERS = [
  "Nice! Logged and locked in.",
  "That's the spirit! Keep the streak alive.",
  'Another step up the mountain!',
  "You're on fire! Keep climbing.",
];

const ENCOURAGEMENTS = [
  "Every 'No' brings us closer to the right 'Yes'! Let's climb higher!",
  'Rejections are just redirections. Keep going!',
  "That's one more data point on the way to the summit.",
  'Shake it off, champ. The next one could be it!',
  'Setbacks are just setups for comebacks. Onward!',
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

interface TransientState {
  mode: 'celebrate' | 'support';
  face: string;
  message: string;
}

export default function Mascot({ event, loggedToday }: MascotProps) {
  const [transient, setTransient] = useState<TransientState | null>(null);
  const [lastNonce, setLastNonce] = useState(event.nonce);

  if (event.nonce !== lastNonce) {
    setLastNonce(event.nonce);
    if (event.type === 'idle') {
      setTransient(null);
    } else {
      const mode = event.type === 'log' ? 'celebrate' : 'support';
      setTransient({
        mode,
        face: event.type === 'log' ? pickRandom(CELEBRATE_FACES) : pickRandom(SUPPORT_FACES),
        message: event.type === 'log' ? pickRandom(CHEERS) : pickRandom(ENCOURAGEMENTS),
      });
    }
  }

  useEffect(() => {
    if (!transient) return;
    const timer = setTimeout(() => setTransient(null), 2600);
    return () => clearTimeout(timer);
  }, [transient]);

  const idleFace = useMemo(() => (loggedToday ? '😊' : pickRandom(IDLE_FACES)), [loggedToday]);

  const face = transient?.face ?? idleFace;
  const mode = transient?.mode ?? 'idle';
  const message = transient?.message ?? null;

  const idleAnimation =
    mode === 'support'
      ? { y: [0, -6, 0, -6, 0] }
      : { y: [0, -10, 0], scale: [1, 1.03, 1] };

  return (
    <div className="relative flex flex-col items-center pt-14">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.9 }}
            className="absolute top-0 z-10 max-w-[240px] rounded-2xl bg-white px-3 py-2 text-center text-xs font-semibold text-slate-700 shadow-lg ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700"
          >
            {message}
            <div className="absolute left-1/2 top-full h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        key={transient ? event.nonce : 'idle'}
        animate={mode === 'celebrate' ? { scale: [1, 1.35, 1], rotate: [0, 18, -18, 0] } : idleAnimation}
        transition={
          mode === 'celebrate'
            ? { duration: 0.7, ease: 'easeInOut' }
            : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
        }
        className={`flex h-24 w-24 items-center justify-center rounded-full text-4xl shadow-xl ring-4 ring-white sm:h-28 sm:w-28 sm:text-5xl dark:ring-slate-900 ${
          mode === 'celebrate'
            ? 'bg-gradient-to-br from-amber-300 to-orange-400'
            : mode === 'support'
              ? 'bg-gradient-to-br from-sky-300 to-blue-400'
              : 'bg-gradient-to-br from-lime-300 to-green-400'
        }`}
      >
        {face}
      </motion.div>
    </div>
  );
}
