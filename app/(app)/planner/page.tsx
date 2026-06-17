"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import {
  Wand2,
  Play,
  CheckCheck,
  Calendar,
  Clock,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { generateSchedule } from "@/lib/algorithms/scheduler";
import { computePriorityScore } from "@/lib/algorithms/prioritization";
import type { ScheduledBlock, Task } from "@/types";
import { STATUS_COLOR_MAP } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn, minutesToHours } from "@/lib/utils";

// ─── Block card ───────────────────────────────────────────────────────────────

function BlockCard({
  block,
  task,
  subject,
}: {
  block: ScheduledBlock;
  task: Task;
  subject?: { name: string; color: string } | null;
}) {
  const colors = STATUS_COLOR_MAP[task.status];

  return (
    <div className="flex items-start gap-3 py-3 group">
      {/* Time column */}
      <div className="w-20 shrink-0 text-right">
        <p className="text-xs font-mono text-foreground">{block.startTime}</p>
        <p className="text-xs font-mono text-muted-foreground">{block.endTime}</p>
      </div>

      {/* Line */}
      <div className="flex flex-col items-center pt-1">
        <div className="w-2 h-2 rounded-full bg-primary" />
        <div className="w-px flex-1 bg-border mt-1" />
      </div>

      {/* Content */}
      <div className="flex-1 bg-card rounded-lg border border-border p-3 mb-2 hover:border-primary/30 transition-colors">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium leading-snug">{task.title}</p>
          <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
        </div>
        {subject && (
          <div className="flex items-center gap-1.5 mt-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: subject.color }}
            />
            <span className="text-xs text-muted-foreground">{subject.name}</span>
          </div>
        )}
        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
          <span>{minutesToHours(task.durationMin)}</span>
          <span>Due {format(parseISO(task.deadline), "MMM d")}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PlannerPage() {
  const { tasks, subjects, settings, setScheduledBlocks, applyScheduledBlocks, scheduledBlocks } =
    useStore();
  const [result, setResult] = useState<{
    blocks: ScheduledBlock[];
    unscheduled: Task[];
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const schedulableTasks = tasks.filter(
    (t) => t.status === "todo" || t.status === "rescheduled"
  );

  function handleGenerate() {
    setIsGenerating(true);
    try {
      const r = generateSchedule(tasks, settings, new Date(), 14);
      setResult(r);
      setScheduledBlocks(r.blocks);
      toast.success(
        `Generated ${r.blocks.length} sessions across ${
          new Set(r.blocks.map((b) => b.date)).size
        } days`
      );
    } catch (e) {
      toast.error("Failed to generate schedule");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleApply() {
    if (!result) return;
    applyScheduledBlocks(result.blocks);
    setResult(null);
    toast.success(`Scheduled ${result.blocks.length} tasks`);
  }

  // Group blocks by date
  const blocksByDate: Record<string, ScheduledBlock[]> = {};
  (result?.blocks ?? []).forEach((b) => {
    if (!blocksByDate[b.date]) blocksByDate[b.date] = [];
    blocksByDate[b.date].push(b);
  });
  const sortedDates = Object.keys(blocksByDate).sort();

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Wand2 className="h-5 w-5 text-primary" />
          <h1 className="font-serif text-3xl text-foreground">
            Auto-Scheduler
          </h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Generate an optimal study plan from your pending tasks, fitting your
          working hours and session preferences.
        </p>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
              Tasks to Schedule
            </p>
            <p className="text-2xl font-bold mt-1">{schedulableTasks.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              To Do + Rescheduled
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
              Working Hours
            </p>
            <p className="text-2xl font-bold mt-1">
              {settings.workingHours.start} – {settings.workingHours.end}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Max {minutesToHours(settings.maxDailyStudyMin)}/day
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
              Session Length
            </p>
            <p className="text-2xl font-bold mt-1">
              {settings.sessionLengthMin}m
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {settings.breakLengthMin}m break between sessions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Priority preview */}
      {schedulableTasks.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              Priority Order (highest first)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-1">
              {schedulableTasks
                .map((t) => ({
                  task: t,
                  score: computePriorityScore(t, settings.weights),
                }))
                .sort((a, b) => b.score - a.score)
                .slice(0, 5)
                .map(({ task, score }, i) => {
                  const subject = task.subjectId
                    ? subjects.find((s) => s.id === task.subjectId)
                    : null;
                  return (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 py-1.5"
                    >
                      <span className="text-xs text-muted-foreground w-4">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{task.title}</p>
                      </div>
                      {subject && (
                        <div
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: subject.color }}
                        />
                      )}
                      <span className="text-xs font-mono text-muted-foreground shrink-0">
                        {score.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              {schedulableTasks.length > 5 && (
                <p className="text-xs text-muted-foreground pl-7 pt-1">
                  +{schedulableTasks.length - 5} more tasks
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generate button */}
      <div className="flex items-center gap-3">
        <Button
          onClick={handleGenerate}
          disabled={schedulableTasks.length === 0 || isGenerating}
          size="lg"
          className="gap-2"
        >
          <Wand2 className="h-5 w-5" />
          {isGenerating ? "Generating…" : "Generate Schedule"}
        </Button>
        {result && (
          <Button onClick={handleApply} size="lg" variant="outline" className="gap-2">
            <CheckCheck className="h-5 w-5 text-emerald-500" />
            Apply to Tasks ({result.blocks.length})
          </Button>
        )}
      </div>

      {/* Schedule output */}
      {result && (
        <div className="space-y-4">
          {/* Unscheduled warning */}
          {result.unscheduled.length > 0 && (
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-900 p-4">
              <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                  {result.unscheduled.length} task
                  {result.unscheduled.length !== 1 ? "s" : ""} couldn&apos;t be scheduled
                </p>
                <p className="text-xs text-amber-600/80 dark:text-amber-500/80 mt-0.5">
                  They may fall outside the 14-day window or after their deadline.
                  Consider extending your working hours or reducing other tasks.
                </p>
                <div className="mt-2 space-y-0.5">
                  {result.unscheduled.map((t) => (
                    <p key={t.id} className="text-xs text-amber-700 dark:text-amber-400">
                      • {t.title}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Schedule by day */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Proposed Schedule — {result.blocks.length} sessions
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ScrollArea className="max-h-[60vh]">
                {sortedDates.map((date) => (
                  <div key={date} className="mb-4">
                    <p className="text-sm font-semibold text-foreground mb-2 sticky top-0 bg-card py-1">
                      {format(parseISO(date), "EEEE, MMMM d")}
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        {blocksByDate[date].length} session
                        {blocksByDate[date].length !== 1 ? "s" : ""}
                      </span>
                    </p>
                    {blocksByDate[date].map((block) => {
                      const task = tasks.find((t) => t.id === block.taskId);
                      if (!task) return null;
                      const subject = task.subjectId
                        ? subjects.find((s) => s.id === task.subjectId)
                        : null;
                      return (
                        <BlockCard
                          key={`${block.taskId}-${block.startTime}`}
                          block={block}
                          task={task}
                          subject={subject}
                        />
                      );
                    })}
                  </div>
                ))}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      )}

      {schedulableTasks.length === 0 && (
        <div className="text-center py-16">
          <CheckCheck className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">
            Nothing to schedule!
          </h3>
          <p className="text-sm text-muted-foreground">
            All tasks are either scheduled, in progress, or completed.
          </p>
        </div>
      )}
    </div>
  );
}
