"use client";

import { useState } from "react";
import { format, addDays } from "date-fns";
import { CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Task } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "Tomorrow", days: 1 },
  { label: "In 2 days", days: 2 },
  { label: "In 3 days", days: 3 },
  { label: "Next week", days: 7 },
];

interface RescheduleDialogProps {
  task: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RescheduleDialog({
  task,
  open,
  onOpenChange,
}: RescheduleDialogProps) {
  const { updateTask, transitionTask } = useStore();

  const [newDeadline, setNewDeadline] = useState(
    format(addDays(new Date(), 1), "yyyy-MM-dd'T'HH:mm")
  );

  function applyPreset(days: number) {
    const base = new Date(task.deadline);
    const next = addDays(new Date(), days);
    next.setHours(base.getHours(), base.getMinutes(), 0, 0);
    setNewDeadline(format(next, "yyyy-MM-dd'T'HH:mm"));
  }

  function handleConfirm() {
    const iso = new Date(newDeadline).toISOString();
    updateTask(task.id, { deadline: iso, scheduledAt: iso });
    try {
      transitionTask(task.id, "rescheduled");
    } catch {
      // task may already be in rescheduled state — date update is enough
    }
    toast.success("Task rescheduled", {
      description: format(new Date(newDeadline), "EEE, MMM d 'at' h:mm a"),
    });
    onOpenChange(false);
  }

  const isValidDate = newDeadline && new Date(newDeadline) > new Date();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <CalendarClock className="h-5 w-5 text-purple-500" />
            <DialogTitle className="font-serif text-xl">
              Reschedule Task
            </DialogTitle>
          </div>
          <DialogDescription className="text-sm text-muted-foreground line-clamp-2">
            {task.title}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Quick-pick chips */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">
              Quick pick
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map(({ label, days }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => applyPreset(days)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    "border-border bg-secondary hover:bg-primary/10 hover:border-primary/40 hover:text-primary"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom date + time — OK is inside the picker */}
          <div className="space-y-1.5">
            <Label>New deadline</Label>
            <DateTimePicker
              value={newDeadline}
              onChange={setNewDeadline}
              min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
            />
            {newDeadline && !isValidDate && (
              <p className="text-xs text-destructive">
                Please choose a future date and time.
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!isValidDate}
            className="gap-2"
          >
            <CalendarClock className="h-4 w-4" />
            Reschedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
