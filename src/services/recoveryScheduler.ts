import { Task, RecoveryProposal, Priority, UnscheduledTask, RecoveryPlanResult } from '../types/todo';
import {
  isTaskOverdue,
  getTodayDateString,
  getRelativeDayString,
  timeToMinutes,
  minutesToTime,
  formatDisplayTime,
  formatDisplayDate,
} from '../utils/dateUtils';

export interface TimeWindowConfig {
  enabled: boolean;
  startTime: string; // "17:00"
  endTime: string;   // "21:00"
}

export interface RecoveryPlanOptions {
  todayWindow: TimeWindowConfig;
  tomorrowWindow: TimeWindowConfig;
  bufferMinutes: number; // 15
}

interface TimeSlot {
  start: number; // minutes from midnight
  end: number;
}

/**
 * Priority weighting for scheduler
 */
const PRIORITY_WEIGHTS: Record<Priority, number> = {
  high: 300,
  medium: 200,
  low: 100,
};

/**
 * Finds all overdue and missed tasks in the task database
 */
export function getOverdueTasks(tasks: Task[]): Task[] {
  return tasks.filter(t => !t.completed && !t.skipped && isTaskOverdue(t));
}

/**
 * Finds all skipped tasks
 */
export function getSkippedTasks(tasks: Task[]): Task[] {
  return tasks.filter(t => !t.completed && t.skipped === true);
}

/**
 * Generates an intelligent, deterministic rule-based recovery schedule
 */
export function generateSmartRecoveryPlan(
  allTasks: Task[],
  options: RecoveryPlanOptions
): RecoveryPlanResult {
  const overdueTasks = getOverdueTasks(allTasks);

  const today = getTodayDateString();
  const tomorrow = getRelativeDayString(1);

  // Compute total available window capacity in minutes
  const todayWindowStart = timeToMinutes(options.todayWindow.startTime || '17:00');
  const todayWindowEnd = timeToMinutes(options.todayWindow.endTime || '21:00');
  const totalAvailableToday = options.todayWindow.enabled ? Math.max(0, todayWindowEnd - todayWindowStart) : 0;

  const tomorrowWindowStart = timeToMinutes(options.tomorrowWindow.startTime || '09:00');
  const tomorrowWindowEnd = timeToMinutes(options.tomorrowWindow.endTime || '18:00');
  const totalAvailableTomorrow = options.tomorrowWindow.enabled ? Math.max(0, tomorrowWindowEnd - tomorrowWindowStart) : 0;

  if (overdueTasks.length === 0) {
    return {
      scheduled: [],
      unscheduled: [],
      totalAvailableMinutesToday: totalAvailableToday,
      totalAvailableMinutesTomorrow: totalAvailableTomorrow,
      usedMinutesToday: 0,
      usedMinutesTomorrow: 0,
    };
  }

  // Sort overdue tasks:
  // 1. Priority (High first)
  // 2. Deadline Urgency (older overdue date/time first)
  // 3. Shorter duration first to maximize momentum
  const nowTime = new Date().getTime();
  const sortedOverdue = [...overdueTasks].sort((a, b) => {
    const pDiff = PRIORITY_WEIGHTS[b.priority] - PRIORITY_WEIGHTS[a.priority];
    if (pDiff !== 0) return pDiff;

    const aDueTime = new Date(`${a.dueDate}T${a.dueTime || '00:00'}:00`).getTime();
    const bDueTime = new Date(`${b.dueDate}T${b.dueTime || '00:00'}:00`).getTime();
    const dueDiff = aDueTime - bDueTime; // older first
    if (dueDiff !== 0) return dueDiff;

    return (a.durationMinutes || 30) - (b.durationMinutes || 30);
  });

  // Existing commitments (not completed, not skipped, not overdue)
  const existingActiveTasks = allTasks.filter(t => !t.completed && !t.skipped && !isTaskOverdue(t));

  const scheduledProposals: RecoveryProposal[] = [];
  const unscheduledTasks: UnscheduledTask[] = [];

  let usedMinutesToday = 0;
  let usedMinutesTomorrow = 0;

  for (const task of sortedOverdue) {
    const duration = task.durationMinutes || 30;
    const buffer = options.bufferMinutes || 10;
    let placed = false;

    // 1. Try Today's Window (if enabled)
    if (options.todayWindow.enabled) {
      const todaySlot = findFreeSlotInWindow(
        today,
        todayWindowStart,
        todayWindowEnd,
        duration,
        buffer,
        existingActiveTasks,
        scheduledProposals
      );

      if (todaySlot) {
        const proposedTime = minutesToTime(todaySlot.start);
        const endTime = minutesToTime(todaySlot.end);

        let rationale = '';
        if (task.priority === 'high') {
          rationale = `High Priority Urgency: Scheduled into earliest available slot today (${formatDisplayTime(proposedTime)}–${formatDisplayTime(endTime)}) with a ${buffer}m recovery buffer.`;
        } else {
          rationale = `Today Evening Focus: Placed in open window (${duration}m) without colliding with other commitments.`;
        }

        scheduledProposals.push({
          taskId: task.id,
          taskTitle: task.title,
          durationMinutes: duration,
          priority: task.priority,
          energyLevel: task.energyLevel,
          originalDate: task.dueDate,
          originalTime: task.dueTime,
          proposedDate: today,
          proposedTime,
          rationale,
          approved: true,
        });

        usedMinutesToday += duration + buffer;
        placed = true;
      }
    }

    // 2. If not placed today, try Tomorrow's Window (if enabled)
    if (!placed && options.tomorrowWindow.enabled) {
      const tomorrowSlot = findFreeSlotInWindow(
        tomorrow,
        tomorrowWindowStart,
        tomorrowWindowEnd,
        duration,
        buffer,
        existingActiveTasks,
        scheduledProposals
      );

      if (tomorrowSlot) {
        const proposedTime = minutesToTime(tomorrowSlot.start);
        const endTime = minutesToTime(tomorrowSlot.end);

        let rationale = '';
        if (!options.todayWindow.enabled) {
          rationale = `Tomorrow Priority Window: Allocated at ${formatDisplayTime(proposedTime)} (${duration}m) as requested.`;
        } else {
          rationale = `Spillover from Today: Today's window was full; scheduled in Tomorrow's dedicated focus block at ${formatDisplayTime(proposedTime)} with ${buffer}m buffer.`;
        }

        scheduledProposals.push({
          taskId: task.id,
          taskTitle: task.title,
          durationMinutes: duration,
          priority: task.priority,
          energyLevel: task.energyLevel,
          originalDate: task.dueDate,
          originalTime: task.dueTime,
          proposedDate: tomorrow,
          proposedTime,
          rationale,
          approved: true,
        });

        usedMinutesTomorrow += duration + buffer;
        placed = true;
      }
    }

    // 3. If cannot fit in today or tomorrow windows -> mark as Unscheduled (Requirement 12)
    if (!placed) {
      let reason = '';
      let suggestion = '';

      if (!options.todayWindow.enabled && !options.tomorrowWindow.enabled) {
        reason = 'Both Today and Tomorrow recovery windows are disabled.';
        suggestion = 'Enable at least one recovery time window to allow slot allocation.';
      } else {
        const totalNeeded = duration + buffer;
        reason = `Task requires ${duration}m (+${buffer}m buffer). Both Today and Tomorrow available windows do not have a continuous free block large enough.`;
        suggestion = `Expand Tomorrow's available window past ${formatDisplayTime(options.tomorrowWindow.endTime || '18:00')} or break this task into smaller 15–20m segments.`;
      }

      unscheduledTasks.push({
        taskId: task.id,
        taskTitle: task.title,
        priority: task.priority,
        durationMinutes: duration,
        energyLevel: task.energyLevel,
        reason,
        suggestion,
      });
    }
  }

  return {
    scheduled: scheduledProposals,
    unscheduled: unscheduledTasks,
    totalAvailableMinutesToday: totalAvailableToday,
    totalAvailableMinutesTomorrow: totalAvailableTomorrow,
    usedMinutesToday,
    usedMinutesTomorrow,
  };
}

/**
 * Finds a free slot inside the given window bounds [windowStart, windowEnd]
 * that does not overlap existing commitments or already scheduled proposals
 */
function findFreeSlotInWindow(
  date: string,
  windowStart: number,
  windowEnd: number,
  durationMinutes: number,
  bufferMinutes: number,
  existingTasks: Task[],
  proposals: RecoveryProposal[]
): TimeSlot | null {
  // If window is invalid or too small for task
  if (windowEnd - windowStart < durationMinutes) {
    return null;
  }

  // Collect busy intervals for this date
  const busySlots: TimeSlot[] = [];

  // Existing commitments
  for (const t of existingTasks) {
    if (t.dueDate === date && t.dueTime) {
      const s = timeToMinutes(t.dueTime);
      const e = s + (t.durationMinutes || 30);
      busySlots.push({ start: s, end: e });
    }
  }

  // Already assigned recovery proposals
  for (const p of proposals) {
    if (p.proposedDate === date && p.proposedTime) {
      const s = timeToMinutes(p.proposedTime);
      const e = s + p.durationMinutes;
      busySlots.push({ start: s, end: e });
    }
  }

  // Sort busy slots by start time
  busySlots.sort((a, b) => a.start - b.start);

  let candidateStart = windowStart;

  while (candidateStart + durationMinutes <= windowEnd) {
    const candidateEnd = candidateStart + durationMinutes;

    // Check collision with busy slots (with buffer)
    const collision = busySlots.find(b => {
      const busyWithBufferStart = Math.max(0, b.start - bufferMinutes);
      const busyWithBufferEnd = b.end + bufferMinutes;
      return candidateStart < busyWithBufferEnd && candidateEnd > busyWithBufferStart;
    });

    if (!collision) {
      return { start: candidateStart, end: candidateEnd };
    }

    // Jump past collision
    candidateStart = collision.end + bufferMinutes;
  }

  return null;
}
