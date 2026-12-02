import React from 'react';
import { X, Shield, Award, Info, Zap, AlertTriangle, CheckCircle } from 'lucide-react';

interface StreakRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  recoveryTokens: number;
}

export const StreakRuleModal: React.FC<StreakRuleModalProps> = ({
  isOpen,
  onClose,
  recoveryTokens,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Consistency &amp; Streak Rules
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Transparent logic designed to build authentic momentum
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
          {/* Anti-gaming policy */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-300">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Fair Scoring &amp; Anti-Gaming Discipline
                </h4>
                <p className="mt-1 text-xs text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
                  You are not rewarded for inflating task counts or creating micro-tasks. Consistency scores measure execution fidelity on your genuine commitments, not artificial volume.
                </p>
              </div>
            </div>
          </div>

          {/* 1. What counts as a Productive Day */}
          <div className="space-y-2">
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              1. What Counts as a Productive Day?
            </h4>
            <p className="leading-relaxed pl-6 text-xs text-zinc-500 dark:text-zinc-400">
              A day qualifies as <strong className="text-zinc-700 dark:text-zinc-200">Productive</strong> if you achieve either:
            </p>
            <ul className="list-disc pl-10 space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
              <li>Completing at least <strong>70%</strong> of the tasks scheduled for that day.</li>
              <li>Or completing at least your designated <strong>Daily Goal</strong> (default: 4 tasks).</li>
            </ul>
          </div>

          {/* 2. Weekly Consistency Score Formula */}
          <div className="space-y-2">
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-indigo-500" />
              2. Weekly Consistency Score (0 – 100)
            </h4>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800 font-mono text-xs text-zinc-800 dark:text-zinc-200">
              Consistency = (Weekly Completion % × 0.70) + ((Productive Days / 7) × 30)
            </div>
            <p className="pl-6 text-xs text-zinc-500 dark:text-zinc-400">
              70% evaluates whether you finish what you schedule. 30% evaluates your frequency of showing up across the 7-day rolling window.
            </p>
          </div>

          {/* 3. Recovery Tokens & Streak Protection */}
          <div className="space-y-2">
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 text-sm">
              <Award className="w-4 h-4 text-amber-500" />
              3. Recovery Tokens &amp; Streak Protection
            </h4>
            <div className="space-y-2 pl-6 text-xs">
              <p>
                <strong>Earning Tokens:</strong> You earn <strong className="text-indigo-600 dark:text-indigo-400">1 Recovery Token</strong> for every 3 consecutive productive days.
              </p>
              <p>
                <strong>Hard Cap:</strong> Tokens are strictly capped at <strong className="text-zinc-900 dark:text-zinc-100">3 tokens max</strong> in your bank so protection remains a rare safety net rather than an excuse to slack off.
              </p>
              <p>
                <strong>Usage:</strong> When unexpected life events disrupt your day, you can manually freeze and protect that missed day using 1 token, preserving your active streak.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-800/30 flex items-center justify-between">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Current balance: <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">{recoveryTokens} token{recoveryTokens === 1 ? '' : 's'}</strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
