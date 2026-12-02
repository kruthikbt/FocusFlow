import { Task, UserPreferences, StreakData, DayCompletionRecord } from '../types/todo';
import { getTodayDateString, getRelativeDayString } from '../utils/dateUtils';

const STORAGE_KEY_TASKS = 'krono_tasks_v2';
const STORAGE_KEY_PREFS = 'krono_preferences_v2';
const STORAGE_KEY_STREAK = 'krono_streak_v2';

export const DEFAULT_PREFERENCES: UserPreferences = {
  userName: 'Alex',
  workDayStart: '09:00',
  workDayEnd: '18:00',
  recoveryBufferMinutes: 15,
  dailyTaskGoal: 4,
  theme: 'dark',
  soundEnabled: true,
  recoveryTokens: 0,
  streakProtectionUsedCount: 0,
};

/**
 * Clean day-0 history: 7 days with 0 scheduled, 0 completed, 0 productive
 */
export function generateZeroStreakHistory(): DayCompletionRecord[] {
  const history: DayCompletionRecord[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = getRelativeDayString(-i);
    history.push({
      date,
      totalScheduled: 0,
      completedCount: 0,
      isProductive: false,
      usedProtection: false,
    });
  }
  return history;
}

/**
 * Optional sample tasks if user explicitly requests them
 */
export function generateSeedTasks(): Task[] {
  const today = getTodayDateString();
  const yesterday = getRelativeDayString(-1);
  const tomorrow = getRelativeDayString(1);

  return [
    {
      id: 'sample-task-1',
      title: 'Review System Architecture RFC',
      description: 'Audit the microservices communication diagram and document edge-case failovers.',
      dueDate: yesterday,
      dueTime: '15:00',
      durationMinutes: 45,
      priority: 'high',
      category: 'Coding',
      energyLevel: 'high',
      completed: false,
      reminder: true,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'sample-task-2',
      title: 'Morning stretch and 20m mobility workout',
      description: 'Full-body stretches, core activation, and hydration.',
      dueDate: today,
      dueTime: '08:00',
      durationMinutes: 20,
      priority: 'medium',
      category: 'Health',
      energyLevel: 'low',
      completed: false,
      reminder: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-task-3',
      title: 'Prepare presentation deck for Product Demo',
      description: 'Draft the key value propositions, screenshots, and roadmap milestones.',
      dueDate: tomorrow,
      dueTime: '10:00',
      durationMinutes: 60,
      priority: 'high',
      category: 'Work',
      energyLevel: 'high',
      completed: false,
      reminder: true,
      createdAt: new Date().toISOString(),
    },
  ];
}

/**
 * Load tasks: default to empty array (0 tasks for Day 0)
 */
export function loadTasksFromStorage(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TASKS);
    if (!raw) {
      saveTasksToStorage([]);
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    saveTasksToStorage([]);
    return [];
  } catch (err) {
    console.error('Failed to load tasks from localStorage', err);
    return [];
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage', err);
  }
}

export function loadPreferencesFromStorage(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (!raw) {
      savePreferencesToStorage(DEFAULT_PREFERENCES);
      return DEFAULT_PREFERENCES;
    }
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferencesToStorage(prefs: UserPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save preferences', err);
  }
}

/**
 * Load streak data: default to pristine Day 0 (all values 0)
 */
export function loadStreakDataFromStorage(): StreakData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STREAK);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }

  const initialHistory = generateZeroStreakHistory();
  const streakData: StreakData = {
    currentStreak: 0,
    longestStreak: 0,
    totalProductiveDays: 0,
    weeklyScore: 0,
    history: initialHistory,
    lastActiveDate: undefined,
  };
  saveStreakDataToStorage(streakData);
  return streakData;
}

export function saveStreakDataToStorage(data: StreakData): void {
  try {
    localStorage.setItem(STORAGE_KEY_STREAK, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save streak data', err);
  }
}

/**
 * Export all app data as downloadable JSON
 */
export function exportAppData(): string {
  const data = {
    version: '2.0',
    exportDate: new Date().toISOString(),
    tasks: loadTasksFromStorage(),
    preferences: loadPreferencesFromStorage(),
    streak: loadStreakDataFromStorage(),
  };
  return JSON.stringify(data, null, 2);
}

/**
 * Import app data from JSON string
 */
export function importAppData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (Array.isArray(data.tasks)) {
      saveTasksToStorage(data.tasks);
    }
    if (data.preferences) {
      savePreferencesToStorage(data.preferences);
    }
    if (data.streak) {
      saveStreakDataToStorage(data.streak);
    }
    return true;
  } catch (err) {
    console.error('Failed to import app data', err);
    return false;
  }
}

/**
 * Reset application to pristine Day 0 (all 0s)
 */
export function resetToDayZeroData(): { tasks: Task[]; prefs: UserPreferences; streak: StreakData } {
  const tasks: Task[] = [];
  const prefs: UserPreferences = { ...DEFAULT_PREFERENCES, recoveryTokens: 0, streakProtectionUsedCount: 0 };
  const streak: StreakData = {
    currentStreak: 0,
    longestStreak: 0,
    totalProductiveDays: 0,
    weeklyScore: 0,
    history: generateZeroStreakHistory(),
    lastActiveDate: undefined,
  };

  saveTasksToStorage(tasks);
  savePreferencesToStorage(prefs);
  saveStreakDataToStorage(streak);

  return { tasks, prefs, streak };
}

/**
 * Load sample demo data on explicit user request
 */
export function loadSampleDemoData(): { tasks: Task[]; prefs: UserPreferences; streak: StreakData } {
  const tasks = generateSeedTasks();
  const prefs: UserPreferences = { ...DEFAULT_PREFERENCES, recoveryTokens: 1 };
  const streak: StreakData = {
    currentStreak: 1,
    longestStreak: 1,
    totalProductiveDays: 1,
    weeklyScore: 25,
    history: generateZeroStreakHistory(),
    lastActiveDate: getTodayDateString(),
  };

  saveTasksToStorage(tasks);
  savePreferencesToStorage(prefs);
  saveStreakDataToStorage(streak);

  return { tasks, prefs, streak };
}
