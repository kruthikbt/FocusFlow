import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ListTodo, 
  Plus, 
  ArrowRight, 
  Zap, 
  RotateCcw, 
  Flame, 
  Sparkles,
  TrendingUp,
  Smile
} from 'lucide-react';
import { Task, EnergyLevel } from '../types/todo';
import { DailyStats, getMotivationalMessage } from '../services/productivity';
import { TaskCard } from '../components/TaskCard';
import { isTaskToday } from '../utils/dateUtils';
import { NavTab } from '../components/Navbar';

interface DashboardViewProps {
  tasks: Task[];
  stats: DailyStats;
  currentStreak: number;
  onToggleComplete: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onRescheduleTask: (task: Task) => void;
  onStartFocus: (task: Task) => void;
  onOpenQuickAdd: () => void;
  onNavigate: (tab: NavTab) => void;
  onSelectEnergy: (energy: EnergyLevel) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  stats,
  currentStreak,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onRescheduleTask,
  onStartFocus,
  onOpenQuickAdd,
  onNavigate,
  onSelectEnergy,
}) => {
  const motivational = getMotivationalMessage(stats, currentStreak);
  const todayTasks = tasks.filter(isTaskToday);
  const upcomingTasks = tasks
    .filter(t => !t.completed && !isTaskToday(t))
    .slice(0, 3);

  // Circular progress calculations
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.completionRate / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Motivational & Progress Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-7 border border-indigo-100 dark:border-indigo-950/60 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-700 dark:text-indigo-300 border border-indigo-600/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Daily Cadence</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              {motivational.title}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {motivational.subtitle}
            </p>
          </div>

          {/* Circular Progress & Quick Stats Card */}
          <div className="flex items-center gap-5 p-4 rounded-2xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm border border-zinc-200/80 dark:border-zinc-700/60 shrink-0">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  className="text-zinc-200 dark:text-zinc-700/60"
                  strokeWidth="8"
                  stroke="currentColor"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  className="text-indigo-600 dark:text-indigo-400 transition-all duration-700"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-zinc-900 dark:text-white">
                  {stats.completionRate}%
                </span>
                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Done
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">Today's Balance</div>
              <div className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
                {stats.completedToday} of {stats.totalScheduledToday} Done
              </div>
              <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {stats.isProductiveToday
                  ? 'Goal Achieved'
                  : stats.totalScheduledToday === 0
                  ? 'Ready for first task'
                  : `${Math.max(0, 4 - stats.completedToday)} more to lock streak`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Tasks */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Today</span>
            <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
              <ListTodo className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-100">
            {stats.totalScheduledToday}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">Scheduled commitments</p>
        </div>

        {/* Completed Tasks */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Completed</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {stats.completedToday}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {stats.completionRate}% execution rate
          </p>
        </div>

        {/* Pending Tasks */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
            {stats.pendingToday}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">Awaiting execution</p>
        </div>

        {/* Overdue Tasks */}
        <div 
          onClick={() => onNavigate('recovery')}
          className={`p-4 sm:p-5 rounded-2xl border shadow-sm transition-all cursor-pointer ${
            stats.overdueCount > 0
              ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-300 dark:border-rose-900/60 hover:shadow-md'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">Overdue</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400">
            {stats.overdueCount}
          </div>
          <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1 font-medium">
            <span>{stats.overdueCount > 0 ? 'Click to Recover' : 'All clear'}</span>
            {stats.overdueCount > 0 && <ArrowRight className="w-3 h-3" />}
          </p>
        </div>
      </div>

      {/* Energy Quick Match Widget */}
      <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                How is your energy right now?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Match your tasks to your current mental bandwidth
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('energy')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>Open Energy Matcher</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => {
              onSelectEnergy('low');
              onNavigate('energy');
            }}
            className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xl">🌱</span>
              <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Low Strain</span>
            </div>
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600">
              Low Energy
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Admin, routine reviews, easy checklists
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectEnergy('medium');
              onNavigate('energy');
            }}
            className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 hover:bg-amber-50/30 dark:hover:bg-amber-950/20 text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xl">⚡</span>
              <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">Steady Pace</span>
            </div>
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600">
              Medium Energy
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Balanced execution &amp; structured tasks
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectEnergy('high');
              onNavigate('energy');
            }}
            className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/50 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xl">🔥</span>
              <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400">Peak Focus</span>
            </div>
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600">
              High Energy
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Complex coding, deep architecture &amp; study
            </p>
          </button>
        </div>
      </div>

      {/* Today's Tasks Section */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Today's Agenda
            </h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {todayTasks.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenQuickAdd}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Today</span>
            </button>
          </div>
        </div>

        {todayTasks.length === 0 ? (
          <div className="p-8 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 text-center">
            <Smile className="w-10 h-10 mx-auto text-zinc-400 mb-2" />
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              No tasks scheduled for today
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
              Plan your priorities or pull in upcoming tasks to stay ahead.
            </p>
            <button
              type="button"
              onClick={onOpenQuickAdd}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer"
            >
              Add First Task
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {todayTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onReschedule={onRescheduleTask}
                onStartFocus={onStartFocus}
              />
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Tasks Sneak Peek */}
      {upcomingTasks.length > 0 && (
        <div className="space-y-3.5 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                Upcoming on Your Radar
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1 cursor-pointer"
            >
              <span>View All Tasks</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {upcomingTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onReschedule={onRescheduleTask}
                onStartFocus={onStartFocus}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
