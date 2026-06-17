import { differenceInDays, parseISO } from "date-fns";
import type { Task, Settings, ManualPriority } from "@/types";

const IMPORTANCE_VALUES: Record<ManualPriority, number> = {
  low: 0.25,
  med: 0.5,
  high: 1.0,
};

/**
 * Computes a normalized priority score [0, 1+] for a task.
 *
 * score = urgencyW × (1 / max(1, daysUntilDeadline))
 *       + difficultyW × (difficulty / 5)
 *       + importanceW × importanceValue
 */
export function computePriorityScore(
  task: Task,
  weights: Settings["weights"],
  now: Date = new Date()
): number {
  const deadline = parseISO(task.deadline);
  const daysUntil = Math.max(1, differenceInDays(deadline, now));

  const urgency = 1 / daysUntil;
  const difficulty = task.difficulty / 5;
  const importance = IMPORTANCE_VALUES[task.manualPriority] ?? 0.5;

  return (
    weights.urgency * urgency +
    weights.difficulty * difficulty +
    weights.importance * importance
  );
}

/**
 * Returns a new array of tasks sorted highest priority first.
 */
export function sortByPriority(
  tasks: Task[],
  weights: Settings["weights"],
  now: Date = new Date()
): Task[] {
  return [...tasks].sort(
    (a, b) =>
      computePriorityScore(b, weights, now) -
      computePriorityScore(a, weights, now)
  );
}

/**
 * Assigns a human-readable urgency tier based on days until deadline.
 */
export function urgencyTier(
  deadline: string,
  now: Date = new Date()
): "critical" | "high" | "medium" | "low" {
  const days = differenceInDays(parseISO(deadline), now);
  if (days < 0) return "critical"; // already overdue
  if (days <= 1) return "critical";
  if (days <= 3) return "high";
  if (days <= 7) return "medium";
  return "low";
}
