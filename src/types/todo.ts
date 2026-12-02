export type Priority = 'low' | 'medium' | 'high';
export type EnergyLevel = 'low' | 'medium' | 'high';
export type Category = 'Study' | 'Coding' | 'Personal' | 'Health' | 'Work' | 'Other';
export type TaskStatus = 'pending' | 'completed';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm (24h)
  durationMinutes: number; // e.g. 15, 30, 45, 60, 90, 120
  priority: Priority;
  category: Category;
  energyLevel: EnergyLevel;
  completed: boolean;
  completedAt?: string; // ISO date string
  skipped?: boolean;
  skippedAt?: string; // ISO date string
  skipReason?: string;
  reminder: boolean;
  reminderMinutesBefore?: number;
  createdAt: string;
  updatedAt?: string;
}

export type FilterStatus = 'all' | 'today' | 'upcoming' | 'completed' | 'overdue' | 'skipped';

export interface UserPreferences {
  userName: string;
  workDayStart: string; // e.g. "09:00"
  workDayEnd: string; // e.g. "18:00"
  recoveryBufferMinutes: number; // buffer between scheduled tasks (e.g. 15)
  dailyTaskGoal: number; // e.g. 4
  theme: 'light' | 'dark' | 'system';
  soundEnabled: boolean;
  recoveryTokens: number;
  streakProtectionUsedCount: number;
}

export interface DayCompletionRecord {
  date: string; // YYYY-MM-DD
  totalScheduled: number;
  completedCount: number;
  isProductive: boolean; // meets threshold (e.g., >= 70% or >= dailyTaskGoal)
  usedProtection?: boolean;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalProductiveDays: number;
  weeklyScore: number; // 0 - 100
  history: DayCompletionRecord[];
  lastActiveDate?: string;
  awardedMilestones?: number[];
}

export interface RecoveryProposal {
  taskId: string;
  taskTitle: string;
  durationMinutes: number;
  priority: Priority;
  energyLevel: EnergyLevel;
  originalDate: string;
  originalTime: string;
  proposedDate: string;
  proposedTime: string;
  rationale: string;
  approved: boolean;
}

export interface UnscheduledTask {
  taskId: string;
  taskTitle: string;
  priority: Priority;
  durationMinutes: number;
  energyLevel: EnergyLevel;
  reason: string;
  suggestion: string;
}

export interface RecoveryPlanResult {
  scheduled: RecoveryProposal[];
  unscheduled: UnscheduledTask[];
  totalAvailableMinutesToday: number;
  totalAvailableMinutesTomorrow: number;
  usedMinutesToday: number;
  usedMinutesTomorrow: number;
}

export interface EnergyRecommendation {
  task: Task;
  score: number;
  rationale: string;
  matchHighlight: string;
  isUrgentOverride?: boolean;
}
