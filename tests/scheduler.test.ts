import { describe, it, expect, beforeEach } from "vitest";
import { addDays, addHours, format } from "date-fns";
import {
  generateSchedule,
  generateDaySlots,
  findNextAvailableSlot,
  type ScheduleResult,
} from "../lib/algorithms/scheduler";
import { computePriorityScore, sortByPriority } from "../lib/algorithms/prioritization";
import type { Task, Settings } from "../types";

// ─── Test fixtures ────────────────────────────────────────────────────────────

const BASE_SETTINGS: Settings = {
  workingHours: { start: "09:00", end: "18:00" },
  sessionLengthMin: 50,
  breakLengthMin: 10,
  longBreakLengthMin: 15,
  maxDailyStudyMin: 300, // 5 hours
  reminderLeadTimeMin: 60,
  weights: { urgency: 0.5, difficulty: 0.3, importance: 0.2 },
};

interface TaskInput {
  title: string;
  deadline: Date;
  difficulty?: 1 | 2 | 3 | 4 | 5;
  durationMin?: number;
  manualPriority?: "low" | "med" | "high";
  status?: Task["status"];
}

function makeTask(input: TaskInput): Task {
  const now = new Date();
  return {
    id: `task-${Math.random().toString(36).slice(2)}`,
    title: input.title,
    description: "",
    subjectId: null,
    deadline: input.deadline.toISOString(),
    difficulty: input.difficulty ?? 3,
    durationMin: input.durationMin ?? 60,
    manualPriority: input.manualPriority ?? "med",
    status: input.status ?? "todo",
    scheduledAt: null,
    completedAt: null,
    tags: [],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
}

// ─── generateDaySlots ─────────────────────────────────────────────────────────

describe("generateDaySlots", () => {
  it("generates slots within working hours", () => {
    const date = new Date("2025-01-15");
    const slots = generateDaySlots(date, BASE_SETTINGS);

    expect(slots.length).toBeGreaterThan(0);
    slots.forEach((slot) => {
      const startHour = slot.start.getHours();
      const endHour = slot.end.getHours();
      expect(startHour).toBeGreaterThanOrEqual(9);
      expect(endHour).toBeLessThanOrEqual(18);
    });
  });

  it("respects maxDailyStudyMin", () => {
    const date = new Date("2025-01-15");
    const limitedSettings: Settings = {
      ...BASE_SETTINGS,
      maxDailyStudyMin: 100, // only 2 sessions of 50 min
    };
    const slots = generateDaySlots(date, limitedSettings);
    const totalMinutes = slots.length * BASE_SETTINGS.sessionLengthMin;
    expect(totalMinutes).toBeLessThanOrEqual(100);
  });

  it("inserts breaks between sessions", () => {
    const date = new Date("2025-01-15");
    const slots = generateDaySlots(date, BASE_SETTINGS);
    if (slots.length < 2) return;

    // Gap between end of first slot and start of second should be ≥ breakLengthMin
    const gapMs =
      slots[1].start.getTime() - slots[0].end.getTime();
    const gapMin = gapMs / 60_000;
    expect(gapMin).toBeGreaterThanOrEqual(BASE_SETTINGS.breakLengthMin);
  });

  it("inserts a long break after 4 sessions", () => {
    const wideSettings: Settings = {
      ...BASE_SETTINGS,
      workingHours: { start: "08:00", end: "22:00" },
      maxDailyStudyMin: 600,
    };
    const date = new Date("2025-01-15");
    const slots = generateDaySlots(date, wideSettings);

    // Gap after 4th session should equal longBreakLengthMin
    if (slots.length >= 5) {
      const gapAfter4Ms =
        slots[4].start.getTime() - slots[3].end.getTime();
      const gapMin = gapAfter4Ms / 60_000;
      expect(gapMin).toBe(wideSettings.longBreakLengthMin);
    }
  });
});

// ─── computePriorityScore ─────────────────────────────────────────────────────

describe("computePriorityScore", () => {
  it("gives higher score to tasks with closer deadlines", () => {
    const now = new Date("2025-06-15");
    const urgent = makeTask({
      title: "Urgent",
      deadline: addDays(now, 1),
    });
    const relaxed = makeTask({
      title: "Relaxed",
      deadline: addDays(now, 14),
    });

    const urgentScore = computePriorityScore(urgent, BASE_SETTINGS.weights, now);
    const relaxedScore = computePriorityScore(relaxed, BASE_SETTINGS.weights, now);
    expect(urgentScore).toBeGreaterThan(relaxedScore);
  });

  it("gives higher score to harder tasks when difficulty weight > 0", () => {
    const now = new Date("2025-06-15");
    const hard = makeTask({ title: "Hard", deadline: addDays(now, 7), difficulty: 5 });
    const easy = makeTask({ title: "Easy", deadline: addDays(now, 7), difficulty: 1 });

    const hardScore = computePriorityScore(hard, BASE_SETTINGS.weights, now);
    const easyScore = computePriorityScore(easy, BASE_SETTINGS.weights, now);
    expect(hardScore).toBeGreaterThan(easyScore);
  });

  it("gives higher score to high-priority tasks", () => {
    const now = new Date("2025-06-15");
    const high = makeTask({
      title: "High priority",
      deadline: addDays(now, 7),
      manualPriority: "high",
    });
    const low = makeTask({
      title: "Low priority",
      deadline: addDays(now, 7),
      manualPriority: "low",
    });

    const highScore = computePriorityScore(high, BASE_SETTINGS.weights, now);
    const lowScore = computePriorityScore(low, BASE_SETTINGS.weights, now);
    expect(highScore).toBeGreaterThan(lowScore);
  });

  it("returns a non-negative score", () => {
    const now = new Date("2025-06-15");
    const task = makeTask({ title: "Test", deadline: addDays(now, 3) });
    const score = computePriorityScore(task, BASE_SETTINGS.weights, now);
    expect(score).toBeGreaterThanOrEqual(0);
  });
});

// ─── sortByPriority ───────────────────────────────────────────────────────────

describe("sortByPriority", () => {
  it("returns tasks in descending priority order", () => {
    const now = new Date("2025-06-15");
    const tasks = [
      makeTask({ title: "C", deadline: addDays(now, 10) }),
      makeTask({ title: "A", deadline: addDays(now, 1) }),
      makeTask({ title: "B", deadline: addDays(now, 5) }),
    ];

    const sorted = sortByPriority(tasks, BASE_SETTINGS.weights, now);
    expect(sorted[0].title).toBe("A");
    expect(sorted[2].title).toBe("C");
  });

  it("does not mutate the input array", () => {
    const now = new Date("2025-06-15");
    const tasks = [
      makeTask({ title: "B", deadline: addDays(now, 5) }),
      makeTask({ title: "A", deadline: addDays(now, 1) }),
    ];
    const original = [...tasks];
    sortByPriority(tasks, BASE_SETTINGS.weights, now);
    expect(tasks[0].title).toBe(original[0].title);
  });
});

// ─── generateSchedule ─────────────────────────────────────────────────────────

describe("generateSchedule", () => {
  let now: Date;

  beforeEach(() => {
    now = new Date("2025-06-15T10:00:00");
  });

  it("schedules 'todo' tasks", () => {
    const tasks = [
      makeTask({ title: "Task 1", deadline: addDays(now, 5), status: "todo" }),
      makeTask({ title: "Task 2", deadline: addDays(now, 7), status: "todo" }),
    ];

    const { blocks, unscheduled } = generateSchedule(
      tasks,
      BASE_SETTINGS,
      now,
      14
    );

    expect(blocks.length).toBeGreaterThanOrEqual(2);
    expect(unscheduled.length).toBe(0);
  });

  it("does not schedule 'in_progress' or 'completed' tasks", () => {
    const tasks = [
      makeTask({ title: "Active", deadline: addDays(now, 5), status: "in_progress" }),
      makeTask({ title: "Done", deadline: addDays(now, 5), status: "completed" }),
    ];

    const { blocks } = generateSchedule(tasks, BASE_SETTINGS, now, 14);
    expect(blocks.length).toBe(0);
  });

  it("schedules 'rescheduled' tasks", () => {
    const tasks = [
      makeTask({
        title: "Rescheduled task",
        deadline: addDays(now, 5),
        status: "rescheduled",
      }),
    ];

    const { blocks } = generateSchedule(tasks, BASE_SETTINGS, now, 14);
    expect(blocks.length).toBe(1);
  });

  it("schedules highest priority task first on day 1", () => {
    const tasks = [
      makeTask({
        title: "Later",
        deadline: addDays(now, 10),
        status: "todo",
        manualPriority: "low",
      }),
      makeTask({
        title: "Urgent",
        deadline: addDays(now, 1),
        status: "todo",
        manualPriority: "high",
        difficulty: 5,
      }),
    ];

    const { blocks } = generateSchedule(tasks, BASE_SETTINGS, now, 14);
    // First scheduled block should be the urgent task
    const urgentTask = tasks.find((t) => t.title === "Urgent")!;
    expect(blocks[0].taskId).toBe(urgentTask.id);
  });

  it("never schedules a task past its deadline", () => {
    const tasks = [
      makeTask({
        title: "Tight deadline",
        deadline: addDays(now, 1),
        status: "todo",
      }),
    ];

    const { blocks } = generateSchedule(tasks, BASE_SETTINGS, now, 14);
    if (blocks.length > 0) {
      const block = blocks[0];
      const blockDate = new Date(`${block.date}T${block.startTime}`);
      expect(blockDate.getTime()).toBeLessThan(
        addDays(now, 1).getTime()
      );
    }
  });

  it("returns unscheduled tasks when capacity is exceeded", () => {
    // Create many tasks that can't all fit in 14 days
    const manyTasks = Array.from({ length: 50 }, (_, i) =>
      makeTask({
        title: `Task ${i}`,
        deadline: addDays(now, 14),
        status: "todo",
      })
    );

    const limitedSettings: Settings = {
      ...BASE_SETTINGS,
      maxDailyStudyMin: 50, // only 1 session/day → 14 sessions max in 14 days
    };

    const { blocks, unscheduled } = generateSchedule(
      manyTasks,
      limitedSettings,
      now,
      14
    );

    expect(blocks.length).toBeLessThanOrEqual(14);
    expect(unscheduled.length).toBeGreaterThan(0);
    expect(blocks.length + unscheduled.length).toBe(50);
  });

  it("generates blocks with valid time format", () => {
    const tasks = [
      makeTask({ title: "Task", deadline: addDays(now, 5), status: "todo" }),
    ];

    const { blocks } = generateSchedule(tasks, BASE_SETTINGS, now, 14);
    blocks.forEach((block) => {
      expect(block.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(block.startTime).toMatch(/^\d{2}:\d{2}$/);
      expect(block.endTime).toMatch(/^\d{2}:\d{2}$/);
    });
  });
});

// ─── findNextAvailableSlot ────────────────────────────────────────────────────

describe("findNextAvailableSlot", () => {
  it("returns a slot when none are occupied", () => {
    const slot = findNextAvailableSlot(BASE_SETTINGS, [], new Date());
    expect(slot).not.toBeNull();
    expect(slot?.date).toBeDefined();
    expect(slot?.startTime).toBeDefined();
  });

  it("skips occupied slots", () => {
    const startDate = new Date("2025-06-15");
    const slots = generateDaySlots(startDate, BASE_SETTINGS);
    // Occupy all slots on day 1
    const existingBlocks = slots.map((s) => ({
      taskId: "x",
      date: format(startDate, "yyyy-MM-dd"),
      startTime: format(s.start, "HH:mm"),
      endTime: format(s.end, "HH:mm"),
      sessionIndex: 0,
    }));

    const nextSlot = findNextAvailableSlot(
      BASE_SETTINGS,
      existingBlocks,
      startDate
    );
    // Should find a slot on a future day
    expect(nextSlot?.date).not.toBe(format(startDate, "yyyy-MM-dd"));
  });

  it("returns null if no slot found in 30 days", () => {
    // Fill every slot for 30 days
    const startDate = new Date("2025-06-15");
    const allBlocks: Parameters<typeof findNextAvailableSlot>[1] = [];

    for (let i = 0; i < 30; i++) {
      const d = addDays(startDate, i);
      const slots = generateDaySlots(d, BASE_SETTINGS);
      slots.forEach((s) => {
        allBlocks.push({
          taskId: "x",
          date: format(d, "yyyy-MM-dd"),
          startTime: format(s.start, "HH:mm"),
          endTime: format(s.end, "HH:mm"),
          sessionIndex: 0,
        });
      });
    }

    const result = findNextAvailableSlot(BASE_SETTINGS, allBlocks, startDate);
    expect(result).toBeNull();
  });
});
