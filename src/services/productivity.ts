import { Task, StreakData, DayCompletionRecord, UserPreferences } from '../types/todo';
import { getTodayDateString, getRelativeDayString, isTaskOverdue, isTaskToday } from '../utils/dateUtils';

export interface DailyStats {
  totalScheduledToday: number;
  completedToday: number;
  pendingToday: number;
  overdueCount: number;
  completionRate: number; // 0 - 100
  isProductiveToday: boolean;
}

export interface WeeklyTrendData {
  weeklyScore: number;
  totalScheduledThisWeek: number;
  totalCompletedThisWeek: number;
  weeklyCompletionRate: number;
  activeDaysThisWeek: number;
  trendDirection: 'up' | 'steady' | 'down' | 'baseline';
  trendLabel: string;
  momentumDescription: string;
  formulaDetails: {
    completionPortion: number;
    habitPortion: number;
    activeDays: number;
  };
}

/**
 * Calculates current day's real-time productivity statistics based on tasks scheduled for today.
 */
export function calculateDailyStats(tasks: Task[], dailyGoal: number = 4): DailyStats {
  const activeTasks = tasks.filter(t => !t.skipped);
  const todayTasks = activeTasks.filter(isTaskToday);
  const totalScheduledToday = todayTasks.length;
  const completedToday = todayTasks.filter(t => t.completed).length;
  const pendingToday = todayTasks.filter(t => !t.completed).length;
  const overdueCount = tasks.filter(t => isTaskOverdue(t)).length;

  const completionRate = totalScheduledToday > 0
    ? Math.round((completedToday / totalScheduledToday) * 100)
    : (completedToday > 0 ? 100 : 0);

  // A day qualifies as Productive if:
  // 1) >= 70% of scheduled tasks are completed (with at least 1 task scheduled)
  // OR 2) Completed tasks >= daily goal (e.g. 4 tasks) with at least 1 completed task
  const isProductiveToday = (totalScheduledToday > 0 && completionRate >= 70) || (completedToday >= dailyGoal && completedToday > 0);

  return {
    totalScheduledToday,
    completedToday,
    pendingToday,
    overdueCount,
    completionRate,
    isProductiveToday,
  };
}

/**
 * Synchronizes rolling 7-day history directly with the active task list.
 * This guarantees zero double-counting, handles task uncompleting/reopening,
 * task edits, and task deletions without state drift.
 */
export function syncStreakHistoryWithTasks(
  existingHistory: DayCompletionRecord[],
  tasks: Task[],
  dailyGoal: number = 4
): DayCompletionRecord[] {
  const historyMap = new Map<string, DayCompletionRecord>();
  existingHistory.forEach(record => {
    historyMap.set(record.date, { ...record });
  });

  const rollingDates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    rollingDates.push(getRelativeDayString(-i));
  }

  const activeTasks = tasks.filter(t => !t.skipped);

  const syncedHistory: DayCompletionRecord[] = rollingDates.map(date => {
    const existing = historyMap.get(date);
    const tasksOnDate = activeTasks.filter(t => t.dueDate === date);

    let totalScheduled = tasksOnDate.length;
    let completedCount = tasksOnDate.filter(t => t.completed).length;
    const usedProtection = existing?.usedProtection || false;

    // If there were no live tasks for an older date, fall back to preserved historical record
    if (tasksOnDate.length === 0 && existing && existing.totalScheduled > 0) {
      totalScheduled = existing.totalScheduled;
      completedCount = existing.completedCount;
    }

    const rate = totalScheduled > 0 ? (completedCount / totalScheduled) * 100 : 0;
    const isProductive = usedProtection ||
      (totalScheduled > 0 && rate >= 70) ||
      (completedCount >= dailyGoal && completedCount > 0);

    return {
      date,
      totalScheduled,
      completedCount,
      isProductive,
      usedProtection,
    };
  });

  return syncedHistory;
}

/**
 * Calculates weekly consistency score and detailed trends over rolling 7-day window.
 * 
 * Formula:
 * - 70% Execution Efficiency: (Total Completed / Total Scheduled) capped at 1.0 * 70
 * - 30% Habit Frequency: (Productive or Protected Days / 7) * 30
 * Total = min(100, Math.round(completionPortion + habitPortion))
 */
export function calculateWeeklyConsistency(
  history: DayCompletionRecord[],
  todayStats: DailyStats
): { weeklyScore: number; formulaDetails: { completionPortion: number; habitPortion: number; activeDays: number } } {
  const last7Days = history.slice(-7);

  const totalScheduled = last7Days.reduce((acc, d) => acc + d.totalScheduled, 0);
  const totalCompleted = last7Days.reduce((acc, d) => acc + d.completedCount, 0);
  const activeDays = last7Days.filter(d => d.isProductive || d.usedProtection).length;

  const rawCompletionRate = totalScheduled > 0 ? (totalCompleted / totalScheduled) : (totalCompleted > 0 ? 1 : 0);
  const completionPortion = Math.min(1, rawCompletionRate) * 70;
  const habitPortion = (activeDays / 7) * 30;
  const weeklyScore = totalScheduled === 0 && totalCompleted === 0 && activeDays === 0
    ? 0
    : Math.min(100, Math.round(completionPortion + habitPortion));

  return {
    weeklyScore,
    formulaDetails: {
      completionPortion: Math.round(completionPortion),
      habitPortion: Math.round(habitPortion),
      activeDays,
    },
  };
}

/**
 * Analyzes weekly trends and trajectory
 */
export function calculateWeeklyTrends(
  history: DayCompletionRecord[],
  todayStats: DailyStats
): WeeklyTrendData {
  const last7Days = history.slice(-7);
  const totalScheduledThisWeek = last7Days.reduce((acc, d) => acc + d.totalScheduled, 0);
  const totalCompletedThisWeek = last7Days.reduce((acc, d) => acc + d.completedCount, 0);
  const activeDaysThisWeek = last7Days.filter(d => d.isProductive || d.usedProtection).length;

  const weeklyCompletionRate = totalScheduledThisWeek > 0
    ? Math.round((totalCompletedThisWeek / totalScheduledThisWeek) * 100)
    : (totalCompletedThisWeek > 0 ? 100 : 0);

  const { weeklyScore, formulaDetails } = calculateWeeklyConsistency(history, todayStats);

  // Compare recent half of the week (last 3 days) to earlier half (first 3 days)
  const firstHalf = last7Days.slice(0, 3);
  const secondHalf = last7Days.slice(3, 6);

  const firstHalfDone = firstHalf.reduce((sum, d) => sum + d.completedCount, 0);
  const secondHalfDone = secondHalf.reduce((sum, d) => sum + d.completedCount, 0);

  let trendDirection: 'up' | 'steady' | 'down' | 'baseline' = 'baseline';
  let trendLabel = 'Establishing Baseline';
  let momentumDescription = 'Log daily tasks to build momentum and see weekly trends.';

  if (totalCompletedThisWeek === 0 && totalScheduledThisWeek === 0) {
    trendDirection = 'baseline';
    trendLabel = 'Day 0 Baseline';
    momentumDescription = 'No tasks recorded this week yet. Complete your first planned task to ignite your trend line.';
  } else if (secondHalfDone > firstHalfDone) {
    trendDirection = 'up';
    trendLabel = `Accelerating (+${secondHalfDone - firstHalfDone} tasks)`;
    momentumDescription = 'Higher task velocity in the past 3 days compared to earlier this week.';
  } else if (secondHalfDone < firstHalfDone && firstHalfDone > 0) {
    trendDirection = 'down';
    trendLabel = 'Slight Deceleration';
    momentumDescription = 'Pace has slowed slightly. Pick a low-energy task or use Smart Recovery to get back on track.';
  } else if (totalCompletedThisWeek > 0) {
    trendDirection = 'steady';
    trendLabel = 'Stable Cadence';
    momentumDescription = 'Consistent daily throughput maintained across your 7-day window.';
  }

  return {
    weeklyScore,
    totalScheduledThisWeek,
    totalCompletedThisWeek,
    weeklyCompletionRate,
    activeDaysThisWeek,
    trendDirection,
    trendLabel,
    momentumDescription,
    formulaDetails,
  };
}

/**
 * Evaluates current streak, longest streak, and token eligibility.
 * Ensures:
 * - Streaks update automatically when tasks are completed or reopened without double counting.
 * - Recovery tokens are earned once per 3-day consecutive productive milestone (3, 6, 9...).
 * - Maximum token balance is strictly capped at 3.
 * - Anti-gaming: task creation without completion does not award points or tokens.
 */
export function evaluateStreakAndTokens(
  currentStreakData: StreakData,
  tasks: Task[],
  dailyGoal: number,
  currentTokens: number
): { streakData: StreakData; newTokens: number; tokenEarned: boolean } {
  const today = getTodayDateString();
  const todayStats = calculateDailyStats(tasks, dailyGoal);

  // Synchronize history directly from tasks
  const syncedHistory = syncStreakHistoryWithTasks(currentStreakData.history, tasks, dailyGoal);

  // Calculate current streak walking backward from today or yesterday
  // Sorted chronologically descending (newest first)
  const sortedDesc = [...syncedHistory].sort((a, b) => b.date.localeCompare(a.date));

  let currentStreak = 0;
  const todayRecord = sortedDesc.find(r => r.date === today);
  const isTodayProductiveOrProtected = Boolean(todayRecord?.isProductive || todayRecord?.usedProtection);

  // If today is already productive, start counting from today
  if (isTodayProductiveOrProtected) {
    for (const record of sortedDesc) {
      if (record.isProductive || record.usedProtection) {
        currentStreak++;
      } else {
        break;
      }
    }
  } else {
    // If today is NOT yet productive, check starting from yesterday so user doesn't lose streak mid-day
    const yesterdayRecord = sortedDesc.find(r => r.date !== today);
    if (yesterdayRecord && (yesterdayRecord.isProductive || yesterdayRecord.usedProtection)) {
      for (const record of sortedDesc) {
        if (record.date === today) continue; // skip in-progress today
        if (record.isProductive || record.usedProtection) {
          currentStreak++;
        } else {
          break;
        }
      }
    } else {
      currentStreak = 0;
    }
  }

  const longestStreak = Math.max(currentStreakData.longestStreak || 0, currentStreak);
  const totalProductiveDays = syncedHistory.filter(h => h.isProductive || h.usedProtection).length;
  const { weeklyScore } = calculateWeeklyConsistency(syncedHistory, todayStats);

  // Token milestone evaluation:
  // Award 1 token per 3-day milestone (3, 6, 9, 12, etc.)
  // Capped at 3 max tokens
  let newTokens = currentTokens;
  let tokenEarned = false;
  const awardedMilestones = new Set(currentStreakData.awardedMilestones || []);

  if (currentStreak >= 3) {
    const currentMilestone = Math.floor(currentStreak / 3) * 3;
    if (currentMilestone > 0 && !awardedMilestones.has(currentMilestone)) {
      awardedMilestones.add(currentMilestone);
      if (newTokens < 3) {
        newTokens = Math.min(3, newTokens + 1);
        tokenEarned = true;
      }
    }
  }

  // Clean up higher milestones if streak dropped (e.g. uncompleted task) so they can be re-earned legitimately
  const updatedMilestones = Array.from(awardedMilestones).filter(m => m <= Math.max(3, currentStreak));

  const updatedStreakData: StreakData = {
    currentStreak,
    longestStreak,
    totalProductiveDays,
    weeklyScore,
    history: syncedHistory,
    lastActiveDate: isTodayProductiveOrProtected ? today : currentStreakData.lastActiveDate,
    awardedMilestones: updatedMilestones,
  };

  return {
    streakData: updatedStreakData,
    newTokens,
    tokenEarned,
  };
}

/**
 * Spends 1 Recovery Token to protect a missed day's streak.
 * Converts the target date record to usedProtection = true.
 */
export function applyStreakProtection(
  currentStreakData: StreakData,
  prefs: UserPreferences,
  targetDate: string,
  tasks: Task[]
): { success: boolean; updatedStreak: StreakData; updatedPrefs: UserPreferences; message: string } {
  if (prefs.recoveryTokens <= 0) {
    return {
      success: false,
      updatedStreak: currentStreakData,
      updatedPrefs: prefs,
      message: 'No recovery tokens available. Earn tokens by maintaining a 3-day productive streak.',
    };
  }

  const updatedHistory = currentStreakData.history.map(record => {
    if (record.date === targetDate) {
      return { ...record, usedProtection: true, isProductive: true };
    }
    return record;
  });

  const updatedPrefs: UserPreferences = {
    ...prefs,
    recoveryTokens: Math.max(0, prefs.recoveryTokens - 1),
    streakProtectionUsedCount: (prefs.streakProtectionUsedCount || 0) + 1,
  };

  const streakWithProtection: StreakData = {
    ...currentStreakData,
    history: updatedHistory,
  };

  // Recalculate streak with the new protected day
  const { streakData: reevaluatedStreak } = evaluateStreakAndTokens(
    streakWithProtection,
    tasks,
    prefs.dailyTaskGoal,
    updatedPrefs.recoveryTokens
  );

  return {
    success: true,
    updatedStreak: reevaluatedStreak,
    updatedPrefs,
    message: `Streak Protection active! 1 Recovery Token consumed to protect your streak for ${targetDate}.`,
  };
}

/**
 * Generates personalized, context-rich motivational message
 */
export function getMotivationalMessage(
  stats: DailyStats,
  currentStreak: number
): { title: string; subtitle: string; tone: 'neutral' | 'motivational' | 'warning' | 'celebratory' } {
  if (stats.overdueCount > 0 && stats.completionRate < 50) {
    return {
      title: 'Course correction ready',
      subtitle: `${stats.overdueCount} task${stats.overdueCount > 1 ? 's' : ''} fell behind schedule. Open Smart Recovery Mode to reschedule without stress.`,
      tone: 'warning',
    };
  }

  if (stats.completionRate === 100 && stats.totalScheduledToday > 0) {
    return {
      title: 'Flawless execution today!',
      subtitle: `All ${stats.totalScheduledToday} daily tasks completed. You're maintaining an impressive ${currentStreak}-day streak!`,
      tone: 'celebratory',
    };
  }

  if (stats.completionRate >= 75) {
    return {
      title: 'Outstanding velocity',
      subtitle: `You're at ${stats.completionRate}% completion! Only ${stats.pendingToday} task${stats.pendingToday > 1 ? 's' : ''} left to wrap up today's goals.`,
      tone: 'motivational',
    };
  }

  if (stats.completionRate >= 40) {
    return {
      title: 'Strong momentum building',
      subtitle: `Halfway there! Keep your focus blocks tight and take small breaths between tasks.`,
      tone: 'motivational',
    };
  }

  if (stats.completedToday > 0) {
    return {
      title: 'First win secured',
      subtitle: `Great work breaking the inertia. Choose your next task based on your current energy level.`,
      tone: 'neutral',
    };
  }

  if (stats.totalScheduledToday === 0) {
    return {
      title: 'Welcome to Day 0!',
      subtitle: 'Your canvas is clean. Add your first task and begin building your productivity streak with intention.',
      tone: 'neutral',
    };
  }

  return {
    title: 'Design your day with intention',
    subtitle: `${stats.totalScheduledToday} task${stats.totalScheduledToday === 1 ? '' : 's'} lined up. Start with a quick win or an energy-matched priority.`,
    tone: 'neutral',
  };
}
