"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Star } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Task, TaskStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// ─── Schema ───────────────────────────────────────────────────────────────────

const taskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().default(""),
  subjectId: z.string().nullable().default(null),
  deadline: z.string().min(1, "Deadline is required"),
  difficulty: z.coerce.number().int().min(1).max(5).default(3),
  durationMin: z.coerce.number().int().min(5).max(480).default(60),
  manualPriority: z.enum(["low", "med", "high"]).default("med"),
  tags: z.string().default(""), // comma-separated, transformed on submit
});

type TaskFormValues = z.infer<typeof taskSchema>;

// ─── Props ────────────────────────────────────────────────────────────────────

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultStatus?: TaskStatus;
  editTask?: Task; // when editing an existing task
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TaskForm({
  open,
  onOpenChange,
  defaultStatus = "todo",
  editTask,
}: TaskFormProps) {
  const { addTask, updateTask, subjects } = useStore();

  const defaultDeadline = format(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    "yyyy-MM-dd'T'HH:mm"
  );

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: editTask
      ? {
          title: editTask.title,
          description: editTask.description,
          subjectId: editTask.subjectId,
          deadline: format(new Date(editTask.deadline), "yyyy-MM-dd'T'HH:mm"),
          difficulty: editTask.difficulty,
          durationMin: editTask.durationMin,
          manualPriority: editTask.manualPriority,
          tags: editTask.tags.join(", "),
        }
      : {
          title: "",
          description: "",
          subjectId: null,
          deadline: defaultDeadline,
          difficulty: 3,
          durationMin: 60,
          manualPriority: "med",
          tags: "",
        },
  });

  const difficulty = form.watch("difficulty");

  function onSubmit(values: TaskFormValues) {
    const tags = values.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (editTask) {
      updateTask(editTask.id, {
        ...values,
        difficulty: values.difficulty as 1 | 2 | 3 | 4 | 5,
        deadline: new Date(values.deadline).toISOString(),
        subjectId: values.subjectId || null,
        tags,
      });
      toast.success("Task updated");
    } else {
      addTask({
        ...values,
        difficulty: values.difficulty as 1 | 2 | 3 | 4 | 5,
        deadline: new Date(values.deadline).toISOString(),
        subjectId: values.subjectId || null,
        tags,
        status: defaultStatus,
        scheduledAt: null,
        completedAt: null,
      });
      toast.success("Task created");
    }

    form.reset();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {editTask ? "Edit Task" : "New Task"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="e.g. Problem Set 3 — Integration"
              autoFocus
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Notes</Label>
            <Textarea
              id="description"
              placeholder="Add any details, links, or instructions…"
              rows={3}
              {...form.register("description")}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Subject */}
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select
                value={form.watch("subjectId") ?? "none"}
                onValueChange={(v) =>
                  form.setValue("subjectId", v === "none" ? null : v)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="No subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No subject</SelectItem>
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={form.watch("manualPriority")}
                onValueChange={(v) =>
                  form.setValue("manualPriority", v as "low" | "med" | "high")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="med">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Deadline */}
            <div className="space-y-1.5">
              <Label>Deadline *</Label>
              <DateTimePicker
                value={form.watch("deadline")}
                onChange={(v) =>
                  form.setValue("deadline", v, { shouldValidate: true })
                }
                min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
              />
              {form.formState.errors.deadline && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.deadline.message}
                </p>
              )}
            </div>

            {/* Duration */}
            <div className="space-y-1.5">
              <Label htmlFor="durationMin">Est. Duration (min)</Label>
              <Input
                id="durationMin"
                type="number"
                min={5}
                max={480}
                step={5}
                {...form.register("durationMin")}
              />
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-1.5">
            <Label>
              Difficulty — {["", "Very Easy", "Easy", "Moderate", "Hard", "Very Hard"][difficulty]}
            </Label>
            <div className="flex gap-1" role="radiogroup" aria-label="Difficulty">
              {([1, 2, 3, 4, 5] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => form.setValue("difficulty", d)}
                  className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  aria-label={`Difficulty ${d}`}
                  aria-pressed={difficulty >= d}
                >
                  <Star
                    className={cn(
                      "h-6 w-6 transition-colors",
                      difficulty >= d
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground/30"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              placeholder="homework, midterm, lab"
              {...form.register("tags")}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editTask ? "Save Changes" : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
