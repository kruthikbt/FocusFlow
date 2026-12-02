import React, { useState } from 'react';
import { 
  Flame, 
  Award, 
  ShieldCheck, 
  TrendingUp, 
  TrendingDown,
  Minus,
  Calendar, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Lock,
  ArrowRight,
  ShieldAlert,
  Zap,
  Info,
  Check,
  Plus
} from 'lucide-react';
import { Task, StreakData, UserPreferences, DayCompletionRecord } from '../types/todo';
import { DailyStats, calculateWeeklyTrends } from '../services/productivity';
import { formatDisplayDate, getTodayDateString } from '../utils/dateUtils';
import { StreakRuleModal } from '../components/StreakRuleModal';

interface StreaksViewProps {
  tasks: Task[];
  streakData: StreakData;
  stats: DailyStats;
  preferences: UserPreferences;
  onUseStreakProtection: (date: string) => void;
  onNavigate?: (tab: 'dashboard' | 'tasks' | 'recovery' | 'energy' | 'streaks' | 'settings') => void;
  onOpenQuickAdd?: () => void;
}

export const StreaksView: React.FC<StreaksViewProps> = ({
  tasks,
  streakData,
  stats,
  preferences,
  onUseStreakProtection,
  onNavigate,
  onOpenQuickAdd,
}) => {
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<DayCompletionRecord | null>(null);

  const todayStr = getTodayDateString();
  const weeklyTrends = calculateWeeklyTrends(streakData.history, stats);

  // Identify any missed past days in the 7-day window that were not productive and not protected
  const unprotectedMissedDays = streakData.history.filter(
    h => !h.isProductive && !h.usedProtection && h.date !== todayStr && h.totalScheduled > 0
  );

  // Day 0 detection: pristine state with 0 productive days and 0 completed tasks
  const isDayZero = streakData.totalProductiveDays === 0 &&
    stats.completedToday === 0 &&
    weeklyTrends.totalCompletedThisWeek === 0;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-transparent border border-orange-200/80 dark:border-orange-900/50 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
              <Flame className="w-3.5 h-3.5" />
              <span>Authentic Habit Formation</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
              Consistency Over Perfection
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Real momentum comes from reliable daily cadence rather than occasional bursts. Track your real execution rate and earn Recovery Tokens to protect your streak.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowRuleModal(true)}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700/80 shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-indigo-500" />
            <span>How Score &amp; Streaks Work</span>
          </button>
        </div>
      </div>

      {/* DAY 0 ONBOARDING EMPTY STATE (Requirement 10) */}
      {isDayZero && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-500/10 via-teal-500/10 to-transparent border border-indigo-200/80 dark:border-indigo-900/50 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-indigo-600 text-white">
                  Day 0 Baseline
                </span>
                <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Clean Slate Ready
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                Start Building Your Streak Today
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 max-w-xl leading-relaxed">
                Every lasting habit begins on Day 0. Schedule 2–4 priority tasks for today and complete at least 70% of them to activate Day 1 of your streak.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0">1</div>
                  <span>Schedule today's tasks</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0">2</div>
                  <span>Complete ≥70% of goals</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0">3</div>
                  <span>Earn Recovery Tokens</span>
                </div>
              </div>
            </div>

            <div className="flex sm:flex-col gap-2 shrink-0">
              {onOpenQuickAdd && (
                <button
                  type="button"
                  onClick={onOpenQuickAdd}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create First Task</span>
                </button>
              )}
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700/60 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Go to My Tasks</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Primary 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Active Streak */}
        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              Active Streak
            </span>
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <Flame className="w-4 h-4 fill-current" />
            </div>
          </div>
          <div className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-baseline gap-1.5">
            {streakData.currentStreak}
            <span className="text-sm font-semibold text-zinc-500">Days</span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            Personal record: <strong className="text-zinc-700 dark:text-zinc-300">{streakData.longestStreak} days</strong>
          </p>
        </div>

        {/* Weekly Consistency Score */}
        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Weekly Score
            </span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 flex items-baseline gap-1">
            {streakData.weeklyScore}
            <span className="text-sm font-semibold text-zinc-500">/ 100</span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            70% completion + 30% habit frequency
          </p>
        </div>

        {/* Daily Completion Rate */}
        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Today's Rate
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 flex items-baseline gap-1">
            {stats.completionRate}%
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {stats.completedToday} of {stats.totalScheduledToday} scheduled tasks
          </p>
        </div>

        {/* Productive Days */}
        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Productive Days
            </span>
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-baseline gap-1">
            {streakData.totalProductiveDays}
            <span className="text-sm font-semibold text-zinc-500">Days</span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {weeklyTrends.activeDaysThisWeek} of 7 days this week
          </p>
        </div>
      </div>

      {/* WEEKLY ACTIVITY CHART (Requirement 2) */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" />
              <span>7-Day Task Completion Activity</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Rolling 7-day scheduled commitments vs. verified task completions
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-gradient-to-t from-emerald-600 to-teal-400"></div>
              <span className="text-zinc-600 dark:text-zinc-400">Productive Day (≥70%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-indigo-500"></div>
              <span className="text-zinc-600 dark:text-zinc-400">Protected</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-zinc-300 dark:bg-zinc-700"></div>
              <span className="text-zinc-600 dark:text-zinc-400">Scheduled</span>
            </div>
          </div>
        </div>

        {/* The 7-Day Chart Bars */}
        <div className="pt-6 grid grid-cols-7 gap-1.5 sm:gap-3 items-start pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
          {streakData.history.slice(-7).map((day) => {
            const isToday = day.date === todayStr;
            const maxVal = Math.max(4, day.totalScheduled, day.completedCount);
            const scheduledHeight = Math.min(100, Math.round((day.totalScheduled / maxVal) * 100));
            const completedHeight = Math.min(100, Math.round((day.completedCount / maxVal) * 100));

            const [y, m, dNum] = day.date.split('-').map(Number);
            const dateObj = new Date(y, m - 1, dNum);
            const weekdayShort = isToday ? 'Today' : dateObj.toLocaleDateString('en-US', { weekday: 'short' });
            const dayNum = dateObj.getDate();
            const monthShort = dateObj.toLocaleDateString('en-US', { month: 'short' });
            const dateFormatted = `${dayNum} ${monthShort}`;

            return (
              <div 
                key={day.date} 
                className="flex flex-col items-center group cursor-pointer relative"
                onMouseEnter={() => setHoveredDay(day)}
                onMouseLeave={() => setHoveredDay(null)}
              >
                {/* Tooltip on Hover */}
                {hoveredDay?.date === day.date && (
                  <div className="absolute -top-14 z-20 px-3 py-1.5 rounded-xl bg-zinc-900 text-white text-[11px] shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in zoom-in-95">
                    <div className="font-bold">{isToday ? 'Today' : formatDisplayDate(day.date)}</div>
                    <div className="text-zinc-300 text-[10px]">
                      {day.completedCount} / {day.totalScheduled} completed ({day.totalScheduled > 0 ? Math.round((day.completedCount / day.totalScheduled) * 100) : 0}%)
                      {day.usedProtection && ' • Streak Protected'}
                      {day.isProductive && !day.usedProtection && ' • Productive Day'}
                    </div>
                  </div>
                )}

                {/* Fixed-height bar container so all bars share the exact same baseline */}
                <div className="relative w-full max-w-[42px] flex items-end justify-center h-28 sm:h-32 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 p-1 group-hover:ring-2 group-hover:ring-indigo-500/40 transition-all">
                  {/* Scheduled background fill */}
                  <div
                    style={{ height: `${scheduledHeight}%` }}
                    className="w-full rounded-lg bg-zinc-300 dark:bg-zinc-700 absolute bottom-1 transition-all"
                  />
                  {/* Completed foreground fill */}
                  <div
                    style={{ height: `${completedHeight}%` }}
                    className={`w-full rounded-lg z-10 transition-all duration-500 ${
                      day.usedProtection
                        ? 'bg-gradient-to-t from-indigo-600 to-indigo-400'
                        : day.isProductive
                        ? 'bg-gradient-to-t from-emerald-600 to-teal-400'
                        : day.completedCount > 0
                        ? 'bg-amber-500 dark:bg-amber-600'
                        : 'bg-zinc-300/40 dark:bg-zinc-700/40'
                    }`}
                  />
                </div>

                {/* Day Labels & Task Count on Separate Clean Lines - No wrapping or collision */}
                <div className="mt-2.5 flex flex-col items-center text-center w-full min-w-0">
                  <span className={`text-[10px] sm:text-xs font-semibold leading-tight whitespace-nowrap truncate w-full text-center ${
                    isToday 
                      ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' 
                      : 'text-zinc-700 dark:text-zinc-300'
                  }`}>
                    {weekdayShort}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-zinc-400 dark:text-zinc-500 leading-tight mt-0.5 whitespace-nowrap truncate w-full text-center">
                    {dateFormatted}
                  </span>
                  <div className="mt-1.5 flex items-center justify-center w-full">
                    <span className="inline-block px-1 sm:px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-mono font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                      {day.completedCount}/{day.totalScheduled}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Chart Summary strip - safely separated below the grid */}
        <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 gap-2">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="leading-normal">Updates dynamically when tasks are marked complete or reopened.</span>
          </div>
          <div className="font-medium text-zinc-700 dark:text-zinc-300 leading-normal">
            {weeklyTrends.totalCompletedThisWeek} tasks completed of {weeklyTrends.totalScheduledThisWeek} scheduled this week
          </div>
        </div>
      </div>

      {/* WEEKLY TRENDS & VELOCITY (Requirement 4) */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span>Weekly Trend &amp; Cadence</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Evaluates pace trajectory and execution health across this week
            </p>
          </div>

          {/* Trend Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 self-start sm:self-auto">
            {weeklyTrends.trendDirection === 'up' && (
              <>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">{weeklyTrends.trendLabel}</span>
              </>
            )}
            {weeklyTrends.trendDirection === 'down' && (
              <>
                <TrendingDown className="w-4 h-4 text-amber-500" />
                <span className="text-amber-600 dark:text-amber-400">{weeklyTrends.trendLabel}</span>
              </>
            )}
            {weeklyTrends.trendDirection === 'steady' && (
              <>
                <Minus className="w-4 h-4 text-indigo-500" />
                <span className="text-indigo-600 dark:text-indigo-400">{weeklyTrends.trendLabel}</span>
              </>
            )}
            {weeklyTrends.trendDirection === 'baseline' && (
              <>
                <Sparkles className="w-4 h-4 text-zinc-400" />
                <span className="text-zinc-500 dark:text-zinc-400">{weeklyTrends.trendLabel}</span>
              </>
            )}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 block mb-1">
              Tasks Completed This Week
            </span>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
              {weeklyTrends.totalCompletedThisWeek} <span className="text-xs font-normal text-zinc-400">tasks</span>
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              Out of {weeklyTrends.totalScheduledThisWeek} total planned
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 block mb-1">
              Productive Days Ratio
            </span>
            <div className="text-2xl font-black text-teal-600 dark:text-teal-400">
              {weeklyTrends.activeDaysThisWeek} <span className="text-xs font-normal text-zinc-400">/ 7 Days</span>
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              Active commitment frequency
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 block mb-1">
              Weekly Completion Rate
            </span>
            <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
              {weeklyTrends.weeklyCompletionRate}%
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              Execution fulfillment rate
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-2xl border border-zinc-200/60 dark:border-zinc-800">
          <strong>Cadence Insight:</strong> {weeklyTrends.momentumDescription}
        </p>
      </div>

      {/* RECOVERY TOKEN BANK & STREAK PROTECTION (Requirements 5, 6, 7) */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <span>Recovery Token Bank</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  {preferences.recoveryTokens} / 3 Available
                </span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Earn 1 token every 3 consecutive productive days • Capped strictly at 3 tokens max
              </p>
            </div>
          </div>

          {/* Tokens Visual Count */}
          <div className="flex items-center gap-2">
            {[0, 1, 2].map(idx => {
              const hasToken = idx < preferences.recoveryTokens;
              return (
                <div
                  key={idx}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all ${
                    hasToken
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-zinc-100 dark:bg-zinc-800/80 border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-400'
                  }`}
                  title={hasToken ? 'Active Recovery Token available' : 'Empty token slot (3 max)'}
                >
                  {hasToken ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-4 h-4 opacity-40" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Explain how tokens are earned and used */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 space-y-1">
            <span className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              1. Earning
            </span>
            <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
              Achieve 3 consecutive productive days (≥70% completion or daily goal) to earn 1 token.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 space-y-1">
            <span className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-indigo-500" />
              2. Hard Limit
            </span>
            <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
              Max 3 tokens stored. Protection is a safety net for genuine friction, not a tool to bypass habit building.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 space-y-1">
            <span className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              3. Protection
            </span>
            <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
              Use 1 token to retroactively protect an unexpected missed day and maintain your active streak.
            </p>
          </div>
        </div>

        {/* Protection Action if any missed day */}
        {unprotectedMissedDays.length > 0 && preferences.recoveryTokens > 0 ? (
          <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 block flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Unprotected Missed Day: {formatDisplayDate(unprotectedMissedDays[0].date)}
              </span>
              <span className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80">
                You scheduled {unprotectedMissedDays[0].totalScheduled} tasks on this date. Consume 1 Recovery Token to freeze and preserve your streak.
              </span>
            </div>

            <button
              type="button"
              onClick={() => onUseStreakProtection(unprotectedMissedDays[0].date)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Protect Streak (1 Token)</span>
            </button>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-500" />
              <span>Streak protection status:</span>
            </span>
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
              {preferences.recoveryTokens > 0
                ? `${preferences.recoveryTokens} token${preferences.recoveryTokens > 1 ? 's' : ''} on standby • All past days in current window are protected`
                : 'No tokens available. Complete 3 consecutive productive days to earn your next token.'}
            </span>
          </div>
        )}

        {/* Anti-Gaming Policy Card (Requirement 7) */}
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-300">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-amber-800 dark:text-amber-300">
                Anti-Gaming Fair Play Protection
              </h4>
              <p className="mt-0.5 text-[11px] text-amber-800/90 dark:text-amber-400/90 leading-relaxed">
                Adding unnecessary tasks does not inflate your score or award tokens. Scoring strictly measures completion efficiency against your commitments (≥70% requirement). Tokens are only unlocked through verified multi-day streaks.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Rules Modal */}
      <StreakRuleModal
        isOpen={showRuleModal}
        onClose={() => setShowRuleModal(false)}
        recoveryTokens={preferences.recoveryTokens}
      />
    </div>
  );
};
