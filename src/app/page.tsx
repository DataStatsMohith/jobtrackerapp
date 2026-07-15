'use client';

import { useJobTracker } from '@/hooks/useJobTracker';
import Mascot from '@/components/Mascot';
import MountainTracker from '@/components/MountainTracker';
import SliderLog from '@/components/SliderLog';
import StatsGrid from '@/components/StatsGrid';
import WeeklyChart from '@/components/WeeklyChart';
import ApplicationList from '@/components/ApplicationList';

export default function Home() {
  const { isHydrated, jobs, stats, weeklyDistribution, addJob, updateStatus, mascotEvent } =
    useJobTracker();

  if (!isHydrated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-400 border-t-transparent" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 pb-24 dark:from-slate-950 dark:to-slate-900">
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:pt-10">
        <header className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl dark:text-slate-100">
            🏔️ Peak1000
          </h1>
          <p className="text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
            Climb your way to 1,000 applications.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <div className="flex flex-col items-center gap-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
              <Mascot event={mascotEvent} loggedToday={stats.loggedToday} />
              <SliderLog onAddJob={addJob} />
            </div>
            <MountainTracker total={stats.total} goal={stats.goal} />
          </div>

          <div className="space-y-6 lg:col-span-3">
            <StatsGrid stats={stats} />
            <WeeklyChart data={weeklyDistribution} />
            <ApplicationList jobs={jobs} onUpdateStatus={updateStatus} />
          </div>
        </div>
      </div>
    </main>
  );
}
