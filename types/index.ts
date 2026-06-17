// ─── Task State Machine ───────────────────────────────────────────────────────

export type TaskStatus =
  | "todo"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "overdue"
  | "rescheduled";

export type ManualPriority = "low" | "med" | "high";

export type Difficulty = 1 | 2 | 3 | 4 | 5;

// ─── Core Entities ────────────────────────────────────────────────────────────

export interface Task {
  id: string;
  title: string;
  description: string; // HTML from rich editor
  subjectId: string | null;
  deadline: string; // ISO datetime
  difficulty: Difficulty;
  durationMin: number;
  manualPriority: ManualPriority;
  status: TaskStatus;
  scheduledAt: string | null; // ISO datetime of scheduled session start
  completedAt: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string; // hex
  icon: string; // lucide icon name
  notes: string; // rich text HTML
}

export interface ActivityLog {
  id: string;
  taskId: string;
  taskTitle: string;
  action: string;
  from?: TaskStatus;
  to?: TaskStatus;
  timestamp: string;
}

export interface Settings {
  workingHours: { start: string; end: string }; // "HH:mm"
  sessionLengthMin: number;
  breakLengthMin: number;
  longBreakLengthMin: number; // after every 4 sessions
  maxDailyStudyMin: number;
  reminderLeadTimeMin: number; // 15 | 60 | 1440
  weights: { urgency: number; difficulty: number; importance: number };
}

export interface UserProfile {
  name: string;
  school: string;
  semester: string;
  avatarInitials: string;
}

export interface ScheduledBlock {
  taskId: string;
  date: string; // "yyyy-MM-dd"
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  sessionIndex: number;
}

// ─── State Machine ────────────────────────────────────────────────────────────

export const VALID_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  todo: ["scheduled", "in_progress", "completed"],
  scheduled: ["in_progress", "completed", "overdue", "rescheduled"],
  in_progress: ["completed", "overdue"],
  overdue: ["rescheduled", "completed"],
  rescheduled: ["scheduled", "in_progress", "completed"],
  completed: ["todo"], // reopen
};

export const ALL_STATUSES: TaskStatus[] = [
  "todo",
  "scheduled",
  "in_progress",
  "completed",
  "overdue",
  "rescheduled",
];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  scheduled: "Scheduled",
  in_progress: "In Progress",
  completed: "Completed",
  overdue: "Overdue",
  rescheduled: "Rescheduled",
};

// Tailwind color class stems for each status
export const STATUS_COLOR_MAP: Record<
  TaskStatus,
  { bg: string; text: string; border: string; badge: string }
> = {
  todo: {
    bg: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-200 dark:border-slate-700",
    badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  scheduled: {
    bg: "bg-indigo-50 dark:bg-indigo-950",
    text: "text-indigo-700 dark:text-indigo-300",
    border: "border-indigo-200 dark:border-indigo-800",
    badge:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
  },
  in_progress: {
    bg: "bg-amber-50 dark:bg-amber-950",
    text: "text-amber-700 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-800",
    badge:
      "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  completed: {
    bg: "bg-emerald-50 dark:bg-emerald-950",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800",
    badge:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  },
  overdue: {
    bg: "bg-rose-50 dark:bg-rose-950",
    text: "text-rose-700 dark:text-rose-300",
    border: "border-rose-200 dark:border-rose-800",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300",
  },
  rescheduled: {
    bg: "bg-purple-50 dark:bg-purple-950",
    text: "text-purple-700 dark:text-purple-300",
    border: "border-purple-200 dark:border-purple-800",
    badge:
      "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  },
};

export const PRIORITY_LABELS: Record<ManualPriority, string> = {
  low: "Low",
  med: "Medium",
  high: "High",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  1: "Very Easy",
  2: "Easy",
  3: "Moderate",
  4: "Hard",
  5: "Very Hard",
};
