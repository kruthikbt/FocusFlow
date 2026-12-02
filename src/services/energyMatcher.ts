import { Task, EnergyLevel, EnergyRecommendation } from '../types/todo';
import { isTaskOverdue, isTaskToday, getTodayDateString } from '../utils/dateUtils';

export interface EnergyMatchFilter {
  energy: EnergyLevel;
  maxMinutes?: number; // e.g. 25, 45, 90, undefined
  category?: string;
}

/**
 * Checks if a task is urgent (overdue or high-priority due today)
 */
export function isTaskUrgent(task: Task): boolean {
  if (task.completed || task.skipped) return false;
  const overdue = isTaskOverdue(task);
  const dueToday = isTaskToday(task);
  return overdue || (dueToday && task.priority === 'high');
}

/**
 * Deterministic rule-based energy recommendation engine
 */
export function getEnergyRecommendations(
  tasks: Task[],
  filter: EnergyMatchFilter
): EnergyRecommendation[] {
  // Only look at incomplete, active tasks
  const pendingTasks = tasks.filter(t => !t.completed && !t.skipped);

  const results: EnergyRecommendation[] = [];

  for (const task of pendingTasks) {
    const overdue = isTaskOverdue(task);
    const isToday = isTaskToday(task);
    const urgent = isTaskUrgent(task);

    // Filter by category if selected (unless task is urgent)
    if (filter.category && filter.category !== 'All' && task.category !== filter.category) {
      if (!urgent) continue;
    }

    // Filter by max duration if specified (unless task is urgent - Requirement 6: never hide urgent tasks)
    if (filter.maxMinutes && task.durationMinutes > filter.maxMinutes) {
      if (!urgent) continue;
    }

    let score = 0;
    let highlight = '';
    let rationale = '';
    let isUrgentOverride = false;

    // 1. BASE PRIORITY SCORING
    if (task.priority === 'high') score += 40;
    else if (task.priority === 'medium') score += 20;
    else score += 10;

    // 2. DEADLINE URGENCY SCORING
    if (overdue) {
      score += 45;
    } else if (isToday) {
      score += 30;
    }

    // 3. ENERGY LEVEL ALIGNMENT & CATEGORY SUITABILITY
    if (filter.energy === 'low') {
      // LOW ENERGY: Favors lighter tasks (Requirement 5)
      if (task.energyLevel === 'low') {
        score += 65;
        highlight = '🌱 Perfect Low-Energy Fit';
        rationale = `Matches your low-energy state smoothly (${task.durationMinutes}m). Low cognitive resistance makes it easy to make meaningful progress without mental exhaustion.`;

        // Extra bonus for short durations in low energy
        if (task.durationMinutes <= 25) {
          score += 25;
        }
      } else if (task.energyLevel === 'medium') {
        score += 25;
        highlight = '⚡ Moderate Pacing';
        rationale = `Moderate cognitive strain (${task.durationMinutes}m). A gentle warm-up before tackling more demanding work.`;
      } else {
        // High energy task while user is low energy
        if (urgent) {
          // REQUIREMENT 6: Never hide urgent tasks!
          isUrgentOverride = true;
          score += 55; // Boost score so it remains top-of-mind and never hidden
          highlight = '🚨 Urgent Deadline (High Focus Needed)';
          rationale = `Critical deadline approaching. Although it demands high cognitive effort (${task.durationMinutes}m), we suggest tackling the first 10–15 minutes in micro-steps or outlining notes to prevent deadline pressure.`;
        } else {
          score -= 30;
          highlight = '⚠️ High Cognitive Load';
          rationale = `Demanding deep focus task. May induce mental fatigue in your current low-energy state. Consider saving for when your focus recharges.`;
        }
      }
    } else if (filter.energy === 'high') {
      // HIGH ENERGY: Favors demanding tasks like coding challenges & difficult study (Requirement 5)
      if (task.energyLevel === 'high') {
        score += 75;
        highlight = '🔥 Peak Focus Match';
        rationale = `Optimal match for your peak focus state! This demanding ${task.category} challenge (${task.durationMinutes}m) requires deep reasoning—right now is the best time to conquer it.`;

        // High energy can handle longer deep-work blocks
        if (task.durationMinutes >= 45) {
          score += 20;
        }
      } else if (task.energyLevel === 'medium') {
        score += 35;
        highlight = '⚡ Good Sustained Flow';
        rationale = `Solid focus task (${task.durationMinutes}m). You'll execute this quickly and cleanly with your current high energy reserve.`;
      } else {
        // Low energy task when user is at peak energy
        score += 15;
        highlight = '🌱 Quick Lightweight Task';
        rationale = `Low cognitive demand. You can rapidly check this off, though tackling your heaviest coding or study commitments first will maximize your mental peak.`;
      }
    } else {
      // MEDIUM ENERGY: Balanced pacing
      if (task.energyLevel === 'medium') {
        score += 60;
        highlight = '⚡ Steady Rhythm Match';
        rationale = `Balanced fit for steady productivity (${task.durationMinutes}m). Keeps you in a structured, productive cadence without burnout.`;
      } else if (task.energyLevel === 'low') {
        score += 40;
        highlight = '🌱 Low-Resistance Win';
        rationale = `Low-friction task that will give you a satisfying completion boost and build confidence for your next focus block.`;
      } else {
        // High energy task with medium energy
        if (urgent) {
          isUrgentOverride = true;
          score += 45;
          highlight = '🚨 Urgent Priority Challenge';
          rationale = `High priority deadline. Engaging this now with planned 5-minute pauses will ensure you deliver on time.`;
        } else {
          score += 20;
          highlight = '🔥 Challenging Focus';
          rationale = `Requires concentrated focus. Recommended if you feel warmed up and ready to push into higher gears.`;
        }
      }
    }

    results.push({
      task,
      score,
      rationale,
      matchHighlight: highlight,
      isUrgentOverride,
    });
  }

  // Sort descending by score (highest recommendations first)
  return results.sort((a, b) => b.score - a.score);
}
