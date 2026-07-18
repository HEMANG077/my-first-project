"use client"

import { FlameIcon } from "lucide-react";

interface Activity {
  day: string;
  completed: boolean;
}

interface StreakTrackerProps {
  weeklyActivity: Activity[];
  currentStreak: number;
  bestStreak: number;
}

export default function StreakTracker({ weeklyActivity, currentStreak, bestStreak }: StreakTrackerProps) {
  return (
    <section className="rounded-2xl p-6 bg-white/90 dark:bg-neutral-900/70 border border-neutral-200/40 dark:border-neutral-800/40 shadow-lg flex flex-col justify-between h-full">
      <div className="flex justify-between items-center pb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-orange-50 dark:bg-orange-950/50 rounded-lg text-orange-500 dark:text-orange-400">
            <FlameIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-semibold tracking-tight text-lg">Streak Tracker</h2>
            <p className="text-sm text-black dark:text-white">Your daily consistency</p>
          </div>
        </div>

        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-sm ${
          currentStreak > 0
            ? "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400"
            : "bg-neutral-100 text-black dark:bg-neutral-800 dark:text-white"
        }`}>
          <span>{currentStreak} Days</span>
        </div>
      </div>

      <div className="flex justify-between items-center mt-6">
        {weeklyActivity.map((day, index) => (
          <div key={index} className="flex flex-col items-center gap-2">
            <span className="text-xs font-semibold text-black dark:text-white">{day.day}</span>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              day.completed
                ? "bg-orange-500 text-white shadow-sm shadow-orange-500/20"
                : "border-2 border-dashed text-neutral-300 dark:text-neutral-600 border-neutral-300 dark:border-neutral-700"
            }`}>
              {day.completed ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-3 h-3 fill-current opacity-30" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /></svg>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="text-xs mt-6 pt-4 border-t text-center border-neutral-200/50 dark:border-neutral-800/50 text-black dark:text-white">
        {bestStreak > 0 ? (
          <>
            Personal Best: <span className="font-semibold text-neutral-900 dark:text-neutral-100">{bestStreak} {bestStreak === 1 ? "day" : "days"}</span>
          </>
        ) : (
          <span>Log a workout today to start your streak</span>
        )}
      </div>
    </section>
  );
}
