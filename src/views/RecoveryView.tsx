import React, { useState, useMemo } from 'react';
import { 
  RotateCcw, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  ArrowRight, 
  Sparkles, 
  AlertTriangle, 
  ShieldCheck, 
  Check, 
  Sliders,
  SkipForward,
  ChevronRight,
  Info,
  Layers,
  X,
  Undo2,
  CalendarDays,
  Flame,
  AlertCircle
} from 'lucide-react';
import { Task, RecoveryProposal, UnscheduledTask, RecoveryPlanResult } from '../types/todo';
import { 
  getOverdueTasks, 
  getSkippedTasks,
  generateSmartRecoveryPlan, 
  RecoveryPlanOptions,
  TimeWindowConfig
} from '../services/recoveryScheduler';
import { formatDisplayDate, formatDisplayTime, getTodayDateString, getRelativeDayString, timeToMinutes } from '../utils/dateUtils';
import { getPriorityBadgeStyle, getCategoryIcon } from '../components/TaskCard';

interface RecoveryViewProps {
  tasks: Task[];
  onToggleComplete: (task: Task) => void;
  onRescheduleTask: (task: Task) => void;
  onApplyBatchReschedule: (proposals: RecoveryProposal[]) => void;
  onSkipTask: (taskId: string, reason?: string) => void;
  onRestoreSkippedTask: (taskId: string) => void;
  bufferMinutes: number;
}

export const RecoveryView: React.FC<RecoveryViewProps> = ({
  tasks,
  onToggleComplete,
  onRescheduleTask,
  onApplyBatchReschedule,
  onSkipTask,
  onRestoreSkippedTask,
  bufferMinutes,
}) => {
  // Collections
  const overdueTasks = useMemo(() => getOverdueTasks(tasks), [tasks]);
  const skippedTasks = useMemo(() => getSkippedTasks(tasks), [tasks]);

  // Total missed time in minutes
  const totalMissedMinutes = useMemo(() => {
    return overdueTasks.reduce((acc, t) => acc + (t.durationMinutes || 30), 0);
  }, [overdueTasks]);

  const highPriorityOverdueCount = useMemo(() => {
    return overdueTasks.filter(t => t.priority === 'high').length;
  }, [overdueTasks]);

  // Tab state: 'missed' | 'planner' | 'skipped'
  const [activeTab, setActiveTab] = useState<'missed' | 'planner' | 'skipped'>('missed');

  // Available Time Window Configurations (Requirements 5 & 6)
  const [todayWindow, setTodayWindow] = useState<TimeWindowConfig>({
    enabled: true,
    startTime: '17:00',
    endTime: '21:00',
  });

  const [tomorrowWindow, setTomorrowWindow] = useState<TimeWindowConfig>({
    enabled: true,
    startTime: '09:00',
    endTime: '18:00',
  });

  const [customBuffer, setCustomBuffer] = useState(bufferMinutes || 15);

  // Generated Plan Results (Proposals + Unscheduled)
  const [planResult, setPlanResult] = useState<RecoveryPlanResult | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Skip modal state
  const [taskToSkip, setTaskToSkip] = useState<Task | null>(null);
  const [skipReason, setSkipReason] = useState('');

  // Calculate duration of configured windows
  const todayWindowDuration = useMemo(() => {
    if (!todayWindow.enabled) return 0;
    const s = timeToMinutes(todayWindow.startTime);
    const e = timeToMinutes(todayWindow.endTime);
    return Math.max(0, e - s);
  }, [todayWindow]);

  const tomorrowWindowDuration = useMemo(() => {
    if (!tomorrowWindow.enabled) return 0;
    const s = timeToMinutes(tomorrowWindow.startTime);
    const e = timeToMinutes(tomorrowWindow.endTime);
    return Math.max(0, e - s);
  }, [tomorrowWindow]);

  // Generate deterministic smart plan
  const handleGeneratePlan = () => {
    const options: RecoveryPlanOptions = {
      todayWindow,
      tomorrowWindow,
      bufferMinutes: customBuffer,
    };
    const result = generateSmartRecoveryPlan(tasks, options);
    setPlanResult(result);
    setHasGenerated(true);
    setActiveTab('planner');
  };

  const toggleProposalApproval = (taskId: string) => {
    if (!planResult) return;
    setPlanResult(prev => {
      if (!prev) return null;
      return {
        ...prev,
        scheduled: prev.scheduled.map(p =>
          p.taskId === taskId ? { ...p, approved: !p.approved } : p
        ),
      };
    });
  };

  const handleUpdateProposalTime = (taskId: string, proposedDate: string, proposedTime: string) => {
    if (!planResult) return;
    setPlanResult(prev => {
      if (!prev) return null;
      return {
        ...prev,
        scheduled: prev.scheduled.map(p =>
          p.taskId === taskId ? { ...p, proposedDate, proposedTime } : p
        ),
      };
    });
  };

  const handleApplyApprovedPlan = () => {
    if (!planResult) return;
    const approvedList = planResult.scheduled.filter(p => p.approved);
    if (approvedList.length === 0) return;

    onApplyBatchReschedule(approvedList);
    setHasGenerated(false);
    setPlanResult(null);
    setActiveTab('missed');
  };

  const handleConfirmSkip = () => {
    if (!taskToSkip) return;
    onSkipTask(taskToSkip.id, skipReason.trim() || undefined);
    setTaskToSkip(null);
    setSkipReason('');
  };

  return (
    <div className="space-y-6">
      {/* Recovery Mode Dashboard Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-rose-500/10 via-amber-500/5 to-transparent border border-rose-200/80 dark:border-rose-900/50 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Smart Recovery Mode</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
              Recovery Dashboard
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Identify overdue commitments, set your available time windows for today and tomorrow, and generate a realistic, collision-free recovery schedule with your approval.
            </p>
          </div>

          {/* Quick Dashboard Stat Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 shrink-0">
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/60 text-center">
              <div className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400">
                {overdueTasks.length}
              </div>
              <div className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Missed Tasks
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/60 text-center">
              <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">
                {Math.floor(totalMissedMinutes / 60)}h {totalMissedMinutes % 60}m
              </div>
              <div className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Missed Time
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/60 text-center">
              <div className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400">
                {skippedTasks.length}
              </div>
              <div className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Skipped Tasks
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recovery Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2 text-xs font-bold overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('missed')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'missed'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>Overdue Tasks</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'missed' ? 'bg-rose-700 text-white' : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'}`}>
            {overdueTasks.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('planner')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'planner'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Smart Schedule Planner</span>
          {planResult && planResult.scheduled.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('skipped')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'skipped'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <SkipForward className="w-3.5 h-3.5" />
          <span>Skipped Tasks (Separate)</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'skipped' ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-900' : 'bg-zinc-200 dark:bg-zinc-700'}`}>
            {skippedTasks.length}
          </span>
        </button>
      </div>

      {/* TAB 1: OVERDUE COMMITMENTS (Complete Now, Reschedule, Skip) */}
      {activeTab === 'missed' && (
        <div className="space-y-4">
          {overdueTasks.length === 0 ? (
            <div className="p-12 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center shadow-sm">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                No Overdue Commitments!
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
                All scheduled tasks are up to date. When a task passes its due time without being completed, it will appear here for recovery.
              </p>
            </div>
          ) : (
            <>
              {/* Call to action to launch automated planner */}
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs sm:text-sm font-bold text-indigo-950 dark:text-indigo-200 block">
                    {overdueTasks.length} task{overdueTasks.length > 1 ? 's' : ''} awaiting action ({Math.floor(totalMissedMinutes / 60)}h {totalMissedMinutes % 60}m total)
                  </span>
                  <span className="text-[11px] sm:text-xs text-indigo-700 dark:text-indigo-300">
                    Use individual actions below or open the Smart Schedule Planner to allocate all tasks into your available time.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('planner')}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Configure &amp; Plan Recovery</span>
                </button>
              </div>

              {/* Tasks List */}
              <div className="space-y-3">
                {overdueTasks.map(task => (
                  <div
                    key={task.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-rose-200/90 dark:border-rose-900/60 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-rose-300"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                          Overdue
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getPriorityBadgeStyle(task.priority)}`}>
                          {task.priority} Priority
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {task.durationMinutes}m
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                        {task.title}
                      </h4>

                      {task.description && (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-1">
                          {task.description}
                        </p>
                      )}

                      <div className="mt-2 text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Was scheduled for: {formatDisplayDate(task.dueDate)} at {formatDisplayTime(task.dueTime)}</span>
                      </div>
                    </div>

                    {/* Actions: Complete Now, Reschedule, Skip (Requirement 3) */}
                    <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
                      {/* Complete Now */}
                      <button
                        type="button"
                        onClick={() => onToggleComplete(task)}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800/80 transition-colors flex items-center gap-1.5 cursor-pointer"
                        title="Mark task completed right now"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete Now</span>
                      </button>

                      {/* Reschedule */}
                      <button
                        type="button"
                        onClick={() => onRescheduleTask(task)}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                        title="Pick custom date & time"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Reschedule</span>
                      </button>

                      {/* Skip */}
                      <button
                        type="button"
                        onClick={() => setTaskToSkip(task)}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                        title="Skip and keep separate from completed tasks"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        <span>Skip</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: SMART SCHEDULE PLANNER (Requirements 4, 5, 6, 7, 8, 9, 11, 12) */}
      {activeTab === 'planner' && (
        <div className="space-y-6">
          {/* AVAILABLE TIME WINDOWS CONFIGURATION (Requirements 5 & 6) */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Set Your Available Recovery Time Windows
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Define when you are available today and tomorrow. The scheduler will never place tasks outside these windows.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Today's Window */}
              <div className={`p-4 rounded-2xl border transition-all ${
                todayWindow.enabled
                  ? 'border-indigo-300 dark:border-indigo-700/80 bg-indigo-50/20 dark:bg-indigo-950/20'
                  : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 opacity-60'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={todayWindow.enabled}
                      onChange={e => setTodayWindow({ ...todayWindow, enabled: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                      Today's Available Window
                    </span>
                  </label>
                  {todayWindow.enabled && (
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {Math.floor(todayWindowDuration / 60)}h {todayWindowDuration % 60}m capacity
                    </span>
                  )}
                </div>

                {todayWindow.enabled && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                        From Time
                      </label>
                      <input
                        type="time"
                        value={todayWindow.startTime}
                        onChange={e => setTodayWindow({ ...todayWindow, startTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                        Until Time
                      </label>
                      <input
                        type="time"
                        value={todayWindow.endTime}
                        onChange={e => setTodayWindow({ ...todayWindow, endTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Tomorrow's Window */}
              <div className={`p-4 rounded-2xl border transition-all ${
                tomorrowWindow.enabled
                  ? 'border-indigo-300 dark:border-indigo-700/80 bg-indigo-50/20 dark:bg-indigo-950/20'
                  : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 opacity-60'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={tomorrowWindow.enabled}
                      onChange={e => setTomorrowWindow({ ...tomorrowWindow, enabled: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                      Tomorrow's Available Window
                    </span>
                  </label>
                  {tomorrowWindow.enabled && (
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {Math.floor(tomorrowWindowDuration / 60)}h {tomorrowWindowDuration % 60}m capacity
                    </span>
                  )}
                </div>

                {tomorrowWindow.enabled && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                        From Time
                      </label>
                      <input
                        type="time"
                        value={tomorrowWindow.startTime}
                        onChange={e => setTomorrowWindow({ ...tomorrowWindow, startTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                        Until Time
                      </label>
                      <input
                        type="time"
                        value={tomorrowWindow.endTime}
                        onChange={e => setTomorrowWindow({ ...tomorrowWindow, endTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Buffer & Action Trigger */}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-zinc-600 dark:text-zinc-400">Mental recovery buffer:</span>
                <select
                  value={customBuffer}
                  onChange={e => setCustomBuffer(Number(e.target.value))}
                  className="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs cursor-pointer font-medium"
                >
                  <option value={10}>10 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={20}>20 minutes</option>
                  <option value={30}>30 minutes</option>
                </select>
                <span className="text-[11px] text-zinc-400 hidden sm:inline">(Prevents cognitive fatigue between tasks)</span>
              </div>

              <button
                type="button"
                onClick={handleGeneratePlan}
                disabled={overdueTasks.length === 0}
                className="px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Calculate Realistic Recovery Schedule</span>
              </button>
            </div>
          </div>

          {/* RESULTS DISPLAY: PROPOSALS & UNSCHEDULED WARNINGS */}
          {hasGenerated && planResult && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* APPROVAL STAGE (Requirement 8) */}
              <div className="p-6 rounded-3xl bg-indigo-50/40 dark:bg-indigo-950/20 border-2 border-indigo-200 dark:border-indigo-800/80 shadow-md space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-extrabold text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      <span>Proposed Schedule (Approval Required)</span>
                    </h3>
                    <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80 mt-0.5">
                      Review the calculated time slots below. Deadlines will NOT be altered without your explicit consent.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleApplyApprovedPlan}
                    disabled={planResult.scheduled.filter(p => p.approved).length === 0}
                    className="px-6 py-3 rounded-2xl text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 shadow-lg shadow-indigo-600/30 transition-all shrink-0 cursor-pointer"
                  >
                    Apply Approved Plan ({planResult.scheduled.filter(p => p.approved).length}/{planResult.scheduled.length})
                  </button>
                </div>

                {/* Plan proposals */}
                {planResult.scheduled.length === 0 ? (
                  <div className="p-6 text-center text-xs text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                    No tasks could be scheduled within the selected time window capacity. See unscheduled tasks below.
                  </div>
                ) : (
                  <div className="space-y-3 pt-2">
                    {planResult.scheduled.map(proposal => (
                      <div
                        key={proposal.taskId}
                        className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                          proposal.approved
                            ? 'bg-white dark:bg-zinc-900 border-indigo-300 dark:border-indigo-700/80 shadow-sm'
                            : 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 opacity-60'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          {/* Approval Checkbox */}
                          <button
                            type="button"
                            onClick={() => toggleProposalApproval(proposal.taskId)}
                            className={`mt-1 w-6 h-6 rounded-lg flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                              proposal.approved
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800'
                            }`}
                            title="Toggle approval for this task"
                          >
                            {proposal.approved && <Check className="w-4 h-4 stroke-[3]" />}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 truncate">
                                {proposal.taskTitle}
                              </h4>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border capitalize ${getPriorityBadgeStyle(proposal.priority)}`}>
                                  {proposal.priority} Priority
                                </span>
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                                  {proposal.durationMinutes}m
                                </span>
                              </div>
                            </div>

                            {/* Timeline Diff */}
                            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                              <span className="text-zinc-400 dark:text-zinc-500 line-through">
                                Was: {formatDisplayDate(proposal.originalDate)} at {formatDisplayTime(proposal.originalTime)}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-indigo-500" />
                              <span className="font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800">
                                Proposed: {formatDisplayDate(proposal.proposedDate)} at {formatDisplayTime(proposal.proposedTime)}
                              </span>
                            </div>

                            {/* Rationale (Requirement 9) */}
                            <div className="mt-2 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800 flex items-start gap-2">
                              <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                <strong className="text-zinc-700 dark:text-zinc-300">Rationale: </strong>
                                {proposal.rationale}
                              </p>
                            </div>

                            {/* Inline adjustment inputs */}
                            <div className="mt-2.5 flex items-center gap-3 text-xs text-zinc-500">
                              <span>Adjust proposed slot:</span>
                              <input
                                type="date"
                                value={proposal.proposedDate}
                                onChange={e => handleUpdateProposalTime(proposal.taskId, e.target.value, proposal.proposedTime)}
                                className="px-2 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[11px]"
                              />
                              <input
                                type="time"
                                value={proposal.proposedTime}
                                onChange={e => handleUpdateProposalTime(proposal.taskId, proposal.proposedDate, e.target.value)}
                                className="px-2 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[11px]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* UNSCHEDULED TASKS SECTION (Requirement 12) */}
              {planResult.unscheduled.length > 0 && (
                <div className="p-6 rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 text-amber-950 dark:text-amber-200 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-amber-900 dark:text-amber-300">
                        {planResult.unscheduled.length} Task{planResult.unscheduled.length > 1 ? 's' : ''} Could Not Be Scheduled (Capacity Exceeded)
                      </h4>
                      <p className="text-xs text-amber-800/90 dark:text-amber-300/90 mt-0.5 leading-relaxed">
                        There was not enough continuous free time in your configured windows for these tasks. Review the explanations and recommended actions below:
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    {planResult.unscheduled.map(unscheduled => (
                      <div
                        key={unscheduled.taskId}
                        className="p-4 rounded-2xl bg-white/90 dark:bg-zinc-900/90 border border-amber-300/80 dark:border-amber-900/60 text-zinc-900 dark:text-zinc-100 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <h5 className="text-sm font-bold truncate">
                            {unscheduled.taskTitle}
                          </h5>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border capitalize ${getPriorityBadgeStyle(unscheduled.priority)}`}>
                            {unscheduled.priority}
                          </span>
                        </div>

                        <div className="text-xs text-zinc-600 dark:text-zinc-400 space-y-1">
                          <p>
                            <strong className="text-amber-700 dark:text-amber-400">Why it was not scheduled: </strong>
                            {unscheduled.reason}
                          </p>
                          <p>
                            <strong className="text-indigo-600 dark:text-indigo-400">Suggestion: </strong>
                            {unscheduled.suggestion}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SKIPPED / DEFERRED TASKS (Requirement 10: Keep separate from completed) */}
      {activeTab === 'skipped' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="font-bold text-zinc-900 dark:text-zinc-100 block mb-0.5">
              Skipped Tasks Archive
            </span>
            Skipped tasks are intentionally kept separate from completed tasks so your productivity rate and streaks accurately reflect actual execution. You can reactivate them anytime.
          </div>

          {skippedTasks.length === 0 ? (
            <div className="p-10 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center">
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                No skipped tasks yet.
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Tasks you skip during recovery will be stored here safely.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {skippedTasks.map(task => (
                <div
                  key={task.id}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 opacity-80"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                        Skipped
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getPriorityBadgeStyle(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-zinc-800 dark:text-zinc-200">
                      {task.title}
                    </h4>

                    {task.skipReason && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 italic">
                        Reason: "{task.skipReason}"
                      </p>
                    )}

                    <span className="text-[11px] text-zinc-400 block mt-1.5">
                      Originally scheduled: {formatDisplayDate(task.dueDate)} at {formatDisplayTime(task.dueTime)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => onRestoreSkippedTask(task.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Reactivate Task</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SKIP TASK MODAL (Requirement 3 & 10) */}
      {taskToSkip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                  <SkipForward className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Skip / Defer Task
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTaskToSkip(null)}
                className="p-1.5 rounded-xl text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Skipping <strong className="text-zinc-900 dark:text-zinc-100">"{taskToSkip.title}"</strong> will remove it from the overdue recovery queue while keeping it cleanly separated from completed tasks.
            </p>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Optional Reason (for your records):
              </label>
              <input
                type="text"
                value={skipReason}
                onChange={e => setSkipReason(e.target.value)}
                placeholder="e.g. Blocked on stakeholder feedback, deferring..."
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setTaskToSkip(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSkip}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-zinc-900 dark:bg-white dark:text-zinc-900 hover:bg-zinc-800 cursor-pointer shadow-sm"
              >
                Confirm Skip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
