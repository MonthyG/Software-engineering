import { v4 as uuidv4 } from "uuid";
import { addDays, addHours, subDays, format } from "date-fns";
import type { Task, Subject, TaskStatus, Difficulty, ManualPriority } from "@/types";

const now = new Date();

// ─── Subjects ─────────────────────────────────────────────────────────────────

export const SEED_SUBJECTS: Subject[] = [
  {
    id: "sub-math",
    name: "Mathematics",
    color: "#5B6CFF",
    icon: "Calculator",
    notes:
      "<h2>Calculus II</h2><p>Focus areas: Integration by parts, series convergence, polar coordinates.</p>",
  },
  {
    id: "sub-physics",
    name: "Physics",
    color: "#FF8A5B",
    icon: "Zap",
    notes:
      "<h2>Mechanics & Waves</h2><p>Current chapter: Simple Harmonic Motion and Wave Optics.</p>",
  },
  {
    id: "sub-cs",
    name: "Computer Science",
    color: "#10B981",
    icon: "Code2",
    notes:
      "<h2>Algorithms & Data Structures</h2><p>Topics: Graphs, Dynamic Programming, NP-completeness.</p>",
  },
  {
    id: "sub-history",
    name: "History",
    color: "#F59E0B",
    icon: "BookOpen",
    notes:
      "<h2>20th Century World History</h2><p>Coverage: WWI to Cold War, with focus on primary sources.</p>",
  },
];

// ─── Task factory ─────────────────────────────────────────────────────────────

function makeTask(
  overrides: {
    title: string;
    subjectId: string;
    deadline: Date;
    difficulty: Difficulty;
    durationMin: number;
    manualPriority: ManualPriority;
    status?: TaskStatus;
    scheduledAt?: Date;
    completedAt?: Date;
    tags?: string[];
    description?: string;
  }
): Task {
  const {
    title,
    subjectId,
    deadline,
    difficulty,
    durationMin,
    manualPriority,
    status = "todo",
    scheduledAt,
    completedAt,
    tags = [],
    description = "",
  } = overrides;

  return {
    id: uuidv4(),
    title,
    description,
    subjectId,
    deadline: deadline.toISOString(),
    difficulty,
    durationMin,
    manualPriority,
    status,
    scheduledAt: scheduledAt ? scheduledAt.toISOString() : null,
    completedAt: completedAt ? completedAt.toISOString() : null,
    tags,
    createdAt: subDays(now, Math.floor(Math.random() * 7)).toISOString(),
    updatedAt: now.toISOString(),
  };
}

// ─── Tasks ────────────────────────────────────────────────────────────────────

export const SEED_TASKS: Task[] = [
  // Math (5 tasks)
  makeTask({
    title: "Problem Set 4 — Integration by Parts",
    subjectId: "sub-math",
    deadline: addDays(now, 2),
    difficulty: 4,
    durationMin: 90,
    manualPriority: "high",
    status: "in_progress",
    scheduledAt: addHours(now, -1),
    description: "<p>Complete problems 1–15 from Chapter 8.</p>",
    tags: ["calculus", "homework"],
  }),
  makeTask({
    title: "Study Series Convergence Tests",
    subjectId: "sub-math",
    deadline: addDays(now, 5),
    difficulty: 3,
    durationMin: 60,
    manualPriority: "med",
    status: "scheduled",
    scheduledAt: addDays(now, 1),
    tags: ["series", "midterm-prep"],
  }),
  makeTask({
    title: "Midterm 2 Review — All Topics",
    subjectId: "sub-math",
    deadline: addDays(now, 8),
    difficulty: 5,
    durationMin: 120,
    manualPriority: "high",
    status: "todo",
    tags: ["midterm", "review"],
  }),
  makeTask({
    title: "Polar Coordinates Practice",
    subjectId: "sub-math",
    deadline: addDays(now, 12),
    difficulty: 3,
    durationMin: 45,
    manualPriority: "low",
    status: "todo",
    tags: ["calculus"],
  }),
  makeTask({
    title: "Watch Lecture — Improper Integrals",
    subjectId: "sub-math",
    deadline: subDays(now, 1),
    difficulty: 2,
    durationMin: 50,
    manualPriority: "med",
    status: "overdue",
    tags: ["lecture"],
  }),

  // Physics (5 tasks)
  makeTask({
    title: "Lab Report — Pendulum Experiment",
    subjectId: "sub-physics",
    deadline: addDays(now, 3),
    difficulty: 3,
    durationMin: 75,
    manualPriority: "high",
    status: "in_progress",
    scheduledAt: now,
    description: "<p>Write up lab results and discuss error analysis.</p>",
    tags: ["lab", "report"],
  }),
  makeTask({
    title: "SHM Problem Set",
    subjectId: "sub-physics",
    deadline: addDays(now, 4),
    difficulty: 4,
    durationMin: 90,
    manualPriority: "high",
    status: "scheduled",
    scheduledAt: addDays(now, 2),
    tags: ["shm", "homework"],
  }),
  makeTask({
    title: "Read Chapter 16 — Wave Optics",
    subjectId: "sub-physics",
    deadline: addDays(now, 6),
    difficulty: 2,
    durationMin: 60,
    manualPriority: "med",
    status: "todo",
    tags: ["reading", "optics"],
  }),
  makeTask({
    title: "Physics Quiz Prep",
    subjectId: "sub-physics",
    deadline: addDays(now, 1),
    difficulty: 3,
    durationMin: 45,
    manualPriority: "high",
    status: "rescheduled",
    tags: ["quiz", "review"],
  }),
  makeTask({
    title: "Final Exam Review Guide",
    subjectId: "sub-physics",
    deadline: addDays(now, 20),
    difficulty: 5,
    durationMin: 180,
    manualPriority: "med",
    status: "todo",
    tags: ["final", "review"],
  }),

  // Computer Science (5 tasks)
  makeTask({
    title: "Implement Dijkstra's Algorithm",
    subjectId: "sub-cs",
    deadline: addDays(now, 4),
    difficulty: 4,
    durationMin: 120,
    manualPriority: "high",
    status: "in_progress",
    scheduledAt: subDays(now, 1),
    description: "<p>Implement with a min-heap. Include unit tests.</p>",
    tags: ["graphs", "algorithm", "coding"],
  }),
  makeTask({
    title: "Dynamic Programming — Coin Change Problem",
    subjectId: "sub-cs",
    deadline: addDays(now, 7),
    difficulty: 4,
    durationMin: 90,
    manualPriority: "med",
    status: "scheduled",
    scheduledAt: addDays(now, 3),
    tags: ["dp", "homework"],
  }),
  makeTask({
    title: "Read — NP-Completeness (CLRS Ch. 34)",
    subjectId: "sub-cs",
    deadline: addDays(now, 10),
    difficulty: 3,
    durationMin: 75,
    manualPriority: "low",
    status: "todo",
    tags: ["theory", "reading"],
  }),
  makeTask({
    title: "Project 3 — Graph Visualizer",
    subjectId: "sub-cs",
    deadline: addDays(now, 14),
    difficulty: 5,
    durationMin: 240,
    manualPriority: "high",
    status: "todo",
    tags: ["project", "graphs"],
  }),
  makeTask({
    title: "Weekly Problem Set 6",
    subjectId: "sub-cs",
    deadline: addDays(now, 2),
    difficulty: 3,
    durationMin: 60,
    manualPriority: "med",
    status: "completed",
    completedAt: subDays(now, 1),
    tags: ["homework"],
  }),

  // History (5 tasks)
  makeTask({
    title: "Essay — Causes of WWI",
    subjectId: "sub-history",
    deadline: addDays(now, 5),
    difficulty: 3,
    durationMin: 120,
    manualPriority: "high",
    status: "scheduled",
    scheduledAt: addDays(now, 2),
    description: "<p>2000-word essay. Use at least 5 primary sources.</p>",
    tags: ["essay", "wwi"],
  }),
  makeTask({
    title: "Primary Source Analysis — Treaty of Versailles",
    subjectId: "sub-history",
    deadline: addDays(now, 3),
    difficulty: 2,
    durationMin: 45,
    manualPriority: "med",
    status: "todo",
    tags: ["analysis", "wwi"],
  }),
  makeTask({
    title: "Reading — Chapters 12–14",
    subjectId: "sub-history",
    deadline: addDays(now, 6),
    difficulty: 2,
    durationMin: 60,
    manualPriority: "low",
    status: "todo",
    tags: ["reading"],
  }),
  makeTask({
    title: "Discussion Post — Cold War Origins",
    subjectId: "sub-history",
    deadline: subDays(now, 2),
    difficulty: 2,
    durationMin: 30,
    manualPriority: "med",
    status: "completed",
    completedAt: subDays(now, 3),
    tags: ["discussion", "cold-war"],
  }),
  makeTask({
    title: "Final Paper Outline",
    subjectId: "sub-history",
    deadline: addDays(now, 15),
    difficulty: 3,
    durationMin: 60,
    manualPriority: "med",
    status: "todo",
    tags: ["final", "paper"],
  }),
];
