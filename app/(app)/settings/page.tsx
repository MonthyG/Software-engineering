"use client";

import { useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Settings,
  Download,
  Upload,
  Trash2,
  User,
  Bell,
  Clock,
  Sliders,
} from "lucide-react";
import { toast } from "sonner";
import { useStore, DEFAULT_SETTINGS } from "@/lib/store";
import { SEED_TASKS, SEED_SUBJECTS } from "@/lib/seed";
import { downloadJSON, readFileAsText } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

// ─── Schemas ──────────────────────────────────────────────────────────────────

const profileSchema = z.object({
  name: z.string().min(1).max(80),
  school: z.string().max(100),
  semester: z.string().max(60),
});

const settingsSchema = z.object({
  workStart: z.string().regex(/^\d{2}:\d{2}$/),
  workEnd: z.string().regex(/^\d{2}:\d{2}$/),
  sessionLengthMin: z.coerce.number().int().min(15).max(180),
  breakLengthMin: z.coerce.number().int().min(5).max(30),
  longBreakLengthMin: z.coerce.number().int().min(10).max(60),
  maxDailyStudyMin: z.coerce.number().int().min(60).max(720),
  reminderLeadTimeMin: z.coerce.number().int(),
});

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    settings,
    profile,
    updateSettings,
    updateProfile,
    exportData,
    importData,
    clearAllData,
    setSeedLoaded,
  } = useStore();

  // ── Profile form ──────────────────────────────────────────────────────────

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      school: profile.school,
      semester: profile.semester,
    },
  });

  function saveProfile(values: z.infer<typeof profileSchema>) {
    updateProfile({
      ...values,
      avatarInitials: values.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2),
    });
    toast.success("Profile saved");
  }

  // ── Settings form ─────────────────────────────────────────────────────────

  const settingsForm = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      workStart: settings.workingHours.start,
      workEnd: settings.workingHours.end,
      sessionLengthMin: settings.sessionLengthMin,
      breakLengthMin: settings.breakLengthMin,
      longBreakLengthMin: settings.longBreakLengthMin,
      maxDailyStudyMin: settings.maxDailyStudyMin,
      reminderLeadTimeMin: settings.reminderLeadTimeMin,
    },
  });

  function saveSettings(values: z.infer<typeof settingsSchema>) {
    updateSettings({
      workingHours: { start: values.workStart, end: values.workEnd },
      sessionLengthMin: values.sessionLengthMin,
      breakLengthMin: values.breakLengthMin,
      longBreakLengthMin: values.longBreakLengthMin,
      maxDailyStudyMin: values.maxDailyStudyMin,
      reminderLeadTimeMin: values.reminderLeadTimeMin,
    });
    toast.success("Settings saved");
  }

  // ── Weight sliders (auto-save on change) ──────────────────────────────────

  function updateWeight(key: "urgency" | "difficulty" | "importance", val: number) {
    updateSettings({
      weights: { ...settings.weights, [key]: val },
    });
  }

  // ── Data management ────────────────────────────────────────────────────────

  function handleExport() {
    const json = exportData();
    downloadJSON(json, `studysync-backup-${Date.now()}.json`);
    toast.success("Data exported");
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const json = await readFileAsText(file);
      importData(json);
      toast.success("Data imported successfully");
    } catch {
      toast.error("Invalid file — could not parse JSON");
    }
    e.target.value = "";
  }

  function handleClear() {
    if (
      !confirm(
        "This will delete ALL tasks, subjects, and settings permanently. Continue?"
      )
    )
      return;
    clearAllData();
    toast.success("All data cleared");
  }

  function handleLoadDemo() {
    useStore.setState({
      subjects: SEED_SUBJECTS,
      tasks: SEED_TASKS,
    });
    setSeedLoaded();
    toast.success("Demo data loaded");
  }

  // ── Browser notifications ─────────────────────────────────────────────────

  async function requestNotifications() {
    if (!("Notification" in window)) {
      toast.error("Browser notifications not supported");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      toast.success("Notifications enabled");
    } else {
      toast.error("Permission denied");
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Settings className="h-5 w-5 text-primary" />
        <h1 className="font-serif text-3xl text-foreground">Settings</h1>
      </div>

      {/* ── Profile ────────────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4 text-primary" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={profileForm.handleSubmit(saveProfile)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="p-name">Your name</Label>
                <Input
                  id="p-name"
                  placeholder="Full name"
                  {...profileForm.register("name")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-school">School / University</Label>
                <Input
                  id="p-school"
                  placeholder="University name"
                  {...profileForm.register("school")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-semester">Semester</Label>
                <Input
                  id="p-semester"
                  placeholder="e.g. Fall 2025"
                  {...profileForm.register("semester")}
                />
              </div>
            </div>
            <Button type="submit" size="sm">
              Save Profile
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* ── Schedule Preferences ───────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4 text-primary" />
            Schedule Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={settingsForm.handleSubmit(saveSettings)}
            className="space-y-5"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="work-start">Work start</Label>
                <Input
                  id="work-start"
                  type="time"
                  {...settingsForm.register("workStart")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="work-end">Work end</Label>
                <Input
                  id="work-end"
                  type="time"
                  {...settingsForm.register("workEnd")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="max-daily">Max daily (min)</Label>
                <Input
                  id="max-daily"
                  type="number"
                  min={60}
                  max={720}
                  step={30}
                  {...settingsForm.register("maxDailyStudyMin")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="session-len">Session length</Label>
                <Select
                  value={String(settingsForm.watch("sessionLengthMin"))}
                  onValueChange={(v) =>
                    settingsForm.setValue("sessionLengthMin", Number(v))
                  }
                >
                  <SelectTrigger id="session-len">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25">25 min (Pomodoro)</SelectItem>
                    <SelectItem value="50">50 min (standard)</SelectItem>
                    <SelectItem value="90">90 min (deep work)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="break-len">Short break (min)</Label>
                <Input
                  id="break-len"
                  type="number"
                  min={5}
                  max={30}
                  {...settingsForm.register("breakLengthMin")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="long-break">Long break (min, after 4 sessions)</Label>
                <Input
                  id="long-break"
                  type="number"
                  min={10}
                  max={60}
                  {...settingsForm.register("longBreakLengthMin")}
                />
              </div>
            </div>

            <Button type="submit" size="sm">
              Save Schedule Settings
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* ── Priority Weights ────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sliders className="h-4 w-4 text-primary" />
            Priority Algorithm Weights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-xs text-muted-foreground">
            These weights determine how tasks are prioritized when generating
            your schedule. Values adjust the formula:{" "}
            <code className="font-mono text-foreground bg-secondary px-1 rounded text-[11px]">
              score = urgency×(1/days) + difficulty×(d/5) + importance×priority
            </code>
          </p>

          {(
            [
              {
                key: "urgency" as const,
                label: "Urgency weight",
                desc: "How much deadline proximity matters",
              },
              {
                key: "difficulty" as const,
                label: "Difficulty weight",
                desc: "How much task difficulty affects scheduling order",
              },
              {
                key: "importance" as const,
                label: "Importance weight",
                desc: "How much your manual priority rating matters",
              },
            ] as const
          ).map(({ key, label, desc }) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{label}</Label>
                <span className="text-sm font-mono text-foreground">
                  {settings.weights[key].toFixed(2)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{desc}</p>
              <Slider
                min={0}
                max={1}
                step={0.05}
                value={[settings.weights[key]]}
                onValueChange={([v]) => updateWeight(key, v)}
                className="w-full"
              />
            </div>
          ))}

          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              updateSettings({ weights: DEFAULT_SETTINGS.weights })
            }
          >
            Reset to defaults (0.5 / 0.3 / 0.2)
          </Button>
        </CardContent>
      </Card>

      {/* ── Notifications ───────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4 text-primary" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Browser notifications</p>
              <p className="text-xs text-muted-foreground">
                Get reminded before tasks are due
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={requestNotifications}>
              Enable
            </Button>
          </div>

          <div className="space-y-1.5">
            <Label>Lead time</Label>
            <Select
              value={String(settings.reminderLeadTimeMin)}
              onValueChange={(v) =>
                updateSettings({ reminderLeadTimeMin: Number(v) })
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 minutes before</SelectItem>
                <SelectItem value="60">1 hour before</SelectItem>
                <SelectItem value="1440">1 day before</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* ── Data Management ─────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Download className="h-4 w-4 text-primary" />
            Data Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            All data is stored locally in your browser. Export a backup or
            import a previous export to restore your data.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Export JSON
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
            >
              <Upload className="h-4 w-4" />
              Import JSON
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleImport}
            />

            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadDemo}
              className="gap-2"
            >
              Load Demo Data
            </Button>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-destructive">
                Reset all data
              </p>
              <p className="text-xs text-muted-foreground">
                Permanently deletes all tasks, subjects, and settings
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleClear}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Clear all data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
