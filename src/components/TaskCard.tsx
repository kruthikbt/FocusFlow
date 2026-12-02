import React, { useState } from 'react';
import { 
  Check, 
  Clock, 
  Calendar, 
  Trash2, 
  Edit3, 
  RotateCcw, 
  Play, 
  AlertCircle,
  Bell,
  BookOpen,
  Code2,
  User,
  HeartPulse,
  Briefcase,
  Tag,
  ChevronDown,
  ChevronUp,
  SkipForward
} from 'lucide-react';
import { Task, Category, Priority, EnergyLevel } from '../types/todo';
import { formatDisplayDate, formatDisplayTime, isTaskOverdue, isTaskToday } from '../utils/dateUtils';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onReschedule: (task: Task) => void;
  onStartFocus?: (task: Task) => void;
}

export const getCategoryIcon = (category: Category) => {
  switch (category) {
    case 'Study':
      return <BookOpen className="w-3.5 h-3.5" />;
    case 'Coding':
      return <Code2 className="w-3.5 h-3.5" />;
    case 'Personal':
      return <User className="w-3.5 h-3.5" />;
    case 'Health':
      return <HeartPulse className="w-3.5 h-3.5" />;
    case 'Work':
      return <Briefcase className="w-3.5 h-3.5" />;
    default:
      return <Tag className="w-3.5 h-3.5" />;
  }
};

export const getCategoryBadgeStyle = (category: Category) => {
  switch (category) {
    case 'Study':
      return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
    case 'Coding':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
    case 'Personal':
      return 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20';
    case 'Health':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    case 'Work':
      return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';
    default:
      return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20';
  }
};

export const getPriorityBadgeStyle = (priority: Priority) => {
  switch (priority) {
    case 'high':
      return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
    case 'medium':
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    case 'low':
      return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
  }
};

export const getEnergyBadge = (level: EnergyLevel) => {
  switch (level) {
    case 'high':
      return { label: 'Deep Focus', icon: '🔥', style: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20' };
    case 'medium':
      return { label: 'Medium Energy', icon: '⚡', style: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20' };
    case 'low':
      return { label: 'Low Energy', icon: '🌱', style: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' };
  }
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  onReschedule,
  onStartFocus,
}) => {
  const [expanded, setExpanded] = useState(false);
  const overdue = isTaskOverdue(task);
  const isToday = isTaskToday(task);
  const energy = getEnergyBadge(task.energyLevel);

  return (
    <div
      className={`group relative rounded-2xl border transition-all duration-200 p-4 md:p-5 ${
        task.completed || task.skipped
          ? 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200/80 dark:border-zinc-800/80 opacity-70'
          : overdue
          ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-900/50 shadow-sm hover:shadow-md'
          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Custom Checkbox */}
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          aria-label={task.completed ? 'Mark task incomplete' : 'Mark task completed'}
          className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200 border cursor-pointer ${
            task.completed
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
              : 'border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 dark:hover:border-emerald-400 bg-white dark:bg-zinc-800/80'
          }`}
        >
          {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        {/* Task Core Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4
              onClick={() => onToggleComplete(task)}
              className={`text-base font-semibold leading-snug cursor-pointer select-none transition-colors ${
                task.completed
                  ? 'line-through text-zinc-400 dark:text-zinc-500'
                  : task.skipped
                  ? 'line-through text-zinc-400 dark:text-zinc-500'
                  : 'text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400'
              }`}
            >
              {task.title}
            </h4>

            {/* Skipped or Overdue Badge */}
            {task.skipped ? (
              <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border border-zinc-500/20">
                <SkipForward className="w-3 h-3" />
                Skipped
              </span>
            ) : overdue ? (
              <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 animate-pulse">
                <AlertCircle className="w-3 h-3" />
                Overdue
              </span>
            ) : null}
          </div>

          {/* Description */}
          {task.description && (
            <div className="mt-1">
              <p
                className={`text-sm text-zinc-600 dark:text-zinc-400 transition-all ${
                  expanded ? '' : 'line-clamp-2'
                }`}
              >
                {task.description}
              </p>
              {task.description.length > 110 && (
                <button
                  type="button"
                  onClick={() => setExpanded(!expanded)}
                  className="mt-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                >
                  {expanded ? (
                    <>
                      Show less <ChevronUp className="w-3 h-3" />
                    </>
                  ) : (
                    <>
                      Show more <ChevronDown className="w-3 h-3" />
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Metadata Badges & Tags */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {/* Category */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${getCategoryBadgeStyle(
                task.category
              )}`}
            >
              {getCategoryIcon(task.category)}
              {task.category}
            </span>

            {/* Priority */}
            <span
              className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium border capitalize ${getPriorityBadgeStyle(
                task.priority
              )}`}
            >
              {task.priority} Priority
            </span>

            {/* Energy Level */}
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border ${energy.style}`}
              title={`Energy requirement: ${task.energyLevel}`}
            >
              <span>{energy.icon}</span>
              <span>{energy.label}</span>
            </span>

            {/* Duration */}
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700/60">
              <Clock className="w-3 h-3" />
              {task.durationMinutes}m
            </span>

            {/* Date & Time */}
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border ${
                overdue
                  ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 font-semibold'
                  : isToday
                  ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700/60'
              }`}
            >
              <Calendar className="w-3 h-3" />
              {formatDisplayDate(task.dueDate)}
              {task.dueTime && ` • ${formatDisplayTime(task.dueTime)}`}
            </span>

            {/* Reminder Indicator */}
            {task.reminder && (
              <span
                className="inline-flex items-center gap-1 p-1 rounded-md text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20"
                title="Reminder active"
              >
                <Bell className="w-3 h-3" />
              </span>
            )}
          </div>

          {/* Quick Action Bar */}
          <div className="mt-3.5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              {!task.completed && onStartFocus && (
                <button
                  type="button"
                  onClick={() => onStartFocus(task)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors border border-indigo-200 dark:border-indigo-800/60 cursor-pointer"
                  title="Start Focus Timer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Focus
                </button>
              )}

              {!task.completed && (
                <button
                  type="button"
                  onClick={() => onReschedule(task)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 cursor-pointer"
                  title="Reschedule task"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reschedule
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label="Edit task"
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Edit task"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                aria-label="Delete task"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                title="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
