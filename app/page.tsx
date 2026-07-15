"use client"

import {
  MoonIcon, SunIcon, X, Plus, Minus, Check, Save, History, Dumbbell,
  Trash2, FlameIcon, ChevronLeft, ChevronRight, Calendar as CalendarIcon,
  Trophy, Droplet, TrendingUp, TrendingDown, Target, Scale
} from "lucide-react";
import { useState, useEffect, useMemo } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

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

export default function Page() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<"home" | "workouts" | "health">("home");
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);

  const [configuringExerciseId, setConfiguringExerciseId] = useState<string | null>(null);
  const [setCountInput, setSetCountInput] = useState<string>("3");
  const [tempSetsDetails, setTempSetsDetails] = useState<SetDetail[]>([]);

  // Calendar Navigation States
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  // Historical calendar tracking data log
  const [workoutHistoryLog, setWorkoutHistoryLog] = useState<HistoricalLog>({
    "2026-07-01": ["chest", "triceps"],
    "2026-07-03": ["back", "bicep"],
    "2026-07-06": ["legs", "shoulder"],
    "2026-07-08": ["chest"],
    "2026-07-10": ["back"],
    "2026-07-13": ["legs"],
    "2026-07-14": ["chest"], // Current date matching UI dashboard
  });

  const [myExercises, setMyExercises] = useState<Record<string, SavedExercise[]>>({
    chest: [
      {
        name: "Flat Barbell Bench Press",
        sets: [
          { setNumber: 1, reps: 12, weight: "60" },
          { setNumber: 2, reps: 10, weight: "70" },
          { setNumber: 3, reps: 8, weight: "80" }
        ]
      }
    ],
  });

  const [yesterdayWorkout, setYesterdayWorkout] = useState<{ muscle: string; exercises: SavedExercise[] } | null>({
    muscle: "Legs",
    exercises: [
      {
        name: "Barbell Back Squats",
        sets: [
          { setNumber: 1, reps: 10, weight: "100" },
          { setNumber: 2, reps: 10, weight: "100" },
          { setNumber: 3, reps: 8, weight: "120" }
        ]
      }
    ]
  });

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
  const [weightLog, setWeightLog] = useState<WeightEntry[]>([
    { date: "2026-07-01", weight: 78.4 },
    { date: "2026-07-04", weight: 78.1 },
    { date: "2026-07-07", weight: 77.6 },
    { date: "2026-07-10", weight: 77.8 },
    { date: "2026-07-13", weight: 77.2 },
  ]);
  const [newWeightInput, setNewWeightInput] = useState<string>("");

  // ===== Water intake tracking state =====
  const [waterGlasses, setWaterGlasses] = useState<number>(0);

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
      setSetCountInput("3");
      setTempSetsDetails([
        { setNumber: 1, reps: 10, weight: "" },
        { setNumber: 2, reps: 10, weight: "" },
        { setNumber: 3, reps: 10, weight: "" }
      ]);
    }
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

      // Dynamically remove live log entries from calendar view mapping
      const todayStr = new Date().toISOString().split('T')[0];
      setWorkoutHistoryLog(historyPrev => {
        const existing = historyPrev[todayStr] || [];
        const filtered = existing.filter(mId => mId !== muscleId || (updatedExercises[muscleId] || []).length > 0);

        // Remove completely if no exercises remain for this muscle group today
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

      // Append saved muscle configuration down into our active calendar history data state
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

  // Calendar Engine Core Math
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonthOffset = (date: Date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return day === 0 ? 6 : day - 1; // Align Mon-Sun grid index layout shifts
  };

  const changeMonth = (direction: number) => {
    setCurrentCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  };

  const renderCalendarGrid = useMemo(() => {
    const totalDays = getDaysInMonth(currentCalendarDate);
    const offset = getFirstDayOfMonthOffset(currentCalendarDate);
    const cells = [];

    // Grid Preceding Month Blocks Padding
    for (let i = 0; i < offset; i++) {
      cells.push(<div key={`empty-${i}`} className="min-h-[90px] border border-neutral-100/30 dark:border-neutral-800/20 bg-neutral-50/10 dark:bg-neutral-900/5 opacity-40 rounded-lg" />);
    }

    // Populate actual active month numbers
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

  // ===== Weight tracking helpers =====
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

  // ===== Water tracking helpers =====
  const addWater = () => setWaterGlasses(prev => prev + 1);
  const removeWater = () => setWaterGlasses(prev => Math.max(0, prev - 1));
  const waterPercent = Math.min(100, Math.round((waterGlasses / WATER_TARGET_GLASSES) * 100));

  // ===== Personal records, derived from logged exercises =====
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

  // ===== Monthly / overview stats =====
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

  return (
    <div className={`min-h-screen flex transition-colors duration-300 relative ${
      isDarkMode ? "bg-neutral-950 dark text-neutral-50" : "bg-neutral-100 text-neutral-900"
    }`}>

      {/* BASE BACKGROUND IMAGE LAYER */}
      <div
        style={{ backgroundImage: `url('${YOUR_BACKGROUND_IMAGE_URL}')` }}
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat z-0 transition-all duration-300 ${
          isDarkMode ? "grayscale brightness-[0.45] contrast-[1.4]" : "grayscale brightness-[0.55] contrast-[1.15]"
        }`}
      />

      {/* DYNAMIC BLENDING OVERLAY */}
      <div className={`absolute inset-0 z-10 transition-colors duration-300 ${
        isDarkMode ? "bg-neutral-950/50" : "bg-white/20"
      }`} />

      {/* ================= SIDEBAR NAVIGATION ================= */}
      <aside className="relative w-64 border-r p-6 flex flex-col gap-8 shrink-0 z-20 bg-white/60 dark:bg-neutral-950/60 backdrop-blur-md border-neutral-200/40 dark:border-neutral-900/40">
        <div className="flex flex-col select-none">
          <div className="text-4xl font-[900] tracking-tighter leading-none">
            <span className="text-neutral-950 dark:text-white">REP</span>
            <span className="text-[#007eff]">UP</span>
          </div>
          <span className="text-[7.5px] font-extrabold tracking-[0.22em] text-black dark:text-white mt-1 uppercase">
            Build. Track. Progress.
          </span>
        </div>

        <nav className="flex flex-col gap-2 mt-2">
          <button
            onClick={() => setActiveTab("home")}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg font-semibold text-sm text-left transition-colors ${
              activeTab === "home"
                ? "bg-blue-50/80 text-[#007eff] dark:bg-blue-950/30 dark:text-blue-400"
                : "text-black hover:bg-white/50 dark:hover:bg-neutral-900/50 dark:text-white"
            }`}
          >
            <span>Home</span>
          </button>
          <button
            onClick={() => setActiveTab("health")}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg font-semibold text-sm text-left transition-colors ${
              activeTab === "health"
                ? "bg-blue-50/80 text-[#007eff] dark:bg-blue-950/30 dark:text-blue-400"
                : "text-black hover:bg-white/50 dark:hover:bg-neutral-900/50 dark:text-white"
            }`}
          >
            <span>Health</span>
          </button>
          <button
            onClick={() => setActiveTab("workouts")}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg font-semibold text-sm text-left transition-colors ${
              activeTab === "workouts"
                ? "bg-blue-50/80 text-[#007eff] dark:bg-blue-950/30 dark:text-blue-400"
                : "text-black hover:bg-white/50 dark:hover:bg-neutral-900/50 dark:text-white"
            }`}
          >
            <span>Workouts</span>
          </button>
        </nav>
      </aside>

      {/* ================= MAIN DASHBOARD WRAPPER ================= */}
      <main className="relative flex-1 p-8 flex flex-col gap-8 overflow-y-auto h-screen transition-colors duration-300 z-20">
        <div className="max-w-5xl w-full flex flex-col gap-8">

          {activeTab === "home" ? (
            <>
              {/* Row 0: Quick Stats Overview Strip */}
              <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Workouts This Month", value: workoutsThisMonth, icon: CalendarIcon, accent: "text-[#007eff]" },
                  { label: "Volume Logged Today", value: `${totalVolumeToday.toLocaleString()} kg`, icon: Target, accent: "text-emerald-500" },
                  { label: "Current Streak", value: `${currentStreak} Days`, icon: FlameIcon, accent: "text-orange-500" },
                  { label: "Exercises Today", value: totalLiveExercises, icon: Dumbbell, accent: "text-purple-500" },
                ].map((stat, idx) => (
                  <div key={idx} className="rounded-2xl p-4 bg-white/70 dark:bg-neutral-900/40 border border-neutral-200/40 dark:border-neutral-800/40 shadow-lg backdrop-blur-md flex flex-col gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-neutral-100/60 dark:bg-neutral-800/60 ${stat.accent}`}>
                      <stat.icon className="w-4 h-4" />
                    </div>
                    <span className="text-xl font-black tracking-tight">{stat.value}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white">{stat.label}</span>
                  </div>
                ))}
              </section>

              {/* Row 1: Streak Tracker AND Yesterday's Recap */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                <section className="rounded-2xl p-[1px] bg-gradient-to-b from-white/30 to-transparent dark:from-white/10 shadow-lg backdrop-blur-md bg-white/70 dark:bg-neutral-900/40 border border-neutral-200/40 dark:border-neutral-800/40 h-full pointer-events-none">
                  <div className="rounded-xl border shadow-sm p-6 transition-colors duration-300 bg-white border-neutral-200 text-neutral-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-50">
                    <div className="flex justify-between items-center pb-2">
                      <div>
                        <h2 className="font-semibold tracking-tight text-lg">Streak Tracker</h2>
                        <p className="text-sm mt-1 text-black dark:text-white">Your daily consistency</p>
                      </div>

                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-sm transition-colors ${
                        currentStreak > 0
                          ? "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400"
                          : "bg-neutral-100 text-black dark:bg-neutral-800 dark:text-white"
                      }`}>
                        <FlameIcon className="w-4 h-4" />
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

                    <div className="text-xs mt-6 pt-4 border-t text-center border-neutral-100 dark:border-neutral-800 text-black dark:text-white">
                      Personal Best: <span className="font-semibold text-neutral-900 dark:text-neutral-100">14 days</span>
                    </div>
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

              {/* Row 2: Progress & Muscle Selection */}
              <section className="flex flex-col gap-4">
                <div>
                  <h2 className="font-bold tracking-tight text-2xl drop-shadow-sm">Your Progress</h2>
                  <p className="text-lg mt-1 text-black dark:text-white drop-shadow-sm">Which muscle did you train today?</p>
                </div>

                <div className="rounded-xl border p-6 shadow-xl bg-white/70 dark:bg-neutral-900/40 backdrop-blur-md border-neutral-200/50 dark:border-neutral-800/50">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {muscles.map((muscle) => {
                      const hasExercises = (myExercises[muscle.id] || []).length > 0;
                      return (
                        <div key={muscle.id} className="relative group">
                          <button
                            onClick={() => {
                              setSelectedMuscle(muscle);
                              setConfiguringExerciseId(null);
                            }}
                            className={`w-full aspect-square flex flex-col items-center justify-center rounded-xl border p-4 text-center transition-all duration-300 active:scale-95 backdrop-blur-sm ${
                              muscle.completed
                                ? "bg-[#007eff]/10 border-[#007eff] text-[#007eff] dark:bg-[#007eff]/20 dark:text-blue-400 shadow-md"
                                : "bg-white/30 border-neutral-200/40 text-neutral-700 hover:bg-white/60 hover:border-neutral-300 dark:bg-neutral-800/30 dark:border-neutral-700/40 dark:text-neutral-300 dark:hover:bg-neutral-800/50"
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
                              toggleMuscle(muscle.id);
                            }}
                            className={`absolute top-2 right-2 w-5 h-5 rounded-full border cursor-pointer flex items-center justify-center transition-colors ${
                              muscle.completed
                                ? "bg-[#007eff] border-[#007eff] text-white"
                                : "bg-neutral-200/50 border-neutral-300 dark:bg-neutral-800/50 dark:border-neutral-600"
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

              {/* Personal Records */}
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
                      <div key={idx} className="rounded-xl p-4 border bg-white/60 dark:bg-neutral-900/30 backdrop-blur-md border-neutral-200/50 dark:border-neutral-800/50 flex items-center gap-3">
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
                  <div className="rounded-xl border border-dashed p-6 text-center bg-white/20 dark:bg-neutral-900/10 backdrop-blur-sm">
                    <p className="text-sm font-medium text-black dark:text-white">
                      Log a weighted set to start tracking personal records.
                    </p>
                  </div>
                )}
              </section>

              {/* Today's Logged Splits */}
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
                        <div key={muscleId} className="rounded-xl p-5 border bg-white/60 dark:bg-neutral-900/30 backdrop-blur-md border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-3">
                          <span className="text-xs font-black uppercase tracking-widest text-[#007eff] dark:text-blue-400">
                            {muscleName} Group
                          </span>

                          <div className="flex flex-col gap-3">
                            {exercises.map((exc, idx) => (
                              <div key={idx} className="bg-white/80 dark:bg-neutral-950/60 border rounded-xl p-3 flex flex-col gap-2 relative group/item">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2 text-sm font-bold">
                                    <Dumbbell className="w-4 h-4 text-neutral-400" />
                                    <span>{exc.name}</span>
                                  </div>
                                  <button
                                    onClick={() => removeExercise(muscleId, exc.name)}
                                    className="opacity-0 group-hover/item:opacity-100 p-1 hover:bg-red-50 dark:hover:bg-red-950/30 text-neutral-400 hover:text-red-500 rounded transition-all"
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
                  <div className="rounded-xl border border-dashed p-8 text-center bg-white/20 dark:bg-neutral-900/10 backdrop-blur-sm">
                    <p className="text-sm font-medium text-black dark:text-white">
                      No active performance entries mapped yet. Select a muscle card above to populate targets.
                    </p>
                  </div>
                )}
              </section>
            </>
          ) : activeTab === "health" ? (
            /* ================= HEALTH & BODY METRICS TAB ================= */
            <section className="flex flex-col gap-6">
              <div>
                <h2 className="font-bold tracking-tight text-2xl">Health Overview</h2>
                <p className="text-sm text-black dark:text-white mt-0.5">
                  Track your body weight trend and daily hydration
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Body Weight Card */}
                <div className="rounded-2xl border p-6 shadow-xl bg-white/70 dark:bg-neutral-900/40 backdrop-blur-md border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-4">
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
                        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
                        <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                        <Tooltip
                          contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e5e5e5" }}
                          formatter={(value) => [`${value} kg`, "Weight"]}
                        />
                        <Line type="monotone" dataKey="weight" stroke="#007eff" strokeWidth={2.5} dot={{ r: 3, fill: "#007eff" }} />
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

                {/* Water Intake Card */}
                <div className="rounded-2xl border p-6 shadow-xl bg-white/70 dark:bg-neutral-900/40 backdrop-blur-md border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-4">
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

              {/* Weight History List */}
              <div className="rounded-2xl border p-6 shadow-xl bg-white/70 dark:bg-neutral-900/40 backdrop-blur-md border-neutral-200/50 dark:border-neutral-800/50">
                <h3 className="font-bold text-sm tracking-tight text-black dark:text-white uppercase mb-4">Recent Weigh-Ins</h3>
                <div className="flex flex-col gap-2">
                  {[...weightLog].reverse().map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/40 dark:bg-neutral-950/30 border border-neutral-200/40 dark:border-neutral-800/40">
                      <span className="text-xs font-semibold text-black dark:text-white">{entry.date}</span>
                      <span className="text-sm font-bold font-mono">{entry.weight} kg</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            /* ================= MONTHLY WORKOUT CALENDAR COMPONENT ================= */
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

                {/* Calendar Navigation Switches */}
                <div className="flex items-center gap-2 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm border border-neutral-200/60 dark:border-neutral-800/60 p-1.5 rounded-xl self-start sm:self-center">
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

              {/* Main Calendar Render Grid Block */}
              <div className="rounded-2xl border p-5 shadow-xl bg-white/70 dark:bg-neutral-900/40 backdrop-blur-md border-neutral-200/50 dark:border-neutral-800/50 flex flex-col gap-2">
                {/* Day Titles Header Row */}
                <div className="grid grid-cols-7 gap-2 text-center border-b pb-2 mb-1 border-neutral-200/40 dark:border-neutral-800/40">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                    <span key={day} className="text-[11px] font-black tracking-widest text-black dark:text-white uppercase">
                      {day}
                    </span>
                  ))}
                </div>

                {/* Main Days Layout Mapping */}
                <div className="grid grid-cols-7 gap-2">
                  {renderCalendarGrid}
                </div>
              </div>

              {/* Legend Help Indicator Box */}
              <div className="flex flex-wrap gap-3 items-center bg-white/40 dark:bg-neutral-900/10 border p-4 rounded-xl text-xs font-medium">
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

      {/* ================= SLIDE-OUT EXERCISE WINDOW MODAL ================= */}
      {selectedMuscle && activeTab === "home" && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setSelectedMuscle(null)} />
          <div className="relative w-full max-w-md h-full bg-white/95 dark:bg-neutral-900/95 shadow-2xl border-l border-neutral-200/50 dark:border-neutral-800/50 backdrop-blur-xl p-6 flex flex-col gap-6 z-10">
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
                    isAdded ? "bg-[#007eff]/5 border-[#007eff] text-[#007eff] dark:bg-[#007eff]/10 dark:text-blue-400" : "bg-white/40 border-neutral-200/60 dark:bg-neutral-800/20"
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
                            <div key={index} className="flex items-center justify-between gap-3 bg-white/60 dark:bg-neutral-900/30 p-2 rounded-lg border">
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
            </div>
          </div>
        </div>
      )}

      {/* ================= FLOATING DARK MODE SWITCH ================= */}
      <div className="fixed bottom-6 right-6 flex items-center gap-2 z-50 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md px-3 py-2 rounded-full border shadow-lg">
        <button onClick={() => setIsDarkMode(!isDarkMode)} className={`w-11 h-6 flex items-center rounded-full p-0.5 ${isDarkMode ? "bg-[#007eff]" : "bg-neutral-300"}`}>
          <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-300 flex items-center justify-center ${isDarkMode ? "translate-x-5" : "translate-x-0"}`}>
            {isDarkMode ? <MoonIcon className="w-3.5 h-3.5 text-blue-600" /> : <SunIcon className="w-3.5 h-3.5 text-neutral-400" />}
          </div>
        </button>
      </div>

    </div>
  );
}