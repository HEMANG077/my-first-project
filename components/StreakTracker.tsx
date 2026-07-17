import { FlameIcon ,History ,Dumbbell} from 'lucide-react'
import React, { useState } from 'react'
interface SetDetail {
  setNumber: number;
  reps: number;
  weight: string;
}
interface SavedExercise {
  name: string;
  sets: SetDetail[];
}
interface Activity {
  day: string;
  completed: boolean;
}


const StreakTracker = () => {
    
    const [yesterdayWorkout, setYesterdayWorkout] = useState<{ muscle: string; exercises: SavedExercise[] } | null>(null);
    const [weeklyActivity, setWeeklyActivity] = useState<Activity[]>([
        { day: "M", completed: false },
        { day: "T", completed: false },
        { day: "W", completed: false },
        { day: "Th", completed: false },
        { day: "F", completed: false },
        { day: "Sa", completed: false },
        { day: "S", completed: false },
      ]);
    const completedDaysCount = weeklyActivity.filter(item => item.completed).length;
    const daysOffCount = weeklyActivity.filter(item => !item.completed).length;
    const currentStreak = daysOffCount > 2 ? 0 : completedDaysCount;
  return (
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                <section className="rounded-2xl p-6 bg-white/70 dark:bg-neutral-900/40 border border-neutral-200/40 dark:border-neutral-800/40 shadow-lg backdrop-blur-md flex flex-col justify-between h-full">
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

                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-sm transition-colors ${
                      currentStreak > 0
                        ? "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400"
                        : "bg-neutral-100 text-black dark:bg-neutral-800 dark:text-white"
                    }`}>
                      <span>{currentStreak} Days</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-6">
                    {weeklyActivity?.map((test, index) => (
                      <div key={index} className="flex flex-col items-center gap-2">
                        <span className="text-xs font-semibold text-black dark:text-white">
                          {test.day}
                        </span>
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                          test.completed
                            ? "bg-orange-500 text-white shadow-sm shadow-orange-500/20"
                            : "border-2 border-dashed text-neutral-300 dark:text-neutral-600 border-neutral-300 dark:border-neutral-700"
                        }`}>
                          {test.completed ? (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-3 h-3 fill-current opacity-30" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/></svg>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs mt-6 pt-4 border-t text-center border-neutral-200/50 dark:border-neutral-800/50 text-black dark:text-white">
                    Personal Best: <span className="font-semibold text-neutral-900 dark:text-neutral-100">14 days</span>
                  </div>
                </section>

                <section className="rounded-2xl p-6 bg-white/70 dark:bg-neutral-900/40 border border-neutral-200/40 dark:border-neutral-800/40 shadow-lg backdrop-blur-md flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-1.5 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-[#007eff] dark:text-blue-400">
                        <History className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-sm tracking-tight text-black dark:text-white uppercase">Yesterday's Activity</h3>
                    </div>

                    {yesterdayWorkout ? (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-black tracking-tight text-neutral-900 dark:text-white">
                            {yesterdayWorkout.muscle} Day
                          </span>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                            Completed
                          </span>
                        </div>

                        <div className="flex flex-col gap-2 max-h-[140px] overflow-y-auto pr-1">
                          {yesterdayWorkout.exercises.map((exc, idx) => (
                            <div key={idx} className="bg-white/40 dark:bg-neutral-950/40 border border-neutral-200/50 dark:border-neutral-800/60 p-2 rounded-xl flex flex-col gap-1.5">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-800 dark:text-neutral-200">
                                <Dumbbell className="w-3 h-3 text-[#007eff]" />
                                <span>{exc.name}</span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {exc.sets.map((set) => (
                                  <span key={set.setNumber} className="text-[9px] bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-1.5 py-0.5 rounded font-mono text-black dark:text-white">
                                    S{set.setNumber}: <strong className="text-[#007eff] font-bold">{set.reps}</strong>×{set.weight}kg
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-6 text-center">
                        <span className="text-sm font-semibold text-black dark:text-white italic">
                          Rest Day Taken
                        </span>
                        <p className="text-xs text-black dark:text-white mt-1">Muscle tissue repaired & recovered</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-neutral-200/50 dark:border-neutral-800/50 flex items-center justify-between text-xs text-black dark:text-white">
                    <span>Volume Logged</span>
                    <span className="font-mono font-bold text-neutral-700 dark:text-neutral-200">
                      {yesterdayWorkout ? `${yesterdayWorkout.exercises.reduce((total, e) => total + e.sets.length, 0)} Total Sets` : "0 Sets"}
                    </span>
                  </div>
                </section>
              </div>
  )
}

export default StreakTracker
