
import { FlameIcon } from "lucide-react"

interface Activity {
    day: string;
    completed: boolean
}


const StreakCard = ({currentStreak, weeklyActivity, toggleDay}: {currentStreak:number,  weeklyActivity: Activity[], toggleDay: any}) => {
    return <div className="rounded-xl border shadow-sm p-6 transition-colors duration-300 bg-white border-neutral-200 text-neutral-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-50">
          
          <div className="flex justify-between items-center pb-2">
            <div>
              <h2 className="font-semibold tracking-tight text-lg">Streak Tracker</h2>
              <p className="text-sm mt-1 text-neutral-500 dark:text-neutral-400">Your daily consistency</p>
            </div>
            
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-sm transition-colors ${
              currentStreak > 0 
                ? "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400" 
                : "bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500"
            }`}>
              {/* <img 
                src="/flame.svg" 
                alt="Streak Flame" 
                className={`w-4 h-4 ${currentStreak > 0 ? "animate-pulse" : "grayscale opacity-40"}`} 
              /> */}
              <FlameIcon className="w-4 h-4" />
              <span>{currentStreak} Days</span>
            </div>
          </div>

          <div className="flex justify-between items-center mt-6">
            {weeklyActivity?.map((test, index) => (
              <button 
                key={index} 
                onClick={() => toggleDay(index)}
                className="flex flex-col items-center gap-2 group focus:outline-none"
              >
                <span className="text-xs font-semibold transition-colors text-neutral-500 group-hover:text-neutral-900 dark:text-neutral-400 dark:group-hover:text-neutral-100">
                  {test.day}
                </span>
                
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all scale-100 active:scale-95 ${
                  test.completed 
                    ? "bg-orange-500 text-white shadow-sm shadow-orange-500/20" 
                    : "border-2 border-dashed text-neutral-300 dark:text-neutral-600 hover:border-neutral-400 border-neutral-300 dark:border-neutral-700"
                }`}>
                  {test.completed ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-3 h-3 fill-current opacity-30" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/></svg>
                  )}
                </div>
              </button>
            ))}
          </div>

          <div className="text-xs mt-6 pt-4 border-t text-center border-neutral-100 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400">
            Personal Best: <span className="font-semibold text-neutral-900 dark:text-neutral-100">14 days</span>
          </div>
        </div>
}

export default StreakCard