"use client"

import { Check } from "lucide-react";

interface MuscleGroup {
  id: string;
  name: string;
  completed: boolean;
}

interface SetDetail {
  setNumber: number;
  reps: number;
  weight: string;
}

interface SavedExercise {
  name: string;
  sets: SetDetail[];
}

interface MuscleSelectionProps {
  muscles: MuscleGroup[];
  myExercises: Record<string, SavedExercise[]>;
  onSelectMuscle: (muscle: MuscleGroup) => void;
  onToggleMuscle: (id: string) => void;
}

export default function MuscleSelection({
  muscles,
  myExercises,
  onSelectMuscle,
  onToggleMuscle,
}: MuscleSelectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-bold tracking-tight text-2xl drop-shadow-sm">Your Progress</h2>
        <p className="text-lg mt-1 text-black dark:text-white drop-shadow-sm">Which muscle did you train today?</p>
      </div>

      <div className="rounded-xl border p-6 shadow-xl bg-white/90 dark:bg-neutral-900/70 border-neutral-200/50 dark:border-neutral-800/50">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {muscles.map((muscle) => {
            const hasExercises = (myExercises[muscle.id] || []).length > 0;
            return (
              <div key={muscle.id} className="relative group">
                <button
                  onClick={() => onSelectMuscle(muscle)}
                  className={`w-full aspect-square flex flex-col items-center justify-center rounded-xl border p-4 text-center transition-colors active:scale-95 ${
                    muscle.completed
                      ? "bg-[#007eff]/10 border-[#007eff] text-[#007eff] dark:bg-[#007eff]/20 dark:text-blue-400 shadow-md"
                      : "bg-white/85 border-neutral-200/60 text-black hover:bg-white dark:bg-neutral-800/70 dark:border-neutral-700/60 dark:text-white dark:hover:bg-neutral-800/90"
                  }`}
                >
                  <span className="font-bold text-base">{muscle.name}</span>
                  {hasExercises && (
                    <span className="text-[10px] font-extrabold tracking-wider uppercase bg-[#007eff] text-white dark:bg-blue-500 px-2 py-0.5 rounded-full mt-2 shadow-sm">
                      {myExercises[muscle.id].length} Added
                    </span>
                  )}
                </button>

                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMuscle(muscle.id);
                  }}
                  className={`absolute top-2 right-2 w-5 h-5 rounded-full border cursor-pointer flex items-center justify-center transition-colors ${
                    muscle.completed
                      ? "bg-[#007eff] border-[#007eff] text-white"
                      : "bg-white border-2 border-neutral-400 dark:bg-neutral-800 dark:border-neutral-500"
                  }`}
                >
                  {muscle.completed && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}