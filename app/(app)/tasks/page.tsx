"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Plus, LayoutGrid, Filter } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Task, TaskStatus } from "@/types";
import { ALL_STATUSES, STATUS_LABELS, VALID_TRANSITIONS } from "@/types";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/task-board/task-card";
import { KanbanColumn } from "@/components/task-board/kanban-column";
import { TaskForm } from "@/components/task-form";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export default function TasksPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [hiddenStatuses, setHiddenStatuses] = useState<Set<TaskStatus>>(
    new Set()
  );
  const { tasks, transitionTask } = useStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    // If dropped on a column (status string), transition the task
    if (ALL_STATUSES.includes(overId as TaskStatus)) {
      const newStatus = overId as TaskStatus;
      const task = tasks.find((t) => t.id === taskId);
      if (!task || task.status === newStatus) return;

      try {
        transitionTask(taskId, newStatus);
        toast.success(`Moved to ${STATUS_LABELS[newStatus]}`);
      } catch (e: unknown) {
        toast.error(e instanceof Error ? e.message : "Cannot make that transition");
      }
    }
  }

  const visibleStatuses = ALL_STATUSES.filter((s) => !hiddenStatuses.has(s));

  const toggleStatus = (status: TaskStatus) => {
    setHiddenStatuses((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  };

  const totalActive = tasks.filter(
    (t) => t.status !== "completed"
  ).length;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-background sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <LayoutGrid className="h-5 w-5 text-primary" />
          <div>
            <h1 className="font-semibold text-lg text-foreground">Tasks</h1>
            <p className="text-xs text-muted-foreground">
              {totalActive} active task{totalActive !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter by status */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="h-4 w-4" />
                Filter
                {hiddenStatuses.size > 0 && (
                  <span className="ml-1 text-xs bg-primary text-primary-foreground rounded-full w-4 h-4 flex items-center justify-center">
                    {hiddenStatuses.size}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Show columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {ALL_STATUSES.map((status) => (
                <DropdownMenuCheckboxItem
                  key={status}
                  checked={!hiddenStatuses.has(status)}
                  onCheckedChange={() => toggleStatus(status)}
                >
                  {STATUS_LABELS[status]}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={() => setAddOpen(true)} size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-x-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 p-6 min-w-max h-full">
            {visibleStatuses.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                tasks={tasks.filter((t) => t.status === status)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <TaskCard task={activeTask} overlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <TaskForm open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
