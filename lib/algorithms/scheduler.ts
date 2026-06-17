import {
  addDays,
  format,
  parseISO,
  isBefore,
  isAfter,
  startOfDay,
} from "date-fns";
import type { Task, Settings, ScheduledBlock } from "@/types";
import { sortByPriority } from "./prioritization";

// ─── Internal helpers ─────────────────────────────────────────────────────────

function parseHHMM(timeStr: string, baseDate: Date): Date {
  const [hours, minutes] = timeStr.split(":").map(Number);
  const d = new Date(baseDate);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

interface TimeSlot {
  start: Date;
  end: Date;
}

/**
 * Generates all available study slots for a single day respecting:
 * - Working hours window
 * - Max daily study minutes
 * - Session length + break cadence (long break every 4 sessions)
 */
export function generateDaySlots(
  date: Date,
  settings: Settings
): TimeSlot[] {
  const dayStart = startOfDay(date);
  const workStart = parseHHMM(settings.workingHours.start, dayStart);
  const workEnd = parseHHMM(settings.workingHours.end, dayStart);

  const slots: TimeSlot[] = [];
  let cursor = workStart;
  let sessionCount = 0;
  let totalMinutes = 0;

  while (isBefore(cursor, workEnd)) {
    if (totalMinutes >= settings.maxDailyStudyMin) break;

    const sessionEnd = new Date(
      cursor.getTime() + settings.sessionLengthMin * 60_000
    );
    if (isAfter(sessionEnd, workEnd)) break;

    slots.push({ start: new Date(cursor), end: new Date(sessionEnd) });
    totalMinutes += settings.sessionLengthMin;
    sessionCount++;

    // Insert a long break after every 4 sessions, short break otherwise
    const breakMin =
      sessionCount % 4 === 0
        ? settings.longBreakLengthMin
        : settings.breakLengthMin;
    cursor = new Date(sessionEnd.getTime() + breakMin * 60_000);
  }

  return slots;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export interface ScheduleResult {
  blocks: ScheduledBlock[];
  unscheduled: Task[];
}

/**
 * Greedy forward-looking scheduler.
 *
 * Walks day-by-day from startDate, fills available slots with tasks in
 * descending priority order, respecting deadlines so a task is never
 * scheduled past its own deadline.
 */
export function generateSchedule(
  tasks: Task[],
  settings: Settings,
  startDate: Date = new Date(),
  daysAhead = 14
): ScheduleResult {
  // Only plan for tasks that are waiting to be scheduled
  const schedulable = tasks.filter(
    (t) => t.status === "todo" || t.status === "rescheduled"
  );

  const prioritized = sortByPriority(schedulable, settings.weights, startDate);
  const remaining = [...prioritized];
  const blocks: ScheduledBlock[] = [];
  const scheduled = new Set<string>();

  for (let offset = 0; offset < daysAhead; offset++) {
    if (remaining.length === 0) break;

    const date = addDays(startDate, offset);
    const dateStr = format(date, "yyyy-MM-dd");
    const slots = generateDaySlots(date, settings);

    for (const slot of slots) {
      if (remaining.length === 0) break;

      // Pick the highest-priority unscheduled task whose deadline hasn't passed
      const idx = remaining.findIndex((t) => {
        if (scheduled.has(t.id)) return false;
        const deadline = parseISO(t.deadline);
        return !isBefore(deadline, slot.start);
      });

      if (idx === -1) continue;

      const task = remaining[idx];
      blocks.push({
        taskId: task.id,
        date: dateStr,
        startTime: format(slot.start, "HH:mm"),
        endTime: format(slot.end, "HH:mm"),
        sessionIndex: blocks.filter((b) => b.taskId === task.id).length,
      });

      scheduled.add(task.id);
      remaining.splice(idx, 1);
    }
  }

  const unscheduled = prioritized.filter((t) => !scheduled.has(t.id));

  return { blocks, unscheduled };
}

/**
 * Finds the next available slot that isn't already occupied by an
 * existing block, searching up to 30 days ahead.
 */
export function findNextAvailableSlot(
  settings: Settings,
  existingBlocks: ScheduledBlock[],
  startDate: Date = new Date()
): { date: string; startTime: string; endTime: string } | null {
  const occupied = new Set(
    existingBlocks.map((b) => `${b.date}|${b.startTime}`)
  );

  for (let offset = 0; offset < 30; offset++) {
    const date = addDays(startDate, offset);
    const dateStr = format(date, "yyyy-MM-dd");
    const slots = generateDaySlots(date, settings);

    for (const slot of slots) {
      const key = `${dateStr}|${format(slot.start, "HH:mm")}`;
      if (!occupied.has(key)) {
        return {
          date: dateStr,
          startTime: format(slot.start, "HH:mm"),
          endTime: format(slot.end, "HH:mm"),
        };
      }
    }
  }

  return null;
}
