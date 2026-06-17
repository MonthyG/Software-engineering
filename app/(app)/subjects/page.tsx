"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
  BookMarked,
} from "lucide-react";
import * as Icons from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStore } from "@/lib/store";
import type { Subject } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { cn, contrastColor } from "@/lib/utils";

// ─── Available icons ──────────────────────────────────────────────────────────

const SUBJECT_ICONS = [
  "Calculator",
  "Zap",
  "Code2",
  "BookOpen",
  "FlaskConical",
  "Globe2",
  "Music",
  "Palette",
  "Microscope",
  "Landmark",
  "Dumbbell",
  "Brain",
  "Cpu",
  "Leaf",
  "Heart",
] as const;

const PRESET_COLORS = [
  "#5B6CFF",
  "#FF8A5B",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#EF4444",
  "#84CC16",
  "#F97316",
];

// ─── Schema ───────────────────────────────────────────────────────────────────

const subjectSchema = z.object({
  name: z.string().min(1, "Name is required").max(60),
  color: z.string().min(1),
  icon: z.string().min(1),
});
type SubjectFormValues = z.infer<typeof subjectSchema>;

// ─── Subject form dialog ──────────────────────────────────────────────────────

function SubjectDialog({
  open,
  onOpenChange,
  editSubject,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editSubject?: Subject;
}) {
  const { addSubject, updateSubject } = useStore();

  const form = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectSchema),
    defaultValues: editSubject
      ? {
          name: editSubject.name,
          color: editSubject.color,
          icon: editSubject.icon,
        }
      : {
          name: "",
          color: PRESET_COLORS[0],
          icon: SUBJECT_ICONS[0],
        },
  });

  const selectedIcon = form.watch("icon");
  const selectedColor = form.watch("color");

  function onSubmit(values: SubjectFormValues) {
    if (editSubject) {
      updateSubject(editSubject.id, values);
      toast.success("Subject updated");
    } else {
      addSubject({ ...values, notes: "" });
      toast.success("Subject created");
    }
    form.reset();
    onOpenChange(false);
  }

  const IconComponent =
    (Icons as unknown as Record<string, React.ElementType>)[selectedIcon] ?? BookOpen;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {editSubject ? "Edit Subject" : "New Subject"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Preview */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
            <div
              className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: selectedColor }}
            >
              <IconComponent
                className="h-5 w-5"
                style={{ color: contrastColor(selectedColor) }}
              />
            </div>
            <div>
              <p className="font-medium text-sm">
                {form.watch("name") || "Subject name"}
              </p>
              <p className="text-xs text-muted-foreground">Preview</p>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="subject-name">Name *</Label>
            <Input
              id="subject-name"
              placeholder="e.g. Mathematics"
              autoFocus
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          {/* Color */}
          <div className="space-y-1.5">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => form.setValue("color", c)}
                  className={cn(
                    "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                    selectedColor === c
                      ? "border-foreground scale-110"
                      : "border-transparent"
                  )}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          {/* Icon */}
          <div className="space-y-1.5">
            <Label>Icon</Label>
            <div className="flex flex-wrap gap-1.5">
              {SUBJECT_ICONS.map((iconName) => {
                const Ic = (Icons as unknown as Record<string, React.ElementType>)[iconName] ?? BookOpen;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => form.setValue("icon", iconName)}
                    className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center transition-colors",
                      selectedIcon === iconName
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                    )}
                    aria-label={iconName}
                  >
                    <Ic className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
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
              {editSubject ? "Save Changes" : "Create Subject"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SubjectsPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editSubject, setEditSubject] = useState<Subject | undefined>();
  const { subjects, tasks, deleteSubject } = useStore();

  function handleDelete(id: string) {
    if (!confirm("Delete this subject? Tasks will be unlinked.")) return;
    deleteSubject(id);
    toast.success("Subject deleted");
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookMarked className="h-5 w-5 text-primary" />
          <h1 className="font-serif text-3xl text-foreground">Subjects</h1>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Subject
        </Button>
      </div>

      {subjects.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="h-14 w-14 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-semibold text-lg text-foreground mb-2">
            No subjects yet
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Group your tasks by course or subject to stay organized.
          </p>
          <Button onClick={() => setCreateOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add your first subject
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => {
            const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
            const completedCount = subjectTasks.filter(
              (t) => t.status === "completed"
            ).length;
            const totalHours = Math.round(
              subjectTasks.reduce((acc, t) => acc + t.durationMin, 0) / 60
            );

            const IconComponent =
              (Icons as unknown as Record<string, React.ElementType>)[subject.icon] ??
              BookOpen;

            return (
              <Card
                key={subject.id}
                className="group hover:border-primary/30 hover:shadow-sm transition-all"
              >
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: subject.color }}
                    >
                      <IconComponent
                        className="h-5 w-5"
                        style={{ color: contrastColor(subject.color) }}
                      />
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setEditSubject(subject)}
                        aria-label="Edit subject"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(subject.id)}
                        aria-label="Delete subject"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <h3 className="font-semibold text-foreground">{subject.name}</h3>

                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{subjectTasks.length} tasks</span>
                    <span>{completedCount} done</span>
                    <span>{totalHours}h total</span>
                  </div>

                  <Link
                    href={`/subjects/${subject.id}`}
                    className="flex items-center gap-1 mt-3 text-xs text-primary hover:text-primary/80 transition-colors"
                  >
                    View notes
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <SubjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
      {editSubject && (
        <SubjectDialog
          open={!!editSubject}
          onOpenChange={(open) => !open && setEditSubject(undefined)}
          editSubject={editSubject}
        />
      )}
    </div>
  );
}
