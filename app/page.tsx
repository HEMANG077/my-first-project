"use client"

import { useUser, Show, SignInButton, SignUpButton, SignOutButton } from "@clerk/nextjs";
import {
  MoonIcon, SunIcon, X, Plus, Minus, Check, Save, History, Dumbbell,
  Trash2, FlameIcon, ChevronLeft, ChevronRight, Calendar as CalendarIcon,
  Trophy, Droplet, TrendingUp, TrendingDown, Target, Scale, LogOut, RotateCcw, Settings, Menu
} from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Sidebar from "./common/sidebar";
import StreakTracker from "@/components/StreakTracker";
import MuscleSelection from "@/components/MuscleSelection";

const YOUR_BACKGROUND_IMAGE_URL = "/bg-blend-multiply.jpg";

interface Activity {
  day: string;
  completed: boolean;
}

interface MuscleGroup {
  id: string;
  name: string;
  completed: boolean;
}

interface Exercise {
  id: string;
  name: string;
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

interface WeightEntry {
  date: string;
  weight: number;
}

interface UserProfile {
  displayName: string;
  heightCm: number;
  startingWeightKg: number;
}

// Format: "YYYY-MM-DD" -> Array of muscle IDs trained
type HistoricalLog = Record<string, string[]>;

const EXERCISE_DATABASE: Record<string, Exercise[]> = {
  chest: [
    { id: "c1", name: "Incline Dumbbell Press" },
    { id: "c2", name: "Flat Barbell Bench Press" },
    { id: "c3", name: "Cable Crossover" },
    { id: "c4", name: "Chest Dips" },
    { id: "c5", name: "Decline Bench Press" },
    { id: "c6", name: "Dumbbell Flyes" },
    { id: "c7", name: "Push-Ups" },
    { id: "c8", name: "Machine Chest Press" }
  ],
  back: [
    { id: "b1", name: "Barbell Rows" },
    { id: "b2", name: "Lat Pulldowns" },
    { id: "b3", name: "Deadlifts" },
    { id: "b4", name: "Pull-Ups / Chin-Ups" },
    { id: "b5", name: "Seated Cable Rows" },
    { id: "b6", name: "Single-Arm Dumbbell Row" },
    { id: "b7", name: "T-Bar Row" },
    { id: "b8", name: "Hyperextensions" }
  ],
  shoulder: [
    { id: "s1", name: "Overhead Barbell Press" },
    { id: "s2", name: "Dumbbell Lateral Raises" },
    { id: "s3", name: "Seated Dumbbell Shoulder Press" },
    { id: "s4", name: "Rear Delt Face Pulls" },
    { id: "s5", name: "Front Dumbbell Raises" },
    { id: "s6", name: "Barbell Shrugs" },
    { id: "s7", name: "Reverse Pec Deck Flye" }
  ],
  legs: [
    { id: "l1", name: "Barbell Back Squats" },
    { id: "l2", name: "Romanian Deadlifts" },
    { id: "l3", name: "Leg Press" },
    { id: "l4", name: "Walking Lunges" },
    { id: "l5", name: "Leg Extensions" },
    { id: "l6", name: "Seated Hamstring Curls" },
    { id: "l7", name: "Standing Calf Raises" },
    { id: "l8", name: "Bulgarian Split Squats" }
  ],
  bicep: [
    { id: "bi1", name: "Incline Dumbbell Curls" },
    { id: "bi2", name: "Hammer Curls" },
    { id: "bi3", name: "Barbell Bicep Curls" },
    { id: "bi4", name: "Preacher Curls" },
    { id: "bi5", name: "Cable Concentration Curls" },
    { id: "bi6", name: "EZ-Bar 21s" }
  ],
  triceps: [
    { id: "t1", name: "Tricep Rope Pushdowns" },
    { id: "t2", name: "Skull Crushers" },
    { id: "t3", name: "Overhead Dumbbell Extension" },
    { id: "t4", name: "Close-Grip Bench Press" },
    { id: "t5", name: "Diamond Push-Ups" },
    { id: "t6", name: "Weighted Bench Dips" }
  ],
  abs: [
    { id: "a1", name: "Hanging Leg Raises" },
    { id: "a2", name: "Cable Crunches" },
    { id: "a3", name: "Plank" },
    { id: "a4", name: "Weighted Sit-Ups" },
    { id: "a5", name: "Russian Twists" },
    { id: "a6", name: "Bicycle Crunches" },
    { id: "a7", name: "Ab Wheel Rollout" },
    { id: "a8", name: "Toes to Bar" }
  ],
};

const MUSCLE_COLOR_MAP: Record<string, string> = {
  chest: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400",
  back: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400",
  shoulder: "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:bg-purple-500/20 dark:text-purple-400",
  legs: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400",
  bicep: "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:bg-rose-500/20 dark:text-rose-400",
  triceps: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20 dark:bg-cyan-500/20 dark:text-cyan-400",
  abs: "bg-lime-500/10 text-lime-600 border-lime-500/20 dark:bg-lime-500/20 dark:text-lime-400",
};

const WATER_TARGET_GLASSES = 8;

// Shared full-screen filtered background + tint, used by every top-level screen
// (auth, loading, onboarding, dashboard) instead of repeating this markup 4x.
function BackgroundLayer({ isDarkMode }: { isDarkMode: boolean }) {
  return (
    <>
      <div
        style={{ backgroundImage: `url('${YOUR_BACKGROUND_IMAGE_URL}')` }}
        className={`absolute -inset-8 bg-cover bg-center bg-no-repeat z-0 blur-sm ${
          isDarkMode ? "grayscale brightness-[0.55] contrast-[1.2]" : "grayscale brightness-[0.7] contrast-[1.05]"
        }`}
      />
      <div className={`absolute inset-0 z-10 ${isDarkMode ? "bg-neutral-950/55" : "bg-white/35"}`} />
    </>
  );
}

// Shared floating dark-mode toggle pill, used on the auth screen and dashboard.
function DarkModeToggle({ isDarkMode, onToggle }: { isDarkMode: boolean; onToggle: () => void }) {
  return (
    <div className="fixed bottom-6 right-6 flex items-center gap-2 z-50 bg-white/95 dark:bg-neutral-900/95 px-3 py-2 rounded-full border shadow-lg">
      <button onClick={onToggle} className={`w-11 h-6 flex items-center rounded-full p-0.5 ${isDarkMode ? "bg-[#007eff]" : "bg-neutral-300"}`}>
        <div className={`bg-white w-5 h-5 rounded-full shadow-md flex items-center justify-center transition-transform duration-200 ${isDarkMode ? "translate-x-5" : "translate-x-0"}`}>
          {isDarkMode ? <MoonIcon className="w-3.5 h-3.5 text-blue-600" /> : <SunIcon className="w-3.5 h-3.5 text-neutral-400" />}
        </div>
      </button>
    </div>
  );
}

export default function Page() {
  const { user, isLoaded } = useUser();
  const hasHydrated = useRef(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<"home" | "workouts" | "health">("home");
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);

  const [configuringExerciseId, setConfiguringExerciseId] = useState<string | null>(null);
  const [setCountInput, setSetCountInput] = useState<string>("3");
  const [tempSetsDetails, setTempSetsDetails] = useState<SetDetail[]>([]);
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [customExerciseName, setCustomExerciseName] = useState<string>("");

  // Calendar Navigation States
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  // Historical calendar tracking data log
  const [workoutHistoryLog, setWorkoutHistoryLog] = useState<HistoricalLog>({});

  const [myExercises, setMyExercises] = useState<Record<string, SavedExercise[]>>({});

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

  const [muscles, setMuscles] = useState<MuscleGroup[]>([
    { id: "chest", name: "Chest", completed: false },
    { id: "back", name: "Back", completed: false },
    { id: "shoulder", name: "Shoulder", completed: false },
    { id: "legs", name: "Legs", completed: false },
    { id: "bicep", name: "Bicep", completed: false },
    { id: "triceps", name: "Triceps", completed: false },
    { id: "abs", name: "Abs", completed: false },
  ]);

  // ===== Body weight tracking state =====
  const [weightLog, setWeightLog] = useState<WeightEntry[]>([]);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [newWeightInput, setNewWeightInput] = useState<string>("");

  // ===== Water intake tracking state =====
  const [waterIntakeLog, setWaterIntakeLog] = useState<Record<string, number>>({});

  // ===== Onboarding / profile state =====
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [onboardDisplayName, setOnboardDisplayName] = useState<string>("");
  const [onboardHeight, setOnboardHeight] = useState<string>("");
  const [onboardWeight, setOnboardWeight] = useState<string>("");
  const [onboardError, setOnboardError] = useState<string>("");

  // ===== Settings panel state =====
  const [showSettings, setShowSettings] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState<string>("");
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string>("");

  // ===== Load this user's saved data once Clerk has resolved who's signed in =====
  useEffect(() => {
    if (!isLoaded || !user) return;

    const saved = user.unsafeMetadata?.dashboardData as any;
    if (saved) {
      if (saved.muscles) setMuscles(saved.muscles);
      if (saved.myExercises) setMyExercises(saved.myExercises);
      if (saved.workoutHistoryLog) setWorkoutHistoryLog(saved.workoutHistoryLog);
      if (saved.weeklyActivity) setWeeklyActivity(saved.weeklyActivity);
      if (saved.weightLog) setWeightLog(saved.weightLog);
      if (saved.waterIntakeLog) setWaterIntakeLog(saved.waterIntakeLog);
      if (typeof saved.bestStreak === "number") setBestStreak(saved.bestStreak);
      if (typeof saved.isDarkMode === "boolean") setIsDarkMode(saved.isDarkMode);
      if (saved.profile) setProfile(saved.profile);
      else setOnboardDisplayName(user.firstName || "");
    } else {
      setOnboardDisplayName(user.firstName || "");
    }
    // Mark hydration complete AFTER a tick so the save-effect below doesn't
    // immediately fire off the pre-hydration default state as a "save".
    const t = setTimeout(() => {
      hasHydrated.current = true;
      setIsHydrating(false);
    }, 0);
    return () => clearTimeout(t);
    // Intentionally keyed on user?.id (not the whole `user` object) — Clerk
    // returns a new `user` reference after every user.update() call, and
    // depending on the full object here would re-run this effect (and
    // re-apply saved state) after every auto-save, fighting with whatever
    // the person just clicked (e.g. the dark mode toggle "reverting" itself).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, user?.id]);

  // ===== Auto-save this user's data whenever it changes (debounced) =====
  useEffect(() => {
    if (!hasHydrated.current || !user) return;

    const timeout = setTimeout(() => {
      user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          dashboardData: {
            muscles,
            myExercises,
            workoutHistoryLog,
            weeklyActivity,
            weightLog,
            waterIntakeLog,
            isDarkMode,
            profile,
            bestStreak,
          },
        },
      }).catch((err) => console.error("Failed to save dashboard data:", err));
    }, 800);

    return () => clearTimeout(timeout);
  }, [muscles, myExercises, workoutHistoryLog, weeklyActivity, weightLog, waterIntakeLog, isDarkMode, profile, bestStreak, user]);

  useEffect(() => {
    const desiredSets = Math.max(1, parseInt(setCountInput) || 1);
    setTempSetsDetails(prev => {
      const updated = [...prev];
      if (updated.length < desiredSets) {
        for (let i = updated.length; i < desiredSets; i++) {
          updated.push({ setNumber: i + 1, reps: 10, weight: "" });
        }
      } else if (updated.length > desiredSets) {
        return updated.slice(0, desiredSets);
      }
      return updated;
    });
  }, [setCountInput]);

  const toggleMuscle = (id: string) => {
    setMuscles(prev =>
      prev.map(muscle =>
        muscle.id === id ? { ...muscle, completed: !muscle.completed } : muscle
      )
    );
  };

  const handleExerciseClick = (exercise: Exercise, isAlreadyAdded: boolean) => {
    if (!selectedMuscle) return;

    if (isAlreadyAdded) {
      removeExercise(selectedMuscle.id, exercise.name);
      if (configuringExerciseId === exercise.id) {
        setConfiguringExerciseId(null);
      }
    } else {
      setConfiguringExerciseId(exercise.id);
      setIsAddingCustom(false);
      setSetCountInput("3");
      setTempSetsDetails([
        { setNumber: 1, reps: 10, weight: "" },
        { setNumber: 2, reps: 10, weight: "" },
        { setNumber: 3, reps: 10, weight: "" }
      ]);
    }
  };

  const startAddCustomExercise = () => {
    setIsAddingCustom(true);
    setConfiguringExerciseId(null);
    setCustomExerciseName("");
    setSetCountInput("3");
    setTempSetsDetails([
      { setNumber: 1, reps: 10, weight: "" },
      { setNumber: 2, reps: 10, weight: "" },
      { setNumber: 3, reps: 10, weight: "" }
    ]);
  };

  const removeExercise = (muscleId: string, exerciseName: string) => {
    setMyExercises(prev => {
      const updatedExercises = {
        ...prev,
        [muscleId]: (prev[muscleId] || []).filter(e => e.name !== exerciseName)
      };

      const totalExercises = Object.values(updatedExercises).flat().length;
      const hasExercisesToday = totalExercises > 0;
      const currentJsDay = new Date().getDay();
      const dayIndex = currentJsDay === 0 ? 6 : currentJsDay - 1;

      setWeeklyActivity(activityPrev =>
        activityPrev.map((item, idx) =>
          idx === dayIndex ? { ...item, completed: hasExercisesToday } : item
        )
      );

      const todayStr = new Date().toISOString().split('T')[0];
      setWorkoutHistoryLog(historyPrev => {
        const existing = historyPrev[todayStr] || [];
        const hasAnyLeft = (updatedExercises[muscleId] || []).length > 0;
        const nextMuscles = hasAnyLeft ? existing : existing.filter(id => id !== muscleId);

        return {
          ...historyPrev,
          [todayStr]: nextMuscles
        };
      });

      return updatedExercises;
    });
  };

  const handleSetDetailChange = (index: number, field: "reps" | "weight", value: string) => {
    setTempSetsDetails(prev =>
      prev.map((set, i) => {
        if (i !== index) return set;
        return {
          ...set,
          [field]: field === "reps" ? (parseInt(value) || 0) : value
        };
      })
    );
  };

  const saveConfiguredExercise = (exerciseName: string) => {
    if (!selectedMuscle) return;

    const finalizedSets = tempSetsDetails.map(set => ({
      ...set,
      reps: set.reps || 10,
      weight: set.weight.trim() || "BW"
    }));

    setMyExercises(prev => {
      const currentList = prev[selectedMuscle.id] || [];
      const updatedExercises = {
        ...prev,
        [selectedMuscle.id]: [...currentList, { name: exerciseName, sets: finalizedSets }]
      };

      const totalExercises = Object.values(updatedExercises).flat().length;
      const hasExercisesToday = totalExercises > 0;

      const currentJsDay = new Date().getDay();
      const dayIndex = currentJsDay === 0 ? 6 : currentJsDay - 1;

      setWeeklyActivity(activityPrev =>
        activityPrev.map((item, idx) =>
          idx === dayIndex ? { ...item, completed: hasExercisesToday } : item
        )
      );

      const todayStr = new Date().toISOString().split('T')[0];
      setWorkoutHistoryLog(historyPrev => {
        const currentDays = historyPrev[todayStr] || [];
        if (!currentDays.includes(selectedMuscle.id)) {
          return { ...historyPrev, [todayStr]: [...currentDays, selectedMuscle.id] };
        }
        return historyPrev;
      });

      return updatedExercises;
    });

    setConfiguringExerciseId(null);
  };

  // A custom exercise is just a name that isn't in EXERCISE_DATABASE — reuse
  // the exact same save logic since saveConfiguredExercise already accepts
  // any exercise name string, not just ones from the built-in list.
  const saveCustomExercise = () => {
    const trimmed = customExerciseName.trim();
    if (!trimmed) return;
    saveConfiguredExercise(trimmed);
    setIsAddingCustom(false);
    setCustomExerciseName("");
  };

  // Calendar Engine Core Math
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonthOffset = (date: Date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const changeMonth = (direction: number) => {
    setCurrentCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  };

  const renderCalendarGrid = useMemo(() => {
    const totalDays = getDaysInMonth(currentCalendarDate);
    const offset = getFirstDayOfMonthOffset(currentCalendarDate);
    const cells = [];

    for (let i = 0; i < offset; i++) {
      cells.push(<div key={`empty-${i}`} className="min-h-[90px] border border-neutral-100/30 dark:border-neutral-800/20 bg-neutral-50/10 dark:bg-neutral-900/5 opacity-40 rounded-lg" />);
    }

    const todayKey = new Date().toISOString().split('T')[0];
    for (let day = 1; day <= totalDays; day++) {
      const year = currentCalendarDate.getFullYear();
      const monthStr = String(currentCalendarDate.getMonth() + 1).padStart(2, "0");
      const dayStr = String(day).padStart(2, "0");
      const dateKey = `${year}-${monthStr}-${dayStr}`;

      const trainedMuscles = workoutHistoryLog[dateKey] || [];
      const isToday = todayKey === dateKey;

      cells.push(
        <div key={dateKey} className={`min-h-[95px] p-2 border flex flex-col justify-between transition-all rounded-xl ${
          isToday
            ? "bg-blue-500/5 border-blue-500 dark:border-blue-400 dark:bg-blue-950/10 shadow-sm"
            : "bg-white/40 dark:bg-neutral-900/20 border-neutral-200/50 dark:border-neutral-800/40"
        }`}>
          <span className={`text-xs font-bold ${isToday ? "text-[#007eff] dark:text-blue-400" : "text-black dark:text-white"}`}>
            {day} {isToday && "• Today"}
          </span>

          <div className="flex flex-col gap-1 mt-1 overflow-y-auto max-h-[60px] scrollbar-none">
            {trainedMuscles.map(mId => {
              const muscleLabel = muscles.find(m => m.id === mId)?.name || mId;
              return (
                <span key={mId} className={`text-[9px] font-black tracking-wide border px-1.5 py-0.5 rounded-md uppercase text-center block ${
                  MUSCLE_COLOR_MAP[mId] || "bg-neutral-100 text-neutral-600"
                }`}>
                  {muscleLabel}
                </span>
              );
            })}
          </div>
        </div>
      );
    }

    return cells;
  }, [currentCalendarDate, workoutHistoryLog, muscles]);

  // ===== Onboarding: capture height/weight, seed the first weight-log entry =====
  const completeOnboarding = () => {
    const nameVal = onboardDisplayName.trim();
    const heightVal = parseFloat(onboardHeight);
    const weightVal = parseFloat(onboardWeight);

    if (!nameVal) {
      setOnboardError("Please tell us what to call you.");
      return;
    }
    if (!heightVal || heightVal <= 0 || !weightVal || weightVal <= 0) {
      setOnboardError("Please enter a valid height and weight to continue.");
      return;
    }

    setProfile({ displayName: nameVal, heightCm: heightVal, startingWeightKg: weightVal });

    const todayStr = new Date().toISOString().split('T')[0];
    setWeightLog([{ date: todayStr, weight: weightVal }]);
    setOnboardError("");
  };

  const saveDisplayName = () => {
    const trimmed = editDisplayName.trim();
    if (!trimmed || !profile) return;
    setProfile({ ...profile, displayName: trimmed });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const resetAllData = () => {
    const confirmed = window.confirm(
      "This will permanently erase all your logged workouts, weight history, and profile info. This can't be undone. Continue?"
    );
    if (!confirmed) return;

    setMuscles(prev => prev.map(m => ({ ...m, completed: false })));
    setMyExercises({});
    setWorkoutHistoryLog({});
    setWeeklyActivity(prev => prev.map(a => ({ ...a, completed: false })));
    setWeightLog([]);
    setWaterIntakeLog({});
    setBestStreak(0);
    setYesterdayWorkout(null);
    setProfile(null);
    setOnboardHeight("");
    setOnboardWeight("");
    setOnboardError("");
    setShowSettings(false);
  };

  // ===== Permanently delete the account itself (not just the app data) =====
  const handleDeleteAccount = async () => {
    if (!user) return;

    const firstConfirm = window.confirm(
      "This permanently deletes your account and everything in it — workouts, weight history, water logs, your profile, all of it. This cannot be undone. Are you sure?"
    );
    if (!firstConfirm) return;

    const typed = window.prompt('This is permanent. Type "DELETE" (all caps) to confirm.');
    if (typed !== "DELETE") return;

    setIsDeletingAccount(true);
    setDeleteAccountError("");

    try {
      await user.delete();
      // Once deleted, Clerk clears the session client-side and <Show when="signed-in">
      // automatically falls back to the sign-in screen — no manual redirect needed.
    } catch (err) {
      console.error("Failed to delete account:", err);
      setDeleteAccountError(
        "Couldn't delete your account. This usually means account self-deletion isn't enabled yet in the Clerk Dashboard."
      );
      setIsDeletingAccount(false);
    }
  };

  const addWeightEntry = () => {
    const parsed = parseFloat(newWeightInput);
    if (!parsed || parsed <= 0) return;
    const todayStr = new Date().toISOString().split('T')[0];

    setWeightLog(prev => {
      const withoutToday = prev.filter(e => e.date !== todayStr);
      return [...withoutToday, { date: todayStr, weight: parsed }].sort((a, b) => a.date.localeCompare(b.date));
    });
    setNewWeightInput("");
  };

  const latestWeight = weightLog[weightLog.length - 1];
  const previousWeight = weightLog[weightLog.length - 2];
  const weightDelta = latestWeight && previousWeight ? +(latestWeight.weight - previousWeight.weight).toFixed(1) : 0;

  const weightChartData = useMemo(
    () => weightLog.map(entry => ({
      label: entry.date.slice(5).replace('-', '/'),
      weight: entry.weight
    })),
    [weightLog]
  );

  const todayKey = new Date().toISOString().split('T')[0];
  const waterGlasses = waterIntakeLog[todayKey] || 0;

  const addWater = () => setWaterIntakeLog(prev => ({ ...prev, [todayKey]: (prev[todayKey] || 0) + 1 }));
  const removeWater = () => setWaterIntakeLog(prev => ({ ...prev, [todayKey]: Math.max(0, (prev[todayKey] || 0) - 1) }));
  const waterPercent = Math.min(100, Math.round((waterGlasses / WATER_TARGET_GLASSES) * 100));

  const personalRecords = useMemo(() => Object.entries(myExercises).flatMap(([muscleId, exercises]) =>
    exercises.map(exc => {
      const best = exc.sets.reduce((max, set) => {
        const numericWeight = parseFloat(set.weight);
        if (isNaN(numericWeight)) return max;
        return numericWeight > max.weight ? { weight: numericWeight, reps: set.reps } : max;
      }, { weight: 0, reps: 0 });

      return { muscleId, exerciseName: exc.name, ...best };
    })
  ).filter(record => record.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6), [myExercises]);

  const currentMonthPrefix = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const workoutsThisMonth = useMemo(
    () => Object.entries(workoutHistoryLog)
      .filter(([date, entries]) => date.startsWith(currentMonthPrefix) && entries.length > 0).length,
    [workoutHistoryLog, currentMonthPrefix]
  );

  const totalVolumeToday = useMemo(
    () => Object.values(myExercises).flat().reduce((sum, exc) => {
      return sum + exc.sets.reduce((setSum, set) => {
        const numericWeight = parseFloat(set.weight);
        return setSum + (isNaN(numericWeight) ? 0 : numericWeight * set.reps);
      }, 0);
    }, 0),
    [myExercises]
  );

  const completedDaysCount = weeklyActivity.filter(item => item.completed).length;
  const daysOffCount = weeklyActivity.filter(item => !item.completed).length;
  const currentStreak = daysOffCount > 2 ? 0 : completedDaysCount;
  const totalLiveExercises = Object.values(myExercises).flat().length;

  // Keep bestStreak as the highest currentStreak ever observed (only ever goes up)
  useEffect(() => {
    if (currentStreak > bestStreak) setBestStreak(currentStreak);
  }, [currentStreak, bestStreak]);

  const quickStats = useMemo(() => [
    { label: "Workouts This Month", value: workoutsThisMonth, icon: CalendarIcon, accent: "text-[#007eff]" },
    { label: "Volume Logged Today", value: `${totalVolumeToday.toLocaleString()} kg`, icon: Target, accent: "text-emerald-500" },
    { label: "Current Streak", value: `${currentStreak} Days`, icon: FlameIcon, accent: "text-orange-500" },
    { label: "Exercises Today", value: totalLiveExercises, icon: Dumbbell, accent: "text-purple-500" },
  ], [workoutsThisMonth, totalVolumeToday, currentStreak, totalLiveExercises]);

  const authScreen = (
    <div className={`min-h-screen overflow-hidden flex items-center justify-center relative transition-colors duration-300 ${
      isDarkMode ? "bg-neutral-950 dark text-neutral-50" : "bg-neutral-100 text-neutral-900"
    }`}>
      <BackgroundLayer isDarkMode={isDarkMode} />

      <div className="relative z-20 flex flex-col items-center gap-8 px-6 text-center">
        <div className="flex flex-col items-center select-none">
          <div className="text-5xl font-[900] tracking-tighter leading-none">
            <span className="text-neutral-950 dark:text-white">REP</span>
            <span className="text-[#007eff]">UP</span>
          </div>
          <span className="text-[9px] font-extrabold tracking-[0.28em] text-black dark:text-white mt-2 uppercase">
            Build. Track. Progress.
          </span>
        </div>

        <p className="max-w-xs text-sm font-medium text-black dark:text-white">
          Sign in to track your workouts, body metrics, and hydration in one place.
        </p>

        <div className="flex items-center gap-3">
          <SignInButton mode="modal">
            <button className="px-6 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white/80 dark:bg-neutral-900/80 text-sm font-bold hover:bg-white dark:hover:bg-neutral-800 transition-colors">
              Sign In
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="px-6 py-2.5 rounded-xl bg-[#007eff] text-white text-sm font-bold hover:bg-[#0070e0] transition-colors shadow-md shadow-[#007eff]/20">
              Sign Up
            </button>
          </SignUpButton>
        </div>
      </div>

      <DarkModeToggle isDarkMode={isDarkMode} onToggle={() => setIsDarkMode(!isDarkMode)} />
    </div>
  );

  const loadingScreen = (
    <div className={`min-h-screen overflow-hidden flex items-center justify-center relative transition-colors duration-300 ${
      isDarkMode ? "bg-neutral-950 dark text-neutral-50" : "bg-neutral-100 text-neutral-900"
    }`}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-[3px] border-[#007eff]/20 border-t-[#007eff] rounded-full animate-spin" />
        <span className="text-xs font-bold uppercase tracking-widest text-black dark:text-white">Loading your data...</span>
      </div>
    </div>
  );

  const onboardingScreen = (
    <div className={`min-h-screen overflow-hidden flex items-center justify-center relative transition-colors duration-300 ${
      isDarkMode ? "bg-neutral-950 dark text-neutral-50" : "bg-neutral-100 text-neutral-900"
    }`}>
      <BackgroundLayer isDarkMode={isDarkMode} />

      <div className="relative z-20 w-full max-w-sm px-6">
        <div className="rounded-2xl border p-6 shadow-xl bg-white/90 dark:bg-neutral-900/90 border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-5">
          <div className="flex flex-col items-center text-center gap-1">
            <div className="text-3xl font-[900] tracking-tighter leading-none">
              <span className="text-neutral-950 dark:text-white">REP</span>
              <span className="text-[#007eff]">UP</span>
            </div>
            <p className="text-sm font-medium text-black dark:text-white mt-2">
              Welcome{user?.firstName ? `, ${user.firstName}` : ""}! Let's set up your profile.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-black dark:text-white uppercase tracking-wide">Display Name</label>
              <input
                type="text"
                value={onboardDisplayName}
                onChange={(e) => setOnboardDisplayName(e.target.value)}
                placeholder="What should we call you?"
                className="px-3 py-2.5 text-sm border rounded-lg bg-white/80 dark:bg-neutral-900/80 border-neutral-200 dark:border-neutral-700 outline-none focus:border-[#007eff]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-black dark:text-white uppercase tracking-wide">Height (cm)</label>
              <input
                type="number"
                value={onboardHeight}
                onChange={(e) => setOnboardHeight(e.target.value)}
                placeholder="e.g. 175"
                className="px-3 py-2.5 text-sm border rounded-lg bg-white/80 dark:bg-neutral-900/80 border-neutral-200 dark:border-neutral-700 outline-none focus:border-[#007eff]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-black dark:text-white uppercase tracking-wide">Current Weight (kg)</label>
              <input
                type="number"
                value={onboardWeight}
                onChange={(e) => setOnboardWeight(e.target.value)}
                placeholder="e.g. 78"
                className="px-3 py-2.5 text-sm border rounded-lg bg-white/80 dark:bg-neutral-900/80 border-neutral-200 dark:border-neutral-700 outline-none focus:border-[#007eff]"
              />
            </div>

            {onboardError && (
              <p className="text-xs font-semibold text-red-500">{onboardError}</p>
            )}

            <button
              onClick={completeOnboarding}
              className="w-full py-2.5 bg-[#007eff] text-white rounded-xl text-sm font-bold hover:bg-[#0070e0] transition-colors shadow-md shadow-[#007eff]/20 mt-1"
            >
              Get Started
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Show when="signed-in" fallback={authScreen}>
    {isHydrating ? loadingScreen : !profile ? onboardingScreen : (
    <div className={`h-screen overflow-hidden flex transition-colors duration-300 relative ${
      isDarkMode ? "bg-neutral-950 dark text-neutral-50" : "bg-neutral-100 text-neutral-900"
    }`}>

      <BackgroundLayer isDarkMode={isDarkMode} />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => { setActiveTab(tab); setIsMobileMenuOpen(false); }}
        profile={profile}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onOpenSettings={() => {
          setEditDisplayName(profile?.displayName || "");
          setSettingsSaved(false);
          setShowSettings(true);
        }}
      />

      <main className="relative flex-1 p-4 md:p-8 flex flex-col gap-8 overflow-y-auto h-screen transition-colors duration-300 z-20">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="md:hidden flex items-center gap-2 self-start px-3 py-2 rounded-lg bg-white/90 dark:bg-neutral-900/80 border border-neutral-200/60 dark:border-neutral-800/60 text-black dark:text-white font-semibold text-sm"
        >
          <Menu className="w-4 h-4" />
          Menu
        </button>

        <div className="max-w-5xl w-full mx-auto flex flex-col gap-8">

          {activeTab === "home" ? (
            <>
              <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {quickStats.map((stat, idx) => (
                  <div key={idx} className="rounded-2xl p-4 bg-white/90 dark:bg-neutral-900/70 border border-neutral-200/40 dark:border-neutral-800/40 shadow-lg flex flex-col gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-neutral-100/60 dark:bg-neutral-800/60 ${stat.accent}`}>
                      <stat.icon className="w-4 h-4" />
                    </div>
                    <span className="text-xl font-black tracking-tight">{stat.value}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white">{stat.label}</span>
                  </div>
                ))}
              </section>

              <StreakTracker weeklyActivity={weeklyActivity} currentStreak={currentStreak} bestStreak={bestStreak} />

              <MuscleSelection
                muscles={muscles}
                myExercises={myExercises}
                onSelectMuscle={(muscle: MuscleGroup) => {
                  setSelectedMuscle(muscle);
                  setConfiguringExerciseId(null);
                  setIsAddingCustom(false);
                }}
                onToggleMuscle={toggleMuscle}
              />

              <section className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold tracking-tight text-xl flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500" />
                      Personal Records
                    </h3>
                    <p className="text-sm text-black dark:text-white">Your heaviest logged set per exercise</p>
                  </div>
                </div>

                {personalRecords.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {personalRecords.map((record, idx) => (
                      <div key={idx} className="rounded-xl p-4 border bg-white/80 dark:bg-neutral-900/60 border-neutral-200/50 dark:border-neutral-800/50 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-500 flex items-center justify-center shrink-0">
                          <Trophy className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-bold truncate">{record.exerciseName}</span>
                          <span className="text-xs text-black dark:text-white font-mono">
                            {record.weight}kg × {record.reps} reps
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed p-6 text-center bg-white/40 dark:bg-neutral-900/20">
                    <p className="text-sm font-medium text-black dark:text-white">
                      Log a weighted set to start tracking personal records.
                    </p>
                  </div>
                )}
              </section>

              <section className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold tracking-tight text-xl">Today's Logged Splits</h3>
                    <p className="text-sm text-black dark:text-white">Review your performance tracking blocks here</p>
                  </div>
                  <span className="text-xs bg-neutral-200 dark:bg-neutral-800 px-3 py-1 rounded-full font-bold">
                    {totalLiveExercises} Active Exercises
                  </span>
                </div>

                {totalLiveExercises > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(myExercises).map(([muscleId, exercises]) => {
                      if (exercises.length === 0) return null;
                      const muscleName = muscles.find(m => m.id === muscleId)?.name || muscleId;

                      return (
                        <div key={muscleId} className="rounded-xl p-5 border bg-white/80 dark:bg-neutral-900/60 border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-3">
                          <span className="text-xs font-black uppercase tracking-widest text-[#007eff] dark:text-blue-400">
                            {muscleName} Group
                          </span>

                          <div className="flex flex-col gap-3">
                            {exercises.map((exc, idx) => (
                              <div key={idx} className="bg-white/90 dark:bg-neutral-950/80 border rounded-xl p-3 flex flex-col gap-2 relative group/item">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2 text-sm font-bold">
                                    <Dumbbell className="w-4 h-4 text-neutral-400" />
                                    <span>{exc.name}</span>
                                  </div>
                                  <button
                                    onClick={() => removeExercise(muscleId, exc.name)}
                                    className="opacity-0 group-hover/item:opacity-100 p-1 hover:bg-red-50 dark:hover:bg-red-950/30 text-neutral-400 hover:text-red-500 rounded transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                  {exc.sets.map((set) => (
                                    <div key={set.setNumber} className="bg-neutral-50 dark:bg-neutral-900 p-1.5 rounded border border-neutral-200/60 dark:border-neutral-800/60 font-mono text-[10px] flex justify-between">
                                      <span className="text-black dark:text-white">Set {set.setNumber}</span>
                                      <span className="font-bold text-neutral-800 dark:text-neutral-200">
                                        {set.reps} × {set.weight}kg
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed p-8 text-center bg-white/40 dark:bg-neutral-900/20">
                    <p className="text-sm font-medium text-black dark:text-white">
                      No active performance entries mapped yet. Select a muscle card above to populate targets.
                    </p>
                  </div>
                )}
              </section>
            </>
          ) : activeTab === "health" ? (
            <section className="flex flex-col gap-6">
              <div>
                <h2 className="font-bold tracking-tight text-2xl">Health Overview</h2>
                <p className="text-sm text-black dark:text-white mt-0.5">
                  Track your body weight trend and daily hydration
                </p>
              </div>

              {profile && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl p-4 bg-white/90 dark:bg-neutral-900/70 border border-neutral-200/40 dark:border-neutral-800/40 shadow-lg flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white">Height</span>
                    <span className="text-xl font-black tracking-tight">{profile.heightCm} <span className="text-sm font-bold">cm</span></span>
                  </div>
                  <div className="rounded-2xl p-4 bg-white/90 dark:bg-neutral-900/70 border border-neutral-200/40 dark:border-neutral-800/40 shadow-lg flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white">Starting Weight</span>
                    <span className="text-xl font-black tracking-tight">{profile.startingWeightKg} <span className="text-sm font-bold">kg</span></span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div className="rounded-2xl border p-6 shadow-xl bg-white/90 dark:bg-neutral-900/70 border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-[#007eff] dark:text-blue-400">
                        <Scale className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-sm tracking-tight text-black dark:text-white uppercase">Body Weight</h3>
                    </div>
                    {weightDelta !== 0 && (
                      <span className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                        weightDelta < 0
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                      }`}>
                        {weightDelta < 0 ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                        {Math.abs(weightDelta)}kg
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black tracking-tight">
                      {latestWeight ? latestWeight.weight : "--"}
                    </span>
                    <span className="text-sm font-bold text-black dark:text-white">kg</span>
                  </div>

                  <div className="h-32 -ml-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weightChartData}>
                        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#737373" }} axisLine={false} tickLine={false} />
                        <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                        <Tooltip
                          contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e5e5e5" }}
                          formatter={(value) => [`${value} kg`, "Weight"]}
                        />
                        <Line type="monotone" dataKey="weight" stroke="#007eff" strokeWidth={2.5} dot={{ r: 3, fill: "#007eff" }} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-neutral-200/50 dark:border-neutral-800/50">
                    <input
                      type="number"
                      value={newWeightInput}
                      onChange={(e) => setNewWeightInput(e.target.value)}
                      placeholder="Log today's weight (kg)"
                      className="flex-1 px-3 py-2 text-sm border rounded-lg bg-white/60 dark:bg-neutral-900/60 border-neutral-200 dark:border-neutral-700 outline-none focus:border-[#007eff]"
                    />
                    <button
                      onClick={addWeightEntry}
                      className="px-4 py-2 bg-[#007eff] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0"
                    >
                      <Save className="w-3.5 h-3.5" /> Log
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border p-6 shadow-xl bg-white/90 dark:bg-neutral-900/70 border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-cyan-50 dark:bg-cyan-950/50 rounded-lg text-cyan-500">
                        <Droplet className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-sm tracking-tight text-black dark:text-white uppercase">Water Intake</h3>
                    </div>
                    <span className="text-xs font-bold text-black dark:text-white">{waterPercent}% of goal</span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black tracking-tight">{waterGlasses}</span>
                    <span className="text-sm font-bold text-black dark:text-white">/ {WATER_TARGET_GLASSES} glasses</span>
                  </div>

                  <div className="grid grid-cols-8 gap-1.5">
                    {Array.from({ length: WATER_TARGET_GLASSES }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`aspect-square rounded-lg flex items-center justify-center transition-colors ${
                          idx < waterGlasses
                            ? "bg-cyan-500 text-white"
                            : "bg-cyan-500/10 text-cyan-500/30 border border-dashed border-cyan-500/30"
                        }`}
                      >
                        <Droplet className="w-4 h-4" fill={idx < waterGlasses ? "currentColor" : "none"} />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-neutral-200/50 dark:border-neutral-800/50">
                    <button
                      onClick={removeWater}
                      className="flex-1 py-2 border rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" /> Remove
                    </button>
                    <button
                      onClick={addWater}
                      className="flex-1 py-2 bg-cyan-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Glass
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border p-6 shadow-xl bg-white/90 dark:bg-neutral-900/70 border-neutral-200/50 dark:border-neutral-800/50">
                <h3 className="font-bold text-sm tracking-tight text-black dark:text-white uppercase mb-4">Recent Weigh-Ins</h3>
                <div className="flex flex-col gap-2">
                  {[...weightLog].reverse().map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/60 dark:bg-neutral-950/50 border border-neutral-200/40 dark:border-neutral-800/40">
                      <span className="text-xs font-semibold text-black dark:text-white">{entry.date}</span>
                      <span className="text-sm font-bold font-mono">{entry.weight} kg</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <section className="flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold tracking-tight text-2xl flex items-center gap-2">
                    <CalendarIcon className="w-6 h-6 text-[#007eff]" />
                    Workout History Log
                  </h2>
                  <p className="text-sm text-black dark:text-white mt-0.5">
                    Monthly map displaying customized muscle group training milestones
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-white/90 dark:bg-neutral-900/90 border border-neutral-200/60 dark:border-neutral-800/60 p-1.5 rounded-xl self-start sm:self-center">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-black dark:text-white transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-black px-3 min-w-[120px] text-center font-mono tracking-tight">
                    {currentCalendarDate.toLocaleString("default", { month: "long", year: "numeric" })}
                  </span>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-black dark:text-white transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border p-5 shadow-xl bg-white/90 dark:bg-neutral-900/70 border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-2">
                <div className="grid grid-cols-7 gap-2 text-center border-b pb-2 mb-1 border-neutral-200/40 dark:border-neutral-800/40">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                    <span key={day} className="text-[11px] font-black tracking-widest text-black dark:text-white uppercase">
                      {day}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {renderCalendarGrid}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 items-center bg-white/60 dark:bg-neutral-900/30 border p-4 rounded-xl text-xs font-medium">
                <span className="text-black dark:text-white font-bold uppercase tracking-wider text-[10px] mr-1">Split Index:</span>
                {muscles.map(m => (
                  <div key={m.id} className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full border ${MUSCLE_COLOR_MAP[m.id]?.split(' ')[0] || "bg-neutral-400"}`} />
                    <span className="text-black dark:text-white font-semibold">{m.name}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>
      </main>

      {selectedMuscle && activeTab === "home" && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/50">
          <div className="absolute inset-0" onClick={() => setSelectedMuscle(null)} />
          <div className="relative w-full max-w-md h-full bg-white/98 dark:bg-neutral-900/98 shadow-2xl border-l border-neutral-200/50 dark:border-neutral-800/50 p-6 flex flex-col gap-6 z-10">
            <div className="flex items-center justify-between border-b pb-4 border-neutral-200/60 dark:border-neutral-800/60">
              <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                {selectedMuscle.name} Exercises
              </h3>
              <button onClick={() => setSelectedMuscle(null)} className="p-1.5 rounded-lg hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60 text-neutral-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
              {(EXERCISE_DATABASE[selectedMuscle.id] || []).map((exercise) => {
                const isAdded = (myExercises[selectedMuscle.id] || []).some(e => e.name === exercise.name);
                const isConfiguring = configuringExerciseId === exercise.id;

                return (
                  <div key={exercise.id} className={`w-full flex flex-col p-4 rounded-xl border ${
                    isAdded ? "bg-[#007eff]/5 border-[#007eff] text-[#007eff] dark:bg-[#007eff]/10 dark:text-blue-400" : "bg-white/60 border-neutral-200/60 dark:bg-neutral-800/40"
                  }`}>
                    <div onClick={() => handleExerciseClick(exercise, isAdded)} className="w-full flex items-center justify-between cursor-pointer">
                      <span className="font-semibold text-sm">{exercise.name}</span>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isAdded ? "bg-[#007eff] text-white" : "border"}`}>
                        {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </div>
                    </div>

                    {isConfiguring && (
                      <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700/60 flex flex-col gap-3">
                        <div className="flex items-center justify-between bg-neutral-100 dark:bg-neutral-900/60 p-2 rounded-lg">
                          <label className="text-xs font-bold text-black dark:text-white">Total Sets:</label>
                          <input
                            type="number"
                            value={setCountInput}
                            onChange={(e) => setSetCountInput(e.target.value)}
                            className="w-14 px-2 py-0.5 text-center text-xs font-bold border rounded bg-white dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700"
                          />
                        </div>

                        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto mt-1">
                          {tempSetsDetails.map((set, index) => (
                            <div key={index} className="flex items-center justify-between gap-3 bg-white/80 dark:bg-neutral-900/60 p-2 rounded-lg border">
                              <span className="text-xs font-black text-[#007eff] w-12">Set {set.setNumber}</span>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  placeholder="10"
                                  value={set.reps || ""}
                                  onChange={(e) => handleSetDetailChange(index, "reps", e.target.value)}
                                  className="w-12 px-1 py-0.5 text-center text-xs border rounded dark:bg-neutral-900 font-semibold"
                                />
                                <span className="text-[10px] text-black dark:text-white font-bold uppercase">Reps</span>
                                <input
                                  type="text"
                                  placeholder="BW"
                                  value={set.weight}
                                  onChange={(e) => handleSetDetailChange(index, "weight", e.target.value)}
                                  className="w-14 px-1 py-0.5 text-center text-xs border rounded dark:bg-neutral-900 font-semibold"
                                />
                                <span className="text-[10px] text-black dark:text-white font-bold uppercase">kg</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        <button onClick={() => saveConfiguredExercise(exercise.name)} className="w-full py-2 bg-[#007eff] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 mt-2">
                          <Save className="w-3.5 h-3.5" /> Save Complete Sets
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Add a custom exercise not in our built-in list */}
              <div className={`w-full flex flex-col p-4 rounded-xl border border-dashed ${
                isAddingCustom ? "border-[#007eff] bg-[#007eff]/5" : "border-neutral-300 dark:border-neutral-700 bg-white/40 dark:bg-neutral-800/20"
              }`}>
                {!isAddingCustom ? (
                  <button
                    onClick={startAddCustomExercise}
                    className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-black dark:text-white"
                  >
                    <Plus className="w-4 h-4" />
                    Add Custom Exercise
                  </button>
                ) : (
                  <div className="flex flex-col gap-3">
                    <input
                      type="text"
                      autoFocus
                      value={customExerciseName}
                      onChange={(e) => setCustomExerciseName(e.target.value)}
                      placeholder="Exercise name"
                      className="w-full px-3 py-2 text-sm font-semibold border rounded-lg bg-white dark:bg-neutral-900 border-neutral-300 dark:border-neutral-700 outline-none focus:border-[#007eff]"
                    />

                    <div className="flex items-center justify-between bg-neutral-100 dark:bg-neutral-900/60 p-2 rounded-lg">
                      <label className="text-xs font-bold text-black dark:text-white">Total Sets:</label>
                      <input
                        type="number"
                        value={setCountInput}
                        onChange={(e) => setSetCountInput(e.target.value)}
                        className="w-14 px-2 py-0.5 text-center text-xs font-bold border rounded bg-white dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700"
                      />
                    </div>

                    <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                      {tempSetsDetails.map((set, index) => (
                        <div key={index} className="flex items-center justify-between gap-3 bg-white/80 dark:bg-neutral-900/60 p-2 rounded-lg border">
                          <span className="text-xs font-black text-[#007eff] w-12">Set {set.setNumber}</span>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              placeholder="10"
                              value={set.reps || ""}
                              onChange={(e) => handleSetDetailChange(index, "reps", e.target.value)}
                              className="w-12 px-1 py-0.5 text-center text-xs border rounded dark:bg-neutral-900 font-semibold"
                            />
                            <span className="text-[10px] text-black dark:text-white font-bold uppercase">Reps</span>
                            <input
                              type="text"
                              placeholder="BW"
                              value={set.weight}
                              onChange={(e) => handleSetDetailChange(index, "weight", e.target.value)}
                              className="w-14 px-1 py-0.5 text-center text-xs border rounded dark:bg-neutral-900 font-semibold"
                            />
                            <span className="text-[10px] text-black dark:text-white font-bold uppercase">kg</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsAddingCustom(false)}
                        className="flex-1 py-2 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white rounded-xl text-xs font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveCustomExercise}
                        disabled={!customExerciseName.trim()}
                        className="flex-1 py-2 bg-[#007eff] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-40"
                      >
                        <Save className="w-3.5 h-3.5" /> Save
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="absolute inset-0" onClick={() => setShowSettings(false)} />
          <div className="relative w-full max-w-sm mx-4 bg-white/98 dark:bg-neutral-900/98 shadow-2xl rounded-2xl border border-neutral-200/50 dark:border-neutral-800/50 p-6 flex flex-col gap-6 z-10">
            <div className="flex items-center justify-between border-b pb-4 border-neutral-200/60 dark:border-neutral-800/60">
              <h3 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#007eff]" />
                Settings
              </h3>
              <button onClick={() => setShowSettings(false)} className="p-1.5 rounded-lg hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60 text-neutral-600 dark:text-neutral-300">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-black dark:text-white uppercase tracking-wide">Display Name</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={editDisplayName}
                  onChange={(e) => setEditDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="flex-1 px-3 py-2 text-sm border rounded-lg bg-white/80 dark:bg-neutral-900/80 border-neutral-200 dark:border-neutral-700 outline-none focus:border-[#007eff]"
                />
                <button
                  onClick={saveDisplayName}
                  className="px-3 py-2 bg-[#007eff] text-white rounded-lg text-xs font-bold shrink-0"
                >
                  Save
                </button>
              </div>
              {settingsSaved && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Saved!</span>
              )}
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
              <button
                onClick={resetAllData}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-amber-300 dark:border-amber-800 text-amber-600 dark:text-amber-400 text-sm font-bold hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset All Data
              </button>

              <SignOutButton>
                <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-300 dark:border-red-800 text-red-500 dark:text-red-400 text-sm font-bold hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </SignOutButton>
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-500 dark:text-red-400">Danger Zone</span>
              <button
                onClick={handleDeleteAccount}
                disabled={isDeletingAccount}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {isDeletingAccount ? "Deleting..." : "Delete Account Permanently"}
              </button>
              {deleteAccountError && (
                <p className="text-xs font-semibold text-red-500">{deleteAccountError}</p>
              )}
              <p className="text-[10px] text-black dark:text-white">
                This deletes your account and all data. There's no way to undo this.
              </p>
            </div>
          </div>
        </div>
      )}

      <DarkModeToggle isDarkMode={isDarkMode} onToggle={() => setIsDarkMode(!isDarkMode)} />

    </div>
    )}
    </Show>
  );
}