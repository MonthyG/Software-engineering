"use client";

import { useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import * as Icons from "lucide-react";
import {
  BookOpen,
  ChevronLeft,
  Plus,
  Heading1,
  Heading2,
  List,
  SeparatorHorizontal,
  Code,
  Type,
  CheckSquare,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { STATUS_COLOR_MAP, STATUS_LABELS } from "@/types";
import { cn, minutesToHours, contrastColor, formatDeadline } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TaskForm } from "@/components/task-form";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

// ─── Slash menu ───────────────────────────────────────────────────────────────

const SLASH_COMMANDS = [
  { label: "Heading 1", icon: Heading1, template: "\n# " },
  { label: "Heading 2", icon: Heading2, template: "\n## " },
  { label: "Bullet list", icon: List, template: "\n- " },
  { label: "To-do item", icon: CheckSquare, template: "\n☐ " },
  { label: "Divider", icon: SeparatorHorizontal, template: "\n---\n" },
  { label: "Code block", icon: Code, template: "\n```\n\n```\n" },
  { label: "Paragraph", icon: Type, template: "\n\n" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SubjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { subjects, tasks, updateSubject } = useStore();
  const subject = subjects.find((s) => s.id === id);

  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [notes, setNotes] = useState(subject?.notes ?? "");
  const [slashMenuPos, setSlashMenuPos] = useState<{ top: number; left: number } | null>(null);
  const [slashFilter, setSlashFilter] = useState("");
  const [slashStart, setSlashStart] = useState(-1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  if (!subject) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-muted-foreground">Subject not found</p>
          <Button
            variant="outline"
            className="mt-3"
            onClick={() => router.push("/subjects")}
          >
            Back to Subjects
          </Button>
        </div>
      </div>
    );
  }

  const subjectTasks = tasks.filter((t) => t.subjectId === id);
  const IconComponent =
    (Icons as unknown as Record<string, React.ElementType>)[subject.icon] ?? BookOpen;

  function saveNotes(value: string) {
    setNotes(value);
    updateSubject(id, { notes: value });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "/" && !slashMenuPos) {
      const ta = textareaRef.current!;
      const pos = ta.selectionStart;
      setSlashStart(pos);
      const coords = getCaretCoordinates(ta);
      setSlashMenuPos(coords);
      setSlashFilter("");
    } else if (slashMenuPos) {
      if (e.key === "Escape") {
        setSlashMenuPos(null);
      }
    }
  }

  function handleNoteChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value;
    saveNotes(value);

    if (slashMenuPos && slashStart !== -1) {
      const afterSlash = value.slice(slashStart + 1, e.target.selectionStart);
      if (afterSlash.includes(" ") || afterSlash.includes("\n")) {
        setSlashMenuPos(null);
      } else {
        setSlashFilter(afterSlash);
      }
    }
  }

  function applyCommand(template: string) {
    if (!textareaRef.current || slashStart === -1) return;
    const ta = textareaRef.current;
    const before = notes.slice(0, slashStart); // remove the "/"
    const after = notes.slice(ta.selectionStart);
    const newNotes = before + template + after;
    saveNotes(newNotes);
    setSlashMenuPos(null);
    setSlashStart(-1);
    // Reset cursor position
    setTimeout(() => {
      ta.selectionStart = ta.selectionEnd = before.length + template.length;
      ta.focus();
    }, 0);
  }

  const filteredCommands = SLASH_COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(slashFilter.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 px-6 py-3 border-b border-border text-sm text-muted-foreground">
        <Link href="/subjects" className="hover:text-foreground transition-colors">
          Subjects
        </Link>
        <ChevronLeft className="h-3 w-3 rotate-180" />
        <span className="text-foreground font-medium">{subject.name}</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Notes area */}
        <div className="flex-1 flex flex-col">
          {/* Subject header */}
          <div className="px-8 py-6 border-b border-border">
            <div className="flex items-center gap-4">
              <div
                className="h-12 w-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: subject.color }}
              >
                <IconComponent
                  className="h-6 w-6"
                  style={{ color: contrastColor(subject.color) }}
                />
              </div>
              <div>
                <h1 className="font-serif text-3xl text-foreground">
                  {subject.name}
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {subjectTasks.length} tasks ·{" "}
                  {minutesToHours(
                    subjectTasks.reduce((a, t) => a + t.durationMin, 0)
                  )}{" "}
                  total
                </p>
              </div>
            </div>
          </div>

          {/* Editable notes */}
          <div className="flex-1 relative px-8 py-4">
            {slashMenuPos && filteredCommands.length > 0 && (
              <div
                className="absolute z-50 bg-card border border-border rounded-lg shadow-lg py-1 min-w-[180px]"
                style={{ top: slashMenuPos.top + 24, left: slashMenuPos.left }}
              >
                {filteredCommands.map((cmd) => {
                  const Ic = cmd.icon;
                  return (
                    <button
                      key={cmd.label}
                      className="flex items-center gap-2 w-full px-3 py-1.5 text-sm hover:bg-secondary transition-colors"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyCommand(cmd.template);
                      }}
                    >
                      <Ic className="h-4 w-4 text-muted-foreground" />
                      {cmd.label}
                    </button>
                  );
                })}
              </div>
            )}

            <textarea
              ref={textareaRef}
              value={notes}
              onChange={handleNoteChange}
              onKeyDown={handleKeyDown}
              placeholder='Start writing notes for this subject… Type "/" for slash commands'
              className="w-full h-full min-h-[400px] bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 resize-none outline-none leading-relaxed font-sans"
              style={{ fontFamily: "inherit" }}
            />
          </div>
        </div>

        {/* Tasks sidebar */}
        <div className="w-72 shrink-0 border-l border-border flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <p className="text-sm font-semibold">Tasks</p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAddTaskOpen(true)}
              className="gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </Button>
          </div>

          <ScrollArea className="flex-1 p-3">
            {subjectTasks.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-sm text-muted-foreground">No tasks for this subject</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {subjectTasks.map((task) => {
                  const colors = STATUS_COLOR_MAP[task.status];
                  return (
                    <div
                      key={task.id}
                      className="rounded-lg border border-border bg-card p-2.5 space-y-1"
                    >
                      <div className="flex items-start gap-2">
                        <p className="text-xs font-medium flex-1 line-clamp-2">
                          {task.title}
                        </p>
                        <span className={cn("text-[10px] px-1.5 py-0.5 rounded shrink-0", colors.badge)}>
                          {STATUS_LABELS[task.status]}
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        {formatDeadline(task.deadline)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>

      <TaskForm
        open={addTaskOpen}
        onOpenChange={setAddTaskOpen}
        defaultStatus="todo"
      />
    </div>
  );
}

// Simple caret coordinate estimator (pixel-perfect not needed here)
function getCaretCoordinates(
  el: HTMLTextAreaElement
): { top: number; left: number } {
  const rect = el.getBoundingClientRect();
  const parentRect = el.parentElement?.getBoundingClientRect() ?? rect;
  return {
    top: rect.top - parentRect.top + 20,
    left: rect.left - parentRect.left + 20,
  };
}
