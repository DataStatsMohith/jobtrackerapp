'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';

export type JobStatus = 'Applied' | 'Interviewing' | 'Offer' | 'Rejected';

export interface Job {
  id: string;
  role: string;
  company: string;
  status: JobStatus;
  createdAt: string;
}

export interface NewJobInput {
  role: string;
  company: string;
  status: JobStatus;
}

export interface DayCount {
  label: string;
  dateKey: string;
  count: number;
  isToday: boolean;
}

export type MascotEvent =
  | { type: 'idle'; nonce: number }
  | { type: 'log'; nonce: number }
  | { type: 'rejected'; nonce: number };

export interface JobTrackerStats {
  total: number;
  goal: number;
  remaining: number;
  rejected: number;
  rejectedPercent: number;
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  loggedToday: boolean;
}

const STORAGE_KEY = 'peak1000:jobs';
const GOAL = 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function dateKeyFromDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function toDateKey(iso: string): string {
  return dateKeyFromDate(new Date(iso));
}

function addDays(d: Date, n: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadStoredJobs(): Job[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Job[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function subscribeNever() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function useJobTracker() {
  const [jobs, setJobs] = useState<Job[]>(loadStoredJobs);
  const isHydrated = useSyncExternalStore(subscribeNever, getClientSnapshot, getServerSnapshot);
  const [mascotEvent, setMascotEvent] = useState<MascotEvent>({ type: 'idle', nonce: 0 });

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch {
      // storage unavailable (e.g. private browsing quota); ignore
    }
  }, [jobs, isHydrated]);

  const addJob = useCallback((input: NewJobInput) => {
    const job: Job = {
      id: createId(),
      role: input.role.trim(),
      company: input.company.trim(),
      status: input.status,
      createdAt: new Date().toISOString(),
    };
    setJobs((prev) => [job, ...prev]);
    setMascotEvent({ type: job.status === 'Rejected' ? 'rejected' : 'log', nonce: Date.now() });
  }, []);

  const updateStatus = useCallback((id: string, status: JobStatus) => {
    setJobs((prev) => prev.map((job) => (job.id === id ? { ...job, status } : job)));
    if (status === 'Rejected') {
      setMascotEvent({ type: 'rejected', nonce: Date.now() });
    }
  }, []);

  const deleteJob = useCallback((id: string) => {
    setJobs((prev) => prev.filter((job) => job.id !== id));
  }, []);

  const stats = useMemo<JobTrackerStats>(() => {
    const total = jobs.length;
    const remaining = Math.max(GOAL - total, 0);
    const rejected = jobs.filter((job) => job.status === 'Rejected').length;
    const rejectedPercent = total > 0 ? (rejected / total) * 100 : 0;

    const activeDays = new Set(jobs.map((job) => toDateKey(job.createdAt)));
    const totalActiveDays = activeDays.size;

    let currentStreak = 0;
    let cursor = new Date();
    while (activeDays.has(dateKeyFromDate(cursor))) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }

    const sortedDays = Array.from(activeDays).sort();
    let longestStreak = 0;
    let run = 0;
    let prevTime: number | null = null;
    for (const key of sortedDays) {
      const [year, month, day] = key.split('-').map(Number);
      const time = new Date(year, month - 1, day).getTime();
      run = prevTime !== null && time - prevTime === DAY_MS ? run + 1 : 1;
      longestStreak = Math.max(longestStreak, run);
      prevTime = time;
    }

    const loggedToday = activeDays.has(dateKeyFromDate(new Date()));

    return {
      total,
      goal: GOAL,
      remaining,
      rejected,
      rejectedPercent,
      currentStreak,
      longestStreak,
      totalActiveDays,
      loggedToday,
    };
  }, [jobs]);

  const weeklyDistribution = useMemo<DayCount[]>(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = addDays(today, diffToMonday);

    const counts = new Map<string, number>();
    for (const job of jobs) {
      const key = toDateKey(job.createdAt);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const todayKey = dateKeyFromDate(today);

    return labels.map((label, index) => {
      const dateKey = dateKeyFromDate(addDays(monday, index));
      return {
        label,
        dateKey,
        count: counts.get(dateKey) ?? 0,
        isToday: dateKey === todayKey,
      };
    });
  }, [jobs]);

  return {
    jobs,
    isHydrated,
    addJob,
    updateStatus,
    deleteJob,
    stats,
    weeklyDistribution,
    mascotEvent,
  };
}

export type UseJobTrackerReturn = ReturnType<typeof useJobTracker>;
