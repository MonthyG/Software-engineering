"use client";

import { useState } from "react";
import { RescheduleDialog } from "@/components/reschedule-dialog";
import type { Task as TaskType } from "@/types";
import { format } from "date-fns";
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  Plus,
  BookOpen,
  Flame,
  Target,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, minutesToHours, formatDeadline } from "@/lib/utils";
import { STATUS_COLOR_MAP, STATUS_LABELS } from "@/types";
import type { Task } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TaskForm } from "@/components/task-form";
import { ScrollArea } from "@/components/ui/scroll-area";

// ─── Stats card ───────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card className="hover:shadow-sm transition-shadow">
      <CardContent className="pt-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
              {label}
            </p>
            <p className="text-2xl font-bold mt-1 text-foreground">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <div className={`p-2 rounded-lg ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Task row ─────────────────────────────────────────────────────────────────

function TaskRow({ task, onMarkDone }: { task: Task; onMarkDone: () => void }) {
  const colors = STATUS_COLOR_MAP[task.status];
  const { getSubjectById } = useStore();
  const subject = task.subjectId ? getSubjectById(task.subjectId) : null;

  return (
    <div className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-secondary/50 transition-colors group">
      <button
        onClick={onMarkDone}
        className={cn(
          "h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
          task.status === "completed"
            ? "border-emerald-500 bg-emerald-500"
            : "border-muted-foreground/40 hover:border-primary"
        )}
        aria-label="Toggle completion"
      >
        {task.status === "completed" && (
          <CheckCircle className="h-3 w-3 text-white" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm font-medium truncate",
            task.status === "completed" &&
              "line-through text-muted-foreground"
          )}
        >
          {task.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {subject && (
            <span className="text-xs text-muted-foreground">{subject.name}</span>
          )}
          <span className="text-xs text-muted-foreground">
            {formatDeadline(task.deadline)}
          </span>
        </div>
      </div>

      <span className={cn("text-xs px-2 py-0.5 rounded-md shrink-0", colors.badge)}>
        {STATUS_LABELS[task.status]}
      </span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [rescheduleTask, setRescheduleTask] = useState<TaskType | null>(null);
  const { tasks, subjects, transitionTask, logs } = useStore();

  const today = new Date();
  const todayStr = format(today, "EEEE, MMMM d");

  // Stats
  const completedThisWeek = tasks.filter(
    (t) =>
      t.completedAt &&
      new Date(t.completedAt) > new Date(Date.now() - 7 * 86400000)
  ).length;

  const inProgress = tasks.filter((t) => t.status === "in_progress");
  const overdue = tasks.filter((t) => t.status === "overdue");
  const totalActive = tasks.filter(
    (t) => t.status !== "completed" && t.status !== "overdue"
  ).length;

  const completionRate =
    tasks.length > 0
      ? Math.round(
          (tasks.filter((t) => t.status === "completed").length / tasks.length) * 100
        )
      : 0;

  // Calculate study streak (days with at least one completed task)
  const studyDays = new Set(
    tasks
      .filter((t) => t.completedAt)
      .map((t) => format(new Date(t.completedAt!), "yyyy-MM-dd"))
  );

  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const d = format(
      new Date(Date.now() - i * 86400000),
      "yyyy-MM-dd"
    );
    if (studyDays.has(d)) streak++;
    else break;
  }

  // Today's tasks (due today or scheduled today)
  const todayTasks = tasks.filter((t) => {
    const dueToday =
      format(new Date(t.deadline), "yyyy-MM-dd") ===
      format(today, "yyyy-MM-dd");
    const scheduledToday =
      t.scheduledAt &&
      format(new Date(t.scheduledAt), "yyyy-MM-dd") ===
        format(today, "yyyy-MM-dd");
    return dueToday || scheduledToday;
  });

  const upcomingTasks = tasks
    .filter(
      (t) =>
        t.status !== "completed" &&
        new Date(t.deadline) > today &&
        !todayTasks.find((td) => td.id === t.id)
    )
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 8);

  function handleMarkDone(task: Task) {
    try {
      if (task.status === "completed") {
        transitionTask(task.id, "todo");
      } else {
        transitionTask(task.id, "completed");
      }
    } catch {
      // toast handled in transition
    }
  }

  const totalStudyMinutes = tasks
    .filter(
      (t) =>
        t.completedAt &&
        new Date(t.completedAt) > new Date(Date.now() - 7 * 86400000)
    )
    .reduce((acc, t) => acc + t.durationMin, 0);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{todayStr}</p>
          <h1 className="font-serif text-3xl text-foreground mt-1">
            Good{" "}
            {new Date().getHours() < 12
              ? "morning"
              : new Date().getHours() < 17
              ? "afternoon"
              : "evening"}{" "}
            👋
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            You have{" "}
            <span className="text-foreground font-medium">{todayTasks.length}</span>{" "}
            tasks for today and{" "}
            <span className="text-rose-500 font-medium">{overdue.length}</span> overdue.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Completed this week"
          value={completedThisWeek}
          sub={`${totalStudyMinutes ? minutesToHours(totalStudyMinutes) : "0h"} studied`}
          icon={CheckCircle}
          color="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard
          label="Study streak"
          value={`${streak}d`}
          sub={streak > 0 ? "Keep it going!" : "Start today!"}
          icon={Flame}
          color="bg-amber-500/10 text-amber-600"
        />
        <StatCard
          label="Completion rate"
          value={`${completionRate}%`}
          sub="all time"
          icon={Target}
          color="bg-primary/10 text-primary"
        />
        <StatCard
          label="Overdue tasks"
          value={overdue.length}
          sub={overdue.length > 0 ? "Needs attention" : "All clear!"}
          icon={AlertTriangle}
          color={
            overdue.length > 0
              ? "bg-rose-500/10 text-rose-600"
              : "bg-emerald-500/10 text-emerald-600"
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's tasks */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Today&apos;s Tasks
                <span className="text-xs font-normal text-muted-foreground ml-1">
                  {todayTasks.filter((t) => t.status === "completed").length}/
                  {todayTasks.length} done
                </span>
              </CardTitle>
              {todayTasks.length > 0 && (
                <Progress
                  value={
                    (todayTasks.filter((t) => t.status === "completed").length /
                      todayTasks.length) *
                    100
                  }
                  className="h-1.5 mt-2"
                />
              )}
            </CardHeader>
            <CardContent className="pt-0">
              {todayTasks.length === 0 ? (
                <div className="py-10 text-center">
                  <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    Nothing due today — enjoy the breathing room!
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => setAddOpen(true)}
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Add a task
                  </Button>
                </div>
              ) : (
                <ScrollArea className="max-h-[320px]">
                  <div className="space-y-0.5">
                    {todayTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        onMarkDone={() => handleMarkDone(task)}
                      />
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          {/* Overdue alert */}
          {overdue.length > 0 && (
            <Card className="mt-4 border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/30">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-rose-500 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-rose-700 dark:text-rose-400">
                      {overdue.length} overdue task{overdue.length !== 1 && "s"}
                    </p>
                    <div className="mt-2 space-y-1">
                      {overdue.slice(0, 3).map((task) => (
                        <div key={task.id} className="flex items-center justify-between text-xs">
                          <span className="text-foreground truncate">{task.title}</span>
                          <button
                            onClick={() => setRescheduleTask(task)}
                            className="ml-2 shrink-0 text-purple-600 hover:text-purple-700 font-medium"
                          >
                            Reschedule…
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Upcoming */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Coming Up
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {upcomingTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No upcoming tasks
                </p>
              ) : (
                <div className="space-y-2">
                  {upcomingTasks.map((task) => (
                    <div key={task.id} className="flex items-start gap-2">
                      <div
                        className={cn(
                          "h-1.5 w-1.5 rounded-full mt-1.5 shrink-0",
                          STATUS_COLOR_MAP[task.status].text
                            .replace("text-", "bg-")
                            .split(" ")[0]
                        )}
                        style={{
                          backgroundColor:
                            task.status === "todo"
                              ? "#94a3b8"
                              : task.status === "scheduled"
                              ? "#818cf8"
                              : task.status === "in_progress"
                              ? "#f59e0b"
                              : "#a855f7",
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm truncate">{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(task.deadline), "MMM d")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Subjects summary */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                Subjects
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              {subjects.length === 0 ? (
                <p className="text-sm text-muted-foreground">No subjects yet</p>
              ) : (
                subjects.map((subject) => {
                  const count = tasks.filter(
                    (t) =>
                      t.subjectId === subject.id && t.status !== "completed"
                  ).length;
                  return (
                    <div
                      key={subject.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: subject.color }}
                        />
                        <span className="text-sm truncate">{subject.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {count} task{count !== 1 ? "s" : ""}
                      </span>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <TaskForm open={addOpen} onOpenChange={setAddOpen} />
      {rescheduleTask && (
        <RescheduleDialog
          task={rescheduleTask}
          open={!!rescheduleTask}
          onOpenChange={(open) => !open && setRescheduleTask(null)}
        />
      )}
    </div>
  );
}
