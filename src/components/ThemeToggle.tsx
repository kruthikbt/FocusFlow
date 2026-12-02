import React from 'react';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  className?: string;
  variant?: 'segmented' | 'button';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ 
  isDark, 
  onToggle, 
  className = '',
  variant = 'segmented' 
}) => {
  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 border border-zinc-200/80 dark:border-zinc-700/60 text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${className}`}
      >
        {isDark ? (
          <Moon className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-indigo-400 fill-indigo-400/20 transition-transform duration-200" />
        ) : (
          <Sun className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-amber-500 fill-amber-500/20 transition-transform duration-200" />
        )}
      </button>
    );
  }

  return (
    <div 
      className={`inline-flex items-center p-1 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/80 border border-zinc-300/70 dark:border-zinc-700 transition-colors select-none ${className}`}
      role="radiogroup"
      aria-label="Theme mode selector"
    >
      <button
        type="button"
        role="radio"
        aria-checked={!isDark}
        onClick={() => {
          if (isDark) onToggle();
        }}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
          !isDark
            ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50'
            : 'text-zinc-500 hover:text-zinc-300'
        }`}
      >
        <Sun className={`w-3.5 h-3.5 ${!isDark ? 'text-amber-500' : 'text-zinc-400'}`} />
        <span>Light</span>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={isDark}
        onClick={() => {
          if (!isDark) onToggle();
        }}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
          isDark
            ? 'bg-zinc-900 text-white shadow-sm border border-zinc-700/60'
            : 'text-zinc-600 hover:text-zinc-900'
        }`}
      >
        <Moon className={`w-3.5 h-3.5 ${isDark ? 'text-indigo-400' : 'text-zinc-500'}`} />
        <span>Dark</span>
      </button>
    </div>
  );
};
