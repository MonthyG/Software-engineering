"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Clock,
  Star,
  Calendar,
  MoreHorizontal,
  Pencil,
  Trash2,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { cn, formatDeadline, minutesToHours, daysUntil } from "@/lib/utils";
import { useStore } from "@/lib/store";
import type { Task, TaskStatus } from "@/types";
import { STATUS_COLOR_MAP, STATUS_LABELS, VALID_TRANSITIONS } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TaskForm } from "@/components/task-form";
import { RescheduleDialog } from "@/components/reschedule-dialog";

interface TaskCardProps {
  task: Task;
  overlay?: boolean;
}

export function TaskCard({ task, overlay }: TaskCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const { transitionTask, deleteTask, getSubjectById } = useStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const subject = task.subjectId ? getSubjectById(task.subjectId) : null;
  const days = daysUntil(task.deadline);
  const colors = STATUS_COLOR_MAP[task.status];
  const allowedTransitions = VALID_TRANSITIONS[task.status];

  function handleTransition(to: TaskStatus) {
    try {
      transitionTask(task.id, to);
      toast.success(`Moved to ${STATUS_LABELS[to]}`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Invalid transition");
    }
  }

  function handleDelete() {
    deleteTask(task.id);
    toast.success("Task deleted");
  }

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "group relative bg-card rounded-lg border border-border p-3 space-y-2.5 transition-shadow",
          isDragging && "opacity-50 shadow-2xl scale-105",
          overlay && "shadow-2xl",
          "hover:border-primary/30 hover:shadow-sm"
        )}
        aria-label={`Task: ${task.title}`}
      >
        {/* Header row */}
        <div className="flex items-start gap-2">
          {/* Drag handle */}
          <button
            {...attributes}
            {...listeners}
            className="mt-0.5 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
            aria-label="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium leading-snug line-clamp-2">
              {task.title}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shrink-0"
                aria-label="Task options"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>

              {/* Status transitions */}
              {allowedTransitions.includes("completed") && (
                <DropdownMenuItem onClick={() => handleTransition("completed")}>
                  <CheckCircle className="mr-2 h-4 w-4 text-emerald-500" />
                  Mark Complete
                </DropdownMenuItem>
              )}
              {allowedTransitions.includes("in_progress") && (
                <DropdownMenuItem onClick={() => handleTransition("in_progress")}>
                  <RefreshCw className="mr-2 h-4 w-4 text-amber-500" />
                  Start
                </DropdownMenuItem>
              )}
              {allowedTransitions.includes("rescheduled") && (
                <DropdownMenuItem onClick={() => setRescheduleOpen(true)}>
                  <Calendar className="mr-2 h-4 w-4 text-purple-500" />
                  Reschedule…
                </DropdownMenuItem>
              )}
              {allowedTransitions.includes("todo") && (
                <DropdownMenuItem onClick={() => handleTransition("todo")}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Reopen
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Subject chip */}
        {subject && (
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: subject.color }}
            />
            <span className="text-xs text-muted-foreground truncate">
              {subject.name}
            </span>
          </div>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {/* Deadline */}
          <span
            className={cn(
              "flex items-center gap-1",
              days < 0 && "text-rose-500",
              days === 0 && "text-amber-500 font-medium"
            )}
          >
            <Calendar className="h-3 w-3" />
            {days < 0
              ? `${Math.abs(days)}d overdue`
              : days === 0
              ? "Due today"
              : `${days}d left`}
          </span>

          {/* Duration */}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {minutesToHours(task.durationMin)}
          </span>

          {/* Difficulty stars */}
          <span className="flex items-center gap-0.5 ml-auto">
            {Array.from({ length: task.difficulty }).map((_, i) => (
              <Star
                key={i}
                className="h-3 w-3 fill-amber-400 text-amber-400"
              />
            ))}
          </span>
        </div>

        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
            {task.tags.length > 3 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                +{task.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Priority indicator strip */}
        <div
          className={cn(
            "absolute left-0 top-3 bottom-3 w-0.5 rounded-r",
            task.manualPriority === "high" && "bg-rose-400",
            task.manualPriority === "med" && "bg-amber-400",
            task.manualPriority === "low" && "bg-slate-300"
          )}
        />
      </div>

      <TaskForm
        open={editOpen}
        onOpenChange={setEditOpen}
        editTask={task}
      />
      <RescheduleDialog
        task={task}
        open={rescheduleOpen}
        onOpenChange={setRescheduleOpen}
      />
    </>
  );
}
