"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types";
import { STATUS_COLOR_MAP, STATUS_LABELS } from "@/types";
import { Button } from "@/components/ui/button";
import { TaskCard } from "./task-card";
import { TaskForm } from "@/components/task-form";
import { ScrollArea } from "@/components/ui/scroll-area";

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
}

export function KanbanColumn({ status, tasks }: KanbanColumnProps) {
  const [addOpen, setAddOpen] = useState(false);
  const colors = STATUS_COLOR_MAP[status];

  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <>
      <div
        className={cn(
          "flex flex-col rounded-xl border border-border bg-secondary/40 min-w-[280px] max-w-[280px] transition-colors",
          isOver && "ring-2 ring-primary/30 border-primary/20"
        )}
      >
        {/* Column header */}
        <div className="flex items-center gap-2 px-3 pt-3 pb-2">
          <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-md", colors.badge)}>
            {STATUS_LABELS[status]}
          </span>
          <span className="text-xs text-muted-foreground ml-0.5">
            {tasks.length}
          </span>

          {/* Only show Add button for actionable statuses */}
          {(status === "todo" || status === "scheduled") && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 ml-auto text-muted-foreground hover:text-foreground"
              onClick={() => setAddOpen(true)}
              aria-label={`Add task to ${STATUS_LABELS[status]}`}
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {/* Task list */}
        <ScrollArea className="flex-1 max-h-[calc(100vh-200px)]">
          <SortableContext
            items={tasks.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div
              ref={setNodeRef}
              className={cn(
                "flex flex-col gap-2 px-2 pb-3 min-h-[80px]",
                tasks.length === 0 && "items-center justify-center"
              )}
            >
              {tasks.length === 0 ? (
                <p className="text-xs text-muted-foreground py-8 text-center">
                  No tasks here
                </p>
              ) : (
                tasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))
              )}
            </div>
          </SortableContext>
        </ScrollArea>
      </div>

      <TaskForm
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultStatus={status}
      />
    </>
  );
}
