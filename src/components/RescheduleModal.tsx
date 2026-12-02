import React, { useState } from 'react';
import { X, Calendar, Clock, ArrowRight } from 'lucide-react';
import { Task } from '../types/todo';
import { getTodayDateString, getRelativeDayString, formatDisplayDate, formatDisplayTime } from '../utils/dateUtils';

interface RescheduleModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onReschedule: (taskId: string, newDate: string, newTime: string) => void;
}

export const RescheduleModal: React.FC<RescheduleModalProps> = ({
  task,
  isOpen,
  onClose,
  onReschedule,
}) => {
  const [newDate, setNewDate] = useState(getTodayDateString());
  const [newTime, setNewTime] = useState('17:00');

  if (!isOpen || !task) return null;

  const quickOptions = [
    {
      label: 'Later Today (5:00 PM)',
      date: getTodayDateString(),
      time: '17:00',
    },
    {
      label: 'Tonight (8:00 PM)',
      date: getTodayDateString(),
      time: '20:00',
    },
    {
      label: 'Tomorrow Morning (10:00 AM)',
      date: getRelativeDayString(1),
      time: '10:00',
    },
    {
      label: 'Tomorrow Afternoon (2:30 PM)',
      date: getRelativeDayString(1),
      time: '14:30',
    },
    {
      label: 'Next Monday (9:30 AM)',
      date: getRelativeDayString(7 - ((new Date().getDay() + 6) % 7) || 7),
      time: '09:30',
    },
  ];

  const handleApply = (d: string, t: string) => {
    onReschedule(task.id, d, t);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Reschedule Task
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[280px]">
              {task.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Current schedule info */}
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 flex items-center justify-between">
            <span>Currently scheduled:</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {formatDisplayDate(task.dueDate)} at {formatDisplayTime(task.dueTime)}
            </span>
          </div>

          {/* Quick presets */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
              Quick Presets
            </label>
            <div className="space-y-1.5">
              {quickOptions.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApply(opt.date, opt.time)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:border-indigo-300 dark:hover:border-indigo-700/60 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors group cursor-pointer"
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Custom Date & Time Picker */}
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
              Or Choose Custom Time
            </label>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <input
                  type="date"
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
              <div>
                <input
                  type="time"
                  value={newTime}
                  onChange={e => setNewTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleApply(newDate, newTime)}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all cursor-pointer"
            >
              Confirm Reschedule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
