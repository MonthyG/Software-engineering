"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import type {
  Task,
  Subject,
  ActivityLog,
  Settings,
  UserProfile,
  TaskStatus,
  ScheduledBlock,
} from "@/types";
import { VALID_TRANSITIONS } from "@/types";

// ─── Defaults ─────────────────────────────────────────────────────────────────

export const DEFAULT_SETTINGS: Settings = {
  workingHours: { start: "09:00", end: "22:00" },
  sessionLengthMin: 50,
  breakLengthMin: 10,
  longBreakLengthMin: 15,
  maxDailyStudyMin: 480,
  reminderLeadTimeMin: 60,
  weights: { urgency: 0.5, difficulty: 0.3, importance: 0.2 },
};

const DEFAULT_PROFILE: UserProfile = {
  name: "Student",
  school: "University",
  semester: "Fall 2025",
  avatarInitials: "ST",
};

// ─── Store shape ──────────────────────────────────────────────────────────────

interface StoreState {
  // Persisted data
  version: number;
  tasks: Task[];
  subjects: Subject[];
  logs: ActivityLog[];
  settings: Settings;
  profile: UserProfile;
  seedLoaded: boolean;
  scheduledBlocks: ScheduledBlock[];

  // Task selectors
  getTaskById: (id: string) => Task | undefined;
  getSubjectById: (id: string) => Subject | undefined;
  getTasksByStatus: (status: TaskStatus) => Task[];
  getTasksBySubject: (subjectId: string) => Task[];
  getTodaysTasks: () => Task[];
  getOverdueTasks: () => Task[];

  // Task actions
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => Task;
  updateTask: (id: string, updates: Partial<Omit<Task, "id">>) => void;
  deleteTask: (id: string) => void;
  /** Enforces the state machine. Throws on invalid transition. */
  transitionTask: (id: string, to: TaskStatus) => void;

  // Subject actions
  addSubject: (subject: Omit<Subject, "id">) => Subject;
  updateSubject: (id: string, updates: Partial<Omit<Subject, "id">>) => void;
  deleteSubject: (id: string) => void;

  // Settings / profile
  updateSettings: (updates: Partial<Settings>) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;

  // Schedule
  setScheduledBlocks: (blocks: ScheduledBlock[]) => void;
  applyScheduledBlocks: (blocks: ScheduledBlock[]) => void;

  // Data management
  setSeedLoaded: () => void;
  clearAllData: () => void;
  exportData: () => string;
  importData: (json: string) => void;

  // Logs
  addLog: (entry: Omit<ActivityLog, "id" | "timestamp">) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      version: 1,
      tasks: [],
      subjects: [],
      logs: [],
      settings: DEFAULT_SETTINGS,
      profile: DEFAULT_PROFILE,
      seedLoaded: false,
      scheduledBlocks: [],

      // ── Selectors ──────────────────────────────────────────────────────────

      getTaskById: (id) => get().tasks.find((t) => t.id === id),

      getSubjectById: (id) => get().subjects.find((s) => s.id === id),

      getTasksByStatus: (status) =>
        get().tasks.filter((t) => t.status === status),

      getTasksBySubject: (subjectId) =>
        get().tasks.filter((t) => t.subjectId === subjectId),

      getTodaysTasks: () => {
        const today = new Date().toDateString();
        return get().tasks.filter((t) => {
          if (t.scheduledAt) {
            return new Date(t.scheduledAt).toDateString() === today;
          }
          return new Date(t.deadline).toDateString() === today;
        });
      },

      getOverdueTasks: () => {
        const now = new Date();
        return get().tasks.filter(
          (t) =>
            t.status !== "completed" &&
            t.status !== "overdue" &&
            new Date(t.deadline) < now
        );
      },

      // ── Task actions ───────────────────────────────────────────────────────

      addTask: (taskData) => {
        const task: Task = {
          ...taskData,
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ tasks: [...s.tasks, task] }));
        get().addLog({
          taskId: task.id,
          taskTitle: task.title,
          action: "created",
          to: task.status,
        });
        return task;
      },

      updateTask: (id, updates) => {
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? { ...t, ...updates, updatedAt: new Date().toISOString() }
              : t
          ),
        }));
      },

      deleteTask: (id) => {
        const task = get().tasks.find((t) => t.id === id);
        if (task) {
          get().addLog({
            taskId: id,
            taskTitle: task.title,
            action: "deleted",
          });
        }
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
      },

      transitionTask: (id, to) => {
        const task = get().tasks.find((t) => t.id === id);
        if (!task) throw new Error(`Task ${id} not found`);

        const allowed = VALID_TRANSITIONS[task.status];
        if (!allowed.includes(to)) {
          throw new Error(
            `Invalid transition: ${task.status} → ${to}. Allowed: ${allowed.join(", ")}`
          );
        }

        const extras: Partial<Task> = { status: to };
        if (to === "completed") extras.completedAt = new Date().toISOString();
        if (to === "in_progress" && !task.scheduledAt)
          extras.scheduledAt = new Date().toISOString();
        // Reopen clears completion marker
        if (to === "todo") extras.completedAt = null;

        get().updateTask(id, extras);
        get().addLog({
          taskId: id,
          taskTitle: task.title,
          action: "status_changed",
          from: task.status,
          to,
        });
      },

      // ── Subject actions ────────────────────────────────────────────────────

      addSubject: (data) => {
        const subject: Subject = { ...data, id: uuidv4() };
        set((s) => ({ subjects: [...s.subjects, subject] }));
        return subject;
      },

      updateSubject: (id, updates) => {
        set((s) => ({
          subjects: s.subjects.map((sub) =>
            sub.id === id ? { ...sub, ...updates } : sub
          ),
        }));
      },

      deleteSubject: (id) => {
        set((s) => ({
          subjects: s.subjects.filter((sub) => sub.id !== id),
          // Orphan tasks, don't delete them
          tasks: s.tasks.map((t) =>
            t.subjectId === id ? { ...t, subjectId: null } : t
          ),
        }));
      },

      // ── Settings / profile ─────────────────────────────────────────────────

      updateSettings: (updates) => {
        set((s) => ({ settings: { ...s.settings, ...updates } }));
      },

      updateProfile: (updates) => {
        set((s) => ({ profile: { ...s.profile, ...updates } }));
      },

      // ── Schedule ───────────────────────────────────────────────────────────

      setScheduledBlocks: (blocks) => set({ scheduledBlocks: blocks }),

      applyScheduledBlocks: (blocks) => {
        // Mark each task as Scheduled and set its scheduledAt time
        blocks.forEach((block) => {
          const task = get().tasks.find((t) => t.id === block.taskId);
          if (!task) return;
          const scheduledAt = `${block.date}T${block.startTime}:00`;
          get().updateTask(block.taskId, {
            scheduledAt,
            status: "scheduled",
          });
          get().addLog({
            taskId: block.taskId,
            taskTitle: task.title,
            action: "scheduled",
            from: task.status,
            to: "scheduled",
          });
        });
        set({ scheduledBlocks: [] });
      },

      // ── Data management ────────────────────────────────────────────────────

      setSeedLoaded: () => set({ seedLoaded: true }),

      clearAllData: () => {
        set({
          tasks: [],
          subjects: [],
          logs: [],
          settings: DEFAULT_SETTINGS,
          profile: DEFAULT_PROFILE,
          seedLoaded: false,
          scheduledBlocks: [],
        });
      },

      exportData: () => {
        const { tasks, subjects, logs, settings, profile } = get();
        return JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            tasks,
            subjects,
            logs,
            settings,
            profile,
          },
          null,
          2
        );
      },

      importData: (json) => {
        const data = JSON.parse(json);
        set({
          tasks: data.tasks ?? [],
          subjects: data.subjects ?? [],
          logs: data.logs ?? [],
          settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) },
          profile: { ...DEFAULT_PROFILE, ...(data.profile ?? {}) },
          seedLoaded: true,
        });
      },

      // ── Logs ───────────────────────────────────────────────────────────────

      addLog: (entry) => {
        const log: ActivityLog = {
          ...entry,
          id: uuidv4(),
          timestamp: new Date().toISOString(),
        };
        // Keep last 500 entries
        set((s) => ({ logs: [log, ...s.logs].slice(0, 500) }));
      },
    }),
    {
      name: "studysync-v1",
      storage: createJSONStorage(() => {
        // Guard against SSR
        if (typeof window === "undefined") {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          };
        }
        return localStorage;
      }),
    }
  )
);
