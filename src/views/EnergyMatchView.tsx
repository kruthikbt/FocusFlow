import React, { useState, useMemo } from 'react';
import { 
  Zap, 
  Play, 
  CheckCircle2, 
  Clock, 
  Flame, 
  Sparkles, 
  Info, 
  AlertCircle, 
  RotateCcw,
  Check,
  Calendar,
  Layers
} from 'lucide-react';
import { Task, EnergyLevel, EnergyRecommendation } from '../types/todo';
import { getEnergyRecommendations, EnergyMatchFilter } from '../services/energyMatcher';
import { formatDisplayDate, formatDisplayTime, isTaskOverdue } from '../utils/dateUtils';
import { getCategoryIcon, getPriorityBadgeStyle } from '../components/TaskCard';

interface EnergyMatchViewProps {
  tasks: Task[];
  selectedEnergy: EnergyLevel;
  onSelectEnergy: (level: EnergyLevel) => void;
  onStartFocus: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onRescheduleTask: (task: Task) => void;
}

export const EnergyMatchView: React.FC<EnergyMatchViewProps> = ({
  tasks,
  selectedEnergy,
  onSelectEnergy,
  onStartFocus,
  onToggleComplete,
  onRescheduleTask,
}) => {
  const [maxMinutes, setMaxMinutes] = useState<number | undefined>(undefined);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Recalculates automatically whenever energy level or tasks change (Requirement 8)
  const recommendations = useMemo(() => {
    const filter: EnergyMatchFilter = {
      energy: selectedEnergy,
      maxMinutes,
      category: categoryFilter,
    };
    return getEnergyRecommendations(tasks, filter);
  }, [tasks, selectedEnergy, maxMinutes, categoryFilter]);

  // Check if any urgent task was elevated despite energy mismatch (Requirement 6)
  const urgentElevatedTasks = useMemo(() => {
    return recommendations.filter(r => r.isUrgentOverride);
  }, [recommendations]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-transparent border border-amber-200/80 dark:border-amber-900/50 shadow-sm">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Zap className="w-3.5 h-3.5" />
            <span>Energy-Based Task Matching</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
            Match Your Tasks to Your Energy
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Select your current mental bandwidth. We recommend tasks using energy load, urgency, priority, and duration—while ensuring urgent deadlines are never hidden.
          </p>
        </div>
      </div>

      {/* REQUIREMENT 1: Simple Control to Select Current Energy Level */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Current Energy Level
          </label>
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Active: <span className="capitalize">{selectedEnergy} Energy</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* Low Energy */}
          <button
            type="button"
            onClick={() => onSelectEnergy('low')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              selectedEnergy === 'low'
                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-500/40 shadow-sm'
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">🌱</span>
              {selectedEnergy === 'low' && (
                <span className="p-1 rounded-full bg-emerald-500 text-white">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Low Energy
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Favors lighter tasks, quick wins, note revisions, and administrative items with minimal cognitive resistance.
            </p>
          </button>

          {/* Medium Energy */}
          <button
            type="button"
            onClick={() => onSelectEnergy('medium')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              selectedEnergy === 'medium'
                ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 ring-2 ring-amber-500/40 shadow-sm'
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">⚡</span>
              {selectedEnergy === 'medium' && (
                <span className="p-1 rounded-full bg-amber-500 text-white">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Medium Energy
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Balanced flow for structured execution, routine coding, review tasks, and paced progress.
            </p>
          </button>

          {/* High Energy */}
          <button
            type="button"
            onClick={() => onSelectEnergy('high')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              selectedEnergy === 'high'
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-500/40 shadow-sm'
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">🔥</span>
              {selectedEnergy === 'high' && (
                <span className="p-1 rounded-full bg-indigo-600 text-white">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              High Energy
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Peak cognitive state. Best for demanding coding challenges, deep architecture, and complex study sessions.
            </p>
          </button>
        </div>

        {/* Duration filters */}
        <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-zinc-100 dark:border-zinc-800/80">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-zinc-500 dark:text-zinc-400 font-semibold">Duration Filter:</span>
            {[
              { label: 'All Durations', value: undefined },
              { label: '≤ 25m Quick', value: 25 },
              { label: '≤ 45m Medium', value: 45 },
              { label: '60m+ Deep Work', value: 120 },
            ].map((d, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setMaxMinutes(d.value)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer ${
                  maxMinutes === d.value
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {recommendations.length} candidate tasks ranked
          </span>
        </div>
      </div>

      {/* REQUIREMENT 6: Never hide urgent tasks notice */}
      {urgentElevatedTasks.length > 0 && selectedEnergy === 'low' && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-950 dark:text-amber-200 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <span className="font-bold text-amber-800 dark:text-amber-300 block">
              Urgent Tasks Preserved ({urgentElevatedTasks.length} task{urgentElevatedTasks.length > 1 ? 's' : ''})
            </span>
            <span className="text-amber-700/90 dark:text-amber-300/90 leading-relaxed block mt-0.5">
              Urgent tasks are highlighted below regardless of your low-energy setting. If you feel tired, begin with a gentle 15m review or micro-step to keep momentum without missing key deadlines.
            </span>
          </div>
        </div>
      )}

      {/* REQUIREMENT 3: "Recommended for You" Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Recommended for You</span>
          </h3>

          <span className="text-xs font-semibold text-zinc-400">
            Sorted by energy compatibility &amp; urgency
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="p-12 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800 text-center bg-white/50 dark:bg-zinc-900/50">
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              No pending tasks available for recommendation.
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Add new tasks to your schedule to receive personalized energy recommendations.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {recommendations.map(({ task, rationale, matchHighlight, isUrgentOverride }, index) => {
              const overdue = isTaskOverdue(task);
              return (
                <div
                  key={task.id}
                  className={`p-5 rounded-3xl border transition-all ${
                    isUrgentOverride
                      ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-300 dark:border-amber-900/80 shadow-md ring-1 ring-amber-500/20'
                      : index === 0
                      ? 'bg-gradient-to-r from-indigo-50/50 via-white to-white dark:from-indigo-950/20 dark:via-zinc-900 dark:to-zinc-900 border-indigo-200 dark:border-indigo-800/80 shadow-md ring-1 ring-indigo-500/20'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Top Badges */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {index === 0 && !isUrgentOverride && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-600 text-white shadow-sm">
                            ★ Top Match
                          </span>
                        )}

                        {isUrgentOverride ? (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-white shadow-sm flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Urgent Priority</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                            {matchHighlight}
                          </span>
                        )}

                        {/* REQUIREMENT 4: Priority & Duration Display */}
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getPriorityBadgeStyle(task.priority)}`}>
                          {task.priority} Priority
                        </span>

                        <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 font-semibold">
                          <Clock className="w-3.5 h-3.5" />
                          {task.durationMinutes}m duration
                        </span>

                        <span className="text-xs text-zinc-400">
                          • Scheduled: {formatDisplayDate(task.dueDate)} {task.dueTime ? `at ${formatDisplayTime(task.dueTime)}` : ''}
                        </span>
                      </div>

                      {/* REQUIREMENT 4: Title */}
                      <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                        {task.title}
                      </h4>

                      {task.description && (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      {/* REQUIREMENT 4: Short Reason / Rationale for Recommendation */}
                      <div className="mt-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-800 flex items-start gap-2.5">
                        <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200 block">
                            Recommendation Reason:
                          </span>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-0.5">
                            {rationale}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* REQUIREMENT 7: Start, Complete, or Reschedule Actions */}
                    <div className="flex md:flex-col items-center gap-2 self-start md:self-auto shrink-0 mt-3 md:mt-0 w-full md:w-auto">
                      {/* Start Action */}
                      <button
                        type="button"
                        onClick={() => onStartFocus(task)}
                        className="flex-1 md:flex-initial w-full md:w-36 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        title="Start Focus session"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Focus</span>
                      </button>

                      {/* Complete Action */}
                      <button
                        type="button"
                        onClick={() => onToggleComplete(task)}
                        className="flex-1 md:flex-initial w-full md:w-36 px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800/60 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        title="Mark task completed"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete</span>
                      </button>

                      {/* Reschedule Action (Requirement 7) */}
                      <button
                        type="button"
                        onClick={() => onRescheduleTask(task)}
                        className="flex-1 md:flex-initial w-full md:w-36 px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        title="Reschedule task to a different time"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reschedule</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
