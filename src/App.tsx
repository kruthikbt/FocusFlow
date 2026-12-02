/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Task, UserPreferences, StreakData, RecoveryProposal, EnergyLevel } from './types/todo';
import { 
  loadTasksFromStorage, 
  saveTasksToStorage, 
  loadPreferencesFromStorage, 
  savePreferencesToStorage, 
  loadStreakDataFromStorage, 
  saveStreakDataToStorage,
  resetToDayZeroData,
  loadSampleDemoData
} from './services/storage';
import { 
  calculateDailyStats, 
  evaluateStreakAndTokens, 
  applyStreakProtection 
} from './services/productivity';
import { feedback } from './utils/feedback';
import { Navbar, NavTab } from './components/Navbar';
import { Header } from './components/Header';
import { TaskModal } from './components/TaskModal';
import { RescheduleModal } from './components/RescheduleModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { Toast, ToastMessage } from './components/Toast';

// Views
import { DashboardView } from './views/DashboardView';
import { TasksView } from './views/TasksView';
import { RecoveryView } from './views/RecoveryView';
import { EnergyMatchView } from './views/EnergyMatchView';
import { StreaksView } from './views/StreaksView';
import { SettingsView } from './views/SettingsView';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Core State
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferencesFromStorage());
  const [streakData, setStreakData] = useState<StreakData>(() => loadStreakDataFromStorage());
  
  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = preferences.theme;
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
    return typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : true;
  });

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [taskToReschedule, setTaskToReschedule] = useState<Task | null>(null);

  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);
  const [focusTask, setFocusTask] = useState<Task | null>(null);

  // Active Energy Selection for Energy Matcher
  const [currentEnergy, setCurrentEnergy] = useState<EnergyLevel>('medium');

  // Toast
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: 'success' | 'info' | 'warning', title: string, message?: string) => {
    setToast({
      id: String(Date.now()),
      type,
      title,
      message,
    });
  }, []);

  // Sync theme with document element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  }, [isDark]);

  const handleToggleTheme = useCallback(() => {
    setIsDark(prev => {
      const next = !prev;
      setPreferences(current => {
        const updated = { ...current, theme: (next ? 'dark' : 'light') as 'dark' | 'light' };
        savePreferencesToStorage(updated);
        return updated;
      });
      return next;
    });
  }, []);

  // Daily statistics calculation
  const stats = useMemo(() => {
    return calculateDailyStats(tasks, preferences.dailyTaskGoal);
  }, [tasks, preferences.dailyTaskGoal]);

  // Recalculate streaks whenever tasks change
  useEffect(() => {
    saveTasksToStorage(tasks);
    const { streakData: updatedStreak, newTokens, tokenEarned } = evaluateStreakAndTokens(
      streakData,
      tasks,
      preferences.dailyTaskGoal,
      preferences.recoveryTokens
    );

    setStreakData(updatedStreak);
    saveStreakDataToStorage(updatedStreak);

    if (tokenEarned && newTokens !== preferences.recoveryTokens) {
      const updatedPrefs = { ...preferences, recoveryTokens: newTokens };
      setPreferences(updatedPrefs);
      savePreferencesToStorage(updatedPrefs);
      showToast('success', 'Recovery Token Earned! 🛡️', 'You earned 1 token for a consistent 3-day productive streak.');
    }
  }, [tasks, preferences.dailyTaskGoal]);

  // Save Preferences
  const handleUpdatePreferences = (newPrefs: UserPreferences) => {
    setPreferences(newPrefs);
    savePreferencesToStorage(newPrefs);
    showToast('success', 'Preferences updated');
  };

  // Task Actions
  const handleToggleComplete = useCallback((task: Task) => {
    const nextCompleted = !task.completed;
    if (nextCompleted) {
      feedback.playCompleteSound(preferences.soundEnabled);
      showToast('success', 'Task Completed! 🎉', `"${task.title}" recorded.`);
    }

    setTasks(prev =>
      prev.map(t =>
        t.id === task.id
          ? {
              ...t,
              completed: nextCompleted,
              completedAt: nextCompleted ? new Date().toISOString() : undefined,
            }
          : t
      )
    );
  }, [preferences.soundEnabled, showToast]);

  const handleSaveTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt'> & { id?: string }) => {
    if (taskData.id) {
      // Edit existing
      setTasks(prev =>
        prev.map(t => (t.id === taskData.id ? { ...t, ...taskData, updatedAt: new Date().toISOString() } : t))
      );
      showToast('success', 'Task updated');
    } else {
      // Create new
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setTasks(prev => [newTask, ...prev]);
      showToast('success', 'New task added', `Scheduled for ${taskData.dueDate} at ${taskData.dueTime}`);
    }
  }, [showToast]);

  const handleDeleteTask = useCallback((taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    showToast('info', 'Task deleted');
  }, [showToast]);

  const handleOpenEdit = useCallback((task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  }, []);

  const handleOpenCreate = useCallback(() => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  }, []);

  const handleOpenReschedule = useCallback((task: Task) => {
    setTaskToReschedule(task);
    setIsRescheduleModalOpen(true);
  }, []);

  const handleConfirmReschedule = useCallback((taskId: string, newDate: string, newTime: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? { ...t, dueDate: newDate, dueTime: newTime, updatedAt: new Date().toISOString() }
          : t
      )
    );
    showToast('success', 'Task rescheduled', `New target: ${newDate} at ${newTime}`);
  }, [showToast]);

  const handleStartFocus = useCallback((task: Task) => {
    setFocusTask(task);
    setIsFocusModalOpen(true);
  }, []);

  // Recovery Batch Apply
  const handleApplyBatchReschedule = useCallback((proposals: RecoveryProposal[]) => {
    setTasks(prev =>
      prev.map(t => {
        const prop = proposals.find(p => p.taskId === t.id && p.approved);
        if (prop) {
          return {
            ...t,
            dueDate: prop.proposedDate,
            dueTime: prop.proposedTime,
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      })
    );
    showToast('success', 'Recovery Schedule Applied! 🚀', `${proposals.length} tasks rescheduled without collision.`);
  }, [showToast]);

  const handleSkipTask = useCallback((taskId: string, reason?: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              skipped: true,
              skippedAt: new Date().toISOString(),
              skipReason: reason || 'Deferred during recovery',
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
    showToast('info', 'Task Skipped', 'Moved to the separate Skipped archive.');
  }, [showToast]);

  const handleRestoreSkippedTask = useCallback((taskId: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              skipped: false,
              skippedAt: undefined,
              skipReason: undefined,
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
    showToast('success', 'Task Reactivated', 'Moved back to active schedule.');
  }, [showToast]);

  // Streak Protection usage
  const handleUseStreakProtection = useCallback((date: string) => {
    const result = applyStreakProtection(streakData, preferences, date, tasks);
    if (result.success) {
      setStreakData(result.updatedStreak);
      setPreferences(result.updatedPrefs);
      saveStreakDataToStorage(result.updatedStreak);
      savePreferencesToStorage(result.updatedPrefs);
      showToast('success', 'Streak Protected! 🛡️', result.message);
    } else {
      showToast('warning', 'Unable to protect streak', result.message);
    }
  }, [streakData, preferences, tasks, showToast]);

  // Reset to Pristine Day 0 Data (all 0s)
  const handleResetData = useCallback(() => {
    const { tasks: freshTasks, prefs: freshPrefs, streak: freshStreak } = resetToDayZeroData();
    setTasks(freshTasks);
    setPreferences(freshPrefs);
    setStreakData(freshStreak);
    showToast('info', 'Reset to Day 0', 'All tasks cleared and all metrics set to 0.');
  }, [showToast]);

  // Optional: Load sample demo dataset
  const handleLoadSampleData = useCallback(() => {
    const { tasks: demoTasks, prefs: demoPrefs, streak: demoStreak } = loadSampleDemoData();
    setTasks(demoTasks);
    setPreferences(demoPrefs);
    setStreakData(demoStreak);
    showToast('success', 'Sample Tasks Loaded', 'Sample tasks and schedule ready for testing.');
  }, [showToast]);

  const handleClearAllTasks = useCallback(() => {
    setTasks([]);
    saveTasksToStorage([]);
    showToast('info', 'All tasks cleared');
  }, [showToast]);

  const handleImportSuccess = useCallback(() => {
    const loadedT = loadTasksFromStorage();
    const loadedP = loadPreferencesFromStorage();
    const loadedS = loadStreakDataFromStorage();
    setTasks(loadedT);
    setPreferences(loadedP);
    setStreakData(loadedS);
    showToast('success', 'Backup restored successfully');
  }, [showToast]);

  return (
    <div className={`min-h-screen overflow-x-clip ${isDark ? 'dark bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'} transition-colors`}>
      {/* Navigation Layout */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        overdueCount={stats.overdueCount}
        recoveryTokens={preferences.recoveryTokens}
        currentStreak={streakData.currentStreak}
        onOpenQuickAdd={handleOpenCreate}
        userName={preferences.userName}
        isDrawerOpen={isDrawerOpen}
        onCloseDrawer={() => setIsDrawerOpen(false)}
      />

      {/* Main Content Area */}
      <main className="lg:pl-64 min-h-screen pb-36 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-[max(1.5rem,env(safe-area-inset-top))] sm:pt-8">
          {/* Header Bar */}
          <Header
            userName={preferences.userName}
            onOpenQuickAdd={handleOpenCreate}
            overdueCount={stats.overdueCount}
            currentStreak={streakData.currentStreak}
            onNavigateToRecovery={() => setCurrentTab('recovery')}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            onOpenMenu={() => setIsDrawerOpen(true)}
          />

          {/* Tab Views */}
          {currentTab === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              stats={stats}
              currentStreak={streakData.currentStreak}
              onToggleComplete={handleToggleComplete}
              onEditTask={handleOpenEdit}
              onDeleteTask={handleDeleteTask}
              onRescheduleTask={handleOpenReschedule}
              onStartFocus={handleStartFocus}
              onOpenQuickAdd={handleOpenCreate}
              onNavigate={setCurrentTab}
              onSelectEnergy={setCurrentEnergy}
            />
          )}

          {currentTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              onToggleComplete={handleToggleComplete}
              onEditTask={handleOpenEdit}
              onDeleteTask={handleDeleteTask}
              onRescheduleTask={handleOpenReschedule}
              onStartFocus={handleStartFocus}
              onOpenCreate={handleOpenCreate}
            />
          )}

          {currentTab === 'recovery' && (
            <RecoveryView
              tasks={tasks}
              onToggleComplete={handleToggleComplete}
              onRescheduleTask={handleOpenReschedule}
              onApplyBatchReschedule={handleApplyBatchReschedule}
              onSkipTask={handleSkipTask}
              onRestoreSkippedTask={handleRestoreSkippedTask}
              bufferMinutes={preferences.recoveryBufferMinutes}
            />
          )}

          {currentTab === 'energy' && (
            <EnergyMatchView
              tasks={tasks}
              selectedEnergy={currentEnergy}
              onSelectEnergy={setCurrentEnergy}
              onStartFocus={handleStartFocus}
              onToggleComplete={handleToggleComplete}
              onRescheduleTask={handleOpenReschedule}
            />
          )}

          {currentTab === 'streaks' && (
            <StreaksView
              tasks={tasks}
              streakData={streakData}
              stats={stats}
              preferences={preferences}
              onUseStreakProtection={handleUseStreakProtection}
              onNavigate={setCurrentTab}
              onOpenQuickAdd={handleOpenCreate}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              onResetData={handleResetData}
              onLoadSampleData={handleLoadSampleData}
              onClearAllTasks={handleClearAllTasks}
              onImportSuccess={handleImportSuccess}
            />
          )}
        </div>
      </main>

      {/* Task Creation & Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
      />

      {/* Quick Reschedule Modal */}
      <RescheduleModal
        task={taskToReschedule}
        isOpen={isRescheduleModalOpen}
        onClose={() => setIsRescheduleModalOpen(false)}
        onReschedule={handleConfirmReschedule}
      />

      {/* Focus Timer Modal */}
      <FocusTimerModal
        task={focusTask}
        isOpen={isFocusModalOpen}
        onClose={() => setIsFocusModalOpen(false)}
        onCompleteTask={handleToggleComplete}
        soundEnabled={preferences.soundEnabled}
      />

      {/* Toast Feedback */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
