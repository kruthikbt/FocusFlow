/**
 * Date and time helper utilities
 */

export function formatDateToISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTimeToHHMM(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function getTodayDateString(): string {
  return formatDateToISO(new Date());
}

export function getRelativeDayString(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatDateToISO(d);
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const today = getTodayDateString();
  const tomorrow = getRelativeDayString(1);
  const yesterday = getRelativeDayString(-1);

  if (dateStr === today) return 'Today';
  if (dateStr === tomorrow) return 'Tomorrow';
  if (dateStr === yesterday) return 'Yesterday';

  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDisplayTime(timeStr: string): string {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = minutesStr || '00';
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 should be 12
  return `${hours}:${minutes} ${ampm}`;
}

/**
 * Checks if a task is overdue based on current time
 */
export function isTaskOverdue(task: { dueDate: string; dueTime: string; completed: boolean; skipped?: boolean }): boolean {
  if (task.completed || task.skipped) return false;
  if (!task.dueDate) return false;

  const now = new Date();
  const taskDueStr = `${task.dueDate}T${task.dueTime || '23:59'}:00`;
  const taskDueDate = new Date(taskDueStr);

  return taskDueDate.getTime() < now.getTime();
}

/**
 * Check if task is due today
 */
export function isTaskToday(task: { dueDate: string }): boolean {
  return task.dueDate === getTodayDateString();
}

/**
 * Check if task is upcoming (due after today)
 */
export function isTaskUpcoming(task: { dueDate: string; completed: boolean }): boolean {
  if (task.completed) return false;
  return task.dueDate > getTodayDateString();
}

/**
 * Add minutes to HH:MM time string, returns new HH:MM
 */
export function addMinutesToTime(timeStr: string, minutesToAdd: number): { time: string; rolledOverDays: number } {
  const [h, m] = (timeStr || '09:00').split(':').map(Number);
  const totalMinutes = h * 60 + m + minutesToAdd;
  const rolledOverDays = Math.floor(totalMinutes / (24 * 60));
  const remainingMinutes = ((totalMinutes % (24 * 60)) + (24 * 60)) % (24 * 60);

  const newH = Math.floor(remainingMinutes / 60);
  const newM = remainingMinutes % 60;

  return {
    time: `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`,
    rolledOverDays,
  };
}

/**
 * Convert HH:mm to minutes from midnight
 */
export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Minutes from midnight to HH:mm
 */
export function minutesToTime(minutes: number): string {
  const normalized = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
