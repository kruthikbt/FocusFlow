import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, RotateCcw, Plus, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { Task } from '../types/todo';
import { feedback } from '../utils/feedback';

interface FocusTimerModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onCompleteTask: (task: Task) => void;
  soundEnabled: boolean;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  task,
  isOpen,
  onClose,
  onCompleteTask,
  soundEnabled,
}) => {
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (task && isOpen) {
      const initialMinutes = task.durationMinutes || 25;
      const initialSec = initialMinutes * 60;
      setTotalSeconds(initialSec);
      setSecondsRemaining(initialSec);
      setIsRunning(true);
    } else {
      setIsRunning(false);
    }
  }, [task, isOpen]);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            feedback.playTimerFinishSound(soundEnabled);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, soundEnabled]);

  if (!isOpen || !task) return null;

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const progressPercent = totalSeconds > 0 ? ((totalSeconds - secondsRemaining) / totalSeconds) * 100 : 0;

  // SVG circular properties
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const handleToggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsRemaining(totalSeconds);
  };

  const handleAddFiveMinutes = () => {
    setTotalSeconds(prev => prev + 300);
    setSecondsRemaining(prev => prev + 300);
  };

  const handleSetPreset = (mins: number) => {
    const sec = mins * 60;
    setTotalSeconds(sec);
    setSecondsRemaining(sec);
    setIsRunning(true);
  };

  const handleFinishAndComplete = () => {
    feedback.playCompleteSound(soundEnabled);
    onCompleteTask(task);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden p-6 text-center"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
            <Flame className="w-3.5 h-3.5" />
            Focus Session
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Task Title */}
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-snug mb-1">
          {task.title}
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6 line-clamp-1">
          {task.category} • {task.priority} priority • {task.energyLevel} energy
        </p>

        {/* Circular Progress & Timer */}
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center mb-6">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 190 190">
            {/* Background ring */}
            <circle
              cx="95"
              cy="95"
              r={radius}
              className="text-zinc-100 dark:text-zinc-800"
              strokeWidth="10"
              stroke="currentColor"
              fill="transparent"
            />
            {/* Active progress ring */}
            <circle
              cx="95"
              cy="95"
              r={radius}
              className="text-indigo-600 dark:text-indigo-500 transition-all duration-500"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
            />
          </svg>

          {/* Time Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold font-mono tracking-tight text-zinc-900 dark:text-zinc-100">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 uppercase tracking-widest font-semibold">
              {isRunning ? 'Flow state active' : secondsRemaining === 0 ? 'Session Complete!' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Duration Quick Presets */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => handleSetPreset(15)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 cursor-pointer"
          >
            15m Sprint
          </button>
          <button
            type="button"
            onClick={() => handleSetPreset(25)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 cursor-pointer"
          >
            25m Pomodoro
          </button>
          <button
            type="button"
            onClick={() => handleSetPreset(task.durationMinutes || 45)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 cursor-pointer"
          >
            {task.durationMinutes}m Task Plan
          </button>
        </div>

        {/* Primary Controls */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <button
            type="button"
            onClick={handleReset}
            className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleToggleTimer}
            className={`px-8 py-3.5 rounded-2xl font-semibold text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer ${
              isRunning
                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/25'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/25'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                Start Focus
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleAddFiveMinutes}
            className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Add 5 Minutes"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Complete Task Directly Button */}
        <button
          type="button"
          onClick={handleFinishAndComplete}
          className="w-full py-3 px-4 rounded-2xl text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          Mark Task Completed &amp; Record Win
        </button>
      </div>
    </div>
  );
};
