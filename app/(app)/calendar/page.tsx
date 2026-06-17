"use client";

import { useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
} from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import type { Task } from "@/types";
import { STATUS_COLOR_MAP } from "@/types";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskForm } from "@/components/task-form";
import { ScrollArea } from "@/components/ui/scroll-area";

// ─── Day cell ─────────────────────────────────────────────────────────────────

function DayCell({
  date,
  tasks,
  currentMonth,
  selected,
  onSelect,
}: {
  date: Date;
  tasks: Task[];
  currentMonth: Date;
  selected: boolean;
  onSelect: () => void;
}) {
  const isCurrentMonth = isSameMonth(date, currentMonth);
  const isCurrentDay = isToday(date);

  return (
    <button
      onClick={onSelect}
      className={cn(
        "relative flex flex-col p-1.5 min-h-[90px] rounded-lg border text-left transition-colors",
        isCurrentMonth
          ? "bg-card hover:bg-secondary/50"
          : "bg-secondary/20 text-muted-foreground",
        selected && "ring-2 ring-primary",
        isCurrentDay && "border-primary/50"
      )}
    >
      <span
        className={cn(
          "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full",
          isCurrentDay && "bg-primary text-primary-foreground"
        )}
      >
        {format(date, "d")}
      </span>

      <div className="flex flex-col gap-0.5 mt-1 w-full overflow-hidden">
        {tasks.slice(0, 3).map((task) => (
          <div
            key={task.id}
            className={cn(
              "text-[10px] truncate rounded px-1 py-0.5 font-medium",
              STATUS_COLOR_MAP[task.status].badge
            )}
          >
            {task.title}
          </div>
        ))}
        {tasks.length > 3 && (
          <span className="text-[10px] text-muted-foreground pl-1">
            +{tasks.length - 3} more
          </span>
        )}
      </div>
    </button>
  );
}

// ─── Day detail panel ─────────────────────────────────────────────────────────

function DayDetail({
  date,
  tasks,
  onAddTask,
}: {
  date: Date;
  tasks: Task[];
  onAddTask: () => void;
}) {
  const { getSubjectById } = useStore();

  return (
    <div className="border-l border-border h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div>
          <p className="font-semibold text-foreground">
            {format(date, "EEEE")}
          </p>
          <p className="text-sm text-muted-foreground">
            {format(date, "MMMM d, yyyy")}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={onAddTask} className="gap-1">
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        {tasks.length === 0 ? (
          <div className="text-center py-10">
            <CalendarDays className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Nothing due today</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => {
              const subject = task.subjectId
                ? getSubjectById(task.subjectId)
                : null;
              const colors = STATUS_COLOR_MAP[task.status];

              return (
                <div
                  key={task.id}
                  className="rounded-lg border border-border bg-card p-3 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-tight">
                      {task.title}
                    </p>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded shrink-0", colors.badge)}>
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {subject && (
                      <div className="flex items-center gap-1">
                        <div
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: subject.color }}
                        />
                        {subject.name}
                      </div>
                    )}
                    <span>
                      {format(parseISO(task.deadline), "h:mm a")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [addOpen, setAddOpen] = useState(false);
  const { tasks } = useStore();

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  function getTasksForDay(date: Date): Task[] {
    return tasks.filter((task) => {
      const deadlineDay = format(parseISO(task.deadline), "yyyy-MM-dd");
      const scheduledDay = task.scheduledAt
        ? format(parseISO(task.scheduledAt), "yyyy-MM-dd")
        : null;
      const targetDay = format(date, "yyyy-MM-dd");
      return deadlineDay === targetDay || scheduledDay === targetDay;
    });
  }

  const selectedDayTasks = getTasksForDay(selectedDay);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-3">
          <CalendarDays className="h-5 w-5 text-primary" />
          <h1 className="font-semibold text-lg text-foreground">Calendar</h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium w-32 text-center">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCurrentMonth(new Date());
              setSelectedDay(new Date());
            }}
          >
            Today
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Calendar grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Day labels */}
          <div className="grid grid-cols-7 mb-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div
                key={d}
                className="text-xs font-medium text-muted-foreground text-center py-1"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => (
              <DayCell
                key={day.toISOString()}
                date={day}
                tasks={getTasksForDay(day)}
                currentMonth={currentMonth}
                selected={isSameDay(day, selectedDay)}
                onSelect={() => setSelectedDay(day)}
              />
            ))}
          </div>
        </div>

        {/* Day detail panel */}
        <div className="w-72 shrink-0">
          <DayDetail
            date={selectedDay}
            tasks={selectedDayTasks}
            onAddTask={() => setAddOpen(true)}
          />
        </div>
      </div>

      <TaskForm open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
