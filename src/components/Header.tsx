import { Plus, Flame, AlertCircle, Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  userName: string;
  onOpenQuickAdd: () => void;
  overdueCount: number;
  currentStreak: number;
  onNavigateToRecovery: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userName,
  onOpenQuickAdd,
  overdueCount,
  currentStreak,
  onNavigateToRecovery,
  isDark,
  onToggleTheme,
  onOpenMenu,
}) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="mb-6 lg:mb-8 space-y-3">
      {/* Top row */}
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Mobile hamburger menu + Greeting and date */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          {/* Top-Left Hamburger Menu Button (mobile) */}
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="lg:hidden relative p-2 -ml-1 rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95 transition-all shrink-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            <Menu className="w-5 h-5 stroke-[2.25]" />
            {overdueCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-zinc-900 animate-pulse" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                {getGreeting()}, {userName || 'Friend'}
              </h1>
              <span className="hidden sm:inline-block animate-bounce text-xl">✨</span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
              {formattedDate}
            </p>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Streak pill (hidden on small mobile to give greeting max space, visible on tablet/desktop) */}
          <div className="hidden sm:flex px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-600 dark:text-orange-400 items-center gap-1.5 text-xs font-bold">
            <Flame className="w-4 h-4 fill-current" />
            <span>{currentStreak} Day Streak</span>
          </div>

          {/* Desktop quick add button */}
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            New Task
          </button>

          {/* Compact Theme Toggle Button */}
          <ThemeToggle
            variant="button"
            isDark={isDark}
            onToggle={onToggleTheme}
          />
        </div>
      </div>

      {/* Overdue alert banner if any overdue tasks need attention */}
      {overdueCount > 0 && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-900 dark:text-rose-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-in fade-in slide-in-from-top-1 duration-300">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-300 block">
                {overdueCount} task{overdueCount > 1 ? 's' : ''} missed schedule
              </span>
              <span className="text-[11px] sm:text-xs text-rose-600/90 dark:text-rose-400/90 block">
                Smart Recovery Mode is ready to organize a stress-free recovery schedule.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onNavigateToRecovery}
            className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-sm shrink-0 cursor-pointer"
          >
            Launch Recovery Mode
          </button>
        </div>
      )}
    </header>
  );
};
