import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Calendar, 
  Layers,
  ArrowUpDown,
  Sparkles,
  Inbox
} from 'lucide-react';
import { Task, Category, Priority, EnergyLevel, FilterStatus } from '../types/todo';
import { TaskCard } from '../components/TaskCard';
import { isTaskOverdue, isTaskToday, isTaskUpcoming } from '../utils/dateUtils';

interface TasksViewProps {
  tasks: Task[];
  onToggleComplete: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onRescheduleTask: (task: Task) => void;
  onStartFocus: (task: Task) => void;
  onOpenCreate: () => void;
}

const CATEGORIES: (Category | 'All')[] = ['All', 'Study', 'Coding', 'Personal', 'Health', 'Work', 'Other'];

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onRescheduleTask,
  onStartFocus,
  onOpenCreate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('today');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [energyFilter, setEnergyFilter] = useState<EnergyLevel | 'All'>('All');
  const [sortBy, setSortBy] = useState<'dueTime' | 'priority' | 'duration'>('dueTime');

  // Filter Counts
  const counts = useMemo(() => {
    const active = tasks.filter(t => !t.skipped);
    return {
      all: active.length,
      today: active.filter(isTaskToday).length,
      upcoming: active.filter(t => isTaskUpcoming(t)).length,
      completed: active.filter(t => t.completed).length,
      overdue: tasks.filter(t => isTaskOverdue(t)).length,
      skipped: tasks.filter(t => t.skipped).length,
    };
  }, [tasks]);

  // Filtered & Sorted Tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => {
        // Status filter
        if (statusFilter === 'skipped') {
          if (!task.skipped) return false;
        } else {
          if (task.skipped) return false;
          if (statusFilter === 'today' && !isTaskToday(task)) return false;
          if (statusFilter === 'upcoming' && !isTaskUpcoming(task)) return false;
          if (statusFilter === 'completed' && !task.completed) return false;
          if (statusFilter === 'overdue' && !isTaskOverdue(task)) return false;
        }

        // Category filter
        if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;

        // Priority filter
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;

        // Energy filter
        if (energyFilter !== 'All' && task.energyLevel !== energyFilter) return false;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = task.title.toLowerCase().includes(q);
          const matchDesc = task.description?.toLowerCase().includes(q);
          const matchCat = task.category.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchCat) return false;
        }

        return true;
      })
      .sort((a, b) => {
        // If sorting by dueTime
        if (sortBy === 'dueTime') {
          const aDateTime = `${a.dueDate}T${a.dueTime || '00:00'}`;
          const bDateTime = `${b.dueDate}T${b.dueTime || '00:00'}`;
          return aDateTime.localeCompare(bDateTime);
        }
        // If sorting by priority
        if (sortBy === 'priority') {
          const order: Record<Priority, number> = { high: 3, medium: 2, low: 1 };
          return order[b.priority] - order[a.priority];
        }
        // If sorting by duration
        if (sortBy === 'duration') {
          return a.durationMinutes - b.durationMinutes;
        }
        return 0;
      });
  }, [tasks, statusFilter, categoryFilter, priorityFilter, energyFilter, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      {/* Search & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by title, notes, or category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all shadow-sm"
          />
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-zinc-200 dark:border-zinc-800 text-xs no-scrollbar">
        <button
          type="button"
          onClick={() => setStatusFilter('today')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
            statusFilter === 'today'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>Today</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'today' ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-900' : 'bg-zinc-200 dark:bg-zinc-700'}`}>
            {counts.today}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('upcoming')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
            statusFilter === 'upcoming'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>Upcoming</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'upcoming' ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-900' : 'bg-zinc-200 dark:bg-zinc-700'}`}>
            {counts.upcoming}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('overdue')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
            statusFilter === 'overdue'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
          }`}
        >
          <span>Overdue</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'overdue' ? 'bg-rose-700 text-white' : 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300'}`}>
            {counts.overdue}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('completed')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
            statusFilter === 'completed'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>Completed</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'completed' ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-900' : 'bg-zinc-200 dark:bg-zinc-700'}`}>
            {counts.completed}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('skipped')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
            statusFilter === 'skipped'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>Skipped</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'skipped' ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-900' : 'bg-zinc-200 dark:bg-zinc-700'}`}>
            {counts.skipped}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
            statusFilter === 'all'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>All Tasks</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'all' ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-900' : 'bg-zinc-200 dark:bg-zinc-700'}`}>
            {counts.all}
          </span>
        </button>
      </div>

      {/* Secondary Multi-Filter Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 text-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-full">
          <span className="text-zinc-400 font-semibold px-1 hidden md:inline">Category:</span>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort & Quick Selectors */}
        <div className="flex items-center gap-2 ml-auto">
          <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span className="font-semibold hidden sm:inline">Sort:</span>
          </div>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'dueTime' | 'priority' | 'duration')}
            className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium focus:outline-none cursor-pointer"
          >
            <option value="dueTime">Scheduled Time</option>
            <option value="priority">Priority (High to Low)</option>
            <option value="duration">Duration (Shortest first)</option>
          </select>
        </div>
      </div>

      {/* Task List or Empty State */}
      {filteredTasks.length === 0 ? (
        <div className="p-12 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800 text-center bg-white/50 dark:bg-zinc-900/50">
          <Inbox className="w-12 h-12 mx-auto text-zinc-400 mb-3" />
          <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            No matching tasks found
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No tasks match your search query "${searchQuery}".`
              : 'There are no tasks under this filter view right now.'}
          </p>
          <button
            type="button"
            onClick={onOpenCreate}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer"
          >
            Create New Task
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map(task => (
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
  );
};
