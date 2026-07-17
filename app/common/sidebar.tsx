"use client"

import { useUser } from "@clerk/nextjs"
import { Settings } from "lucide-react"

interface UserProfile {
  displayName: string;
  heightCm: number;
  startingWeightKg: number;
}

type Tab = "home" | "workouts" | "health";

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  profile: UserProfile | null;
  onOpenSettings: () => void;
}

const TABS: Tab[] = ["home", "health", "workouts"];
const TAB_LABELS: Record<Tab, string> = {
  home: "Home",
  health: "Health",
  workouts: "Workouts",
};

const Sidebar = ({ activeTab, setActiveTab, profile, onOpenSettings }: SidebarProps) => {
  const { user } = useUser();

  return (
    <aside className="relative z-20 flex w-64 shrink-0 flex-col gap-8 border-r border-neutral-200/40 bg-white/85 p-6 dark:border-neutral-900/40 dark:bg-neutral-950/85">
      <div className="flex flex-col select-none">
        <div className="text-4xl leading-none font-[900] tracking-tighter">
          <span className="text-neutral-950 dark:text-white">REP</span>
          <span className="text-[#007eff]">UP</span>
        </div>
        <span className="mt-1 text-[7.5px] font-extrabold tracking-[0.22em] text-black uppercase dark:text-white">
          Build. Track. Progress.
        </span>
      </div>

      {user && (
        <div className="flex items-center gap-2 px-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#007eff]/10 text-xs font-bold text-[#007eff]">
            {user.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={profile?.displayName || "User"}
                className="h-full w-full object-cover"
              />
            ) : (
              (profile?.displayName?.[0] || user.firstName?.[0] || "U").toUpperCase()
            )}
          </div>
          <span className="flex-1 truncate text-sm font-semibold text-black dark:text-white">
            {profile?.displayName || user.firstName || user.fullName || "Athlete"}
          </span>
          <button
            title="Settings"
            onClick={onOpenSettings}
            className="shrink-0 rounded-lg p-1.5 text-black transition-colors hover:bg-white/60 dark:text-white dark:hover:bg-neutral-800/60"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      )}

      <nav className="mt-2 flex flex-col gap-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${
              activeTab === tab
                ? "bg-blue-50/80 text-[#007eff] dark:bg-blue-950/30 dark:text-blue-400"
                : "text-black hover:bg-white/50 dark:text-white dark:hover:bg-neutral-900/50"
            }`}
          >
            <span>{TAB_LABELS[tab]}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
