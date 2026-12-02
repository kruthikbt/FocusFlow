import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Clock, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Download, 
  Upload, 
  Trash2, 
  Check, 
  ShieldCheck,
  Moon,
  Sun,
  AlertTriangle
} from 'lucide-react';
import { UserPreferences, Task, StreakData } from '../types/todo';
import { exportAppData, importAppData } from '../services/storage';

interface SettingsViewProps {
  preferences: UserPreferences;
  onUpdatePreferences: (prefs: UserPreferences) => void;
  onResetData: () => void;
  onLoadSampleData?: () => void;
  onClearAllTasks: () => void;
  onImportSuccess: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  onUpdatePreferences,
  onResetData,
  onLoadSampleData,
  onClearAllTasks,
  onImportSuccess,
}) => {
  const [name, setName] = useState(preferences.userName);
  const [dailyGoal, setDailyGoal] = useState(preferences.dailyTaskGoal);
  const [bufferMins, setBufferMins] = useState(preferences.recoveryBufferMinutes);
  const [sound, setSound] = useState(preferences.soundEnabled);
  const [workStart, setWorkStart] = useState(preferences.workDayStart);
  const [workEnd, setWorkEnd] = useState(preferences.workDayEnd);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({
      ...preferences,
      userName: name.trim() || 'Alex',
      dailyTaskGoal: Number(dailyGoal) || 4,
      recoveryBufferMinutes: Number(bufferMins) || 15,
      soundEnabled: sound,
      workDayStart: workStart,
      workDayEnd: workEnd,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleExport = () => {
    const jsonStr = exportAppData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `krono_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = () => {
    if (!importText.trim()) return;
    const ok = importAppData(importText);
    if (ok) {
      setImportError('');
      setShowImportBox(false);
      setImportText('');
      onImportSuccess();
    } else {
      setImportError('Invalid JSON format. Please ensure you are pasting a valid Krono backup.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Personal Preferences &amp; Settings
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Customize your profile, daily target parameters, theme, and recovery defaults
            </p>
          </div>
        </div>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveProfile} className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-500" />
          <span>Profile &amp; Daily Goals</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Your Display Name
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Alex"
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Daily Target Tasks Goal
            </label>
            <input
              type="number"
              min={1}
              max={15}
              value={dailyGoal}
              onChange={e => setDailyGoal(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <span className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1 block">
              Completing this many tasks automatically qualifies today as a Productive Day.
            </span>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-indigo-500" />
            <span>Smart Recovery &amp; Working Hours</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Workday Start
              </label>
              <input
                type="time"
                value={workStart}
                onChange={e => setWorkStart(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Workday End
              </label>
              <input
                type="time"
                value={workEnd}
                onChange={e => setWorkEnd(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Recovery Buffer (Minutes)
              </label>
              <select
                value={bufferMins}
                onChange={e => setBufferMins(Number(e.target.value))}
                className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 cursor-pointer"
              >
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={20}>20 minutes</option>
                <option value={30}>30 minutes</option>
              </select>
            </div>
          </div>
        </div>

        {/* Toggles */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
          {/* Sound Toggle */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                {sound ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                  Audio Feedback
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Pleasant chime on task completion &amp; timer finish
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={sound}
                onChange={e => setSound(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center justify-between pt-2">
          {saveSuccess ? (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              Preferences saved successfully!
            </span>
          ) : (
            <span></span>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Backup & Data Management */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Data Backup &amp; Reset
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Export */}
          <button
            type="button"
            onClick={handleExport}
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-left transition-all cursor-pointer"
          >
            <Download className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-2" />
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Export Backup JSON
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Download your tasks and streak history file
            </p>
          </button>

          {/* Import */}
          <button
            type="button"
            onClick={() => setShowImportBox(!showImportBox)}
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-left transition-all cursor-pointer"
          >
            <Upload className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-2" />
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Import from Backup
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Restore data from a JSON snapshot
            </p>
          </button>

          {/* Reset Day 0 Data */}
          <button
            type="button"
            onClick={onResetData}
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-left transition-all cursor-pointer"
          >
            <RotateCcw className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-2" />
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Reset to Day 0
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Clear all tasks, reset streaks &amp; tokens to 0
            </p>
          </button>
        </div>

        {onLoadSampleData && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onLoadSampleData}
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Optional: Load sample tasks to test Recovery Mode &amp; Energy Matcher
            </button>
          </div>
        )}

        {/* Import JSON Box */}
        {showImportBox && (
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-3">
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Paste Backup JSON Data
            </label>
            <textarea
              rows={4}
              value={importText}
              onChange={e => setImportText(e.target.value)}
              placeholder='Paste exported JSON string here...'
              className="w-full p-3 font-mono text-xs rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
            />
            {importError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                {importError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowImportBox(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-500 hover:bg-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportSubmit}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer"
              >
                Restore Data
              </button>
            </div>
          </div>
        )}

        {/* Clear All Data */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onClearAllTasks}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear all tasks and start fresh</span>
          </button>
        </div>
      </div>

      {/* About App Info */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-4">
        <img
          src="/assets/aistudio/image_a0849d1e.png"
          alt="FocusFlow App Icon"
          className="w-14 h-14 rounded-2xl object-cover shadow-lg shadow-indigo-500/25 ring-1 ring-black/5 dark:ring-white/10 shrink-0"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              FocusFlow
            </h4>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              v2.4
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Smart personal productivity, energy-matched planning &amp; transparent streak recovery.
          </p>
        </div>
      </div>
    </div>
  );
};
