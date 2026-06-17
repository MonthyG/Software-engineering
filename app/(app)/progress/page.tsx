"use client";

import { useMemo } from "react";
import { format, subDays, eachDayOfInterval, parseISO, isSameDay, startOfWeek, endOfWeek } from "date-fns";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { BarChart3, CheckCircle, Flame, Clock, TrendingUp, Activity } from "lucide-react";
import { useStore } from "@/lib/store";
import { minutesToHours } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { STATUS_COLOR_MAP, STATUS_LABELS } from "@/types";
import { cn } from "@/lib/utils";

const CHART_COLORS = [
  "#5B6CFF",
  "#FF8A5B",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
];

// ─── Weekly Heatmap ───────────────────────────────────────────────────────────

function WeeklyHeatmap({ studyMinutesByDay }: { studyMinutesByDay: Record<string, number> }) {
  const today = new Date();
  const days = eachDayOfInterval({
    start: subDays(today, 27),
    end: today,
  });

  const maxMinutes = Math.max(...Object.values(studyMinutesByDay), 1);

  // Group into weeks (rows)
  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div>
      <div className="flex gap-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const mins = studyMinutesByDay[key] ?? 0;
              const intensity = mins / maxMinutes;

              return (
                <div
                  key={key}
                  className="w-8 h-8 rounded"
                  style={{
                    backgroundColor:
                      mins === 0
                        ? "hsl(var(--secondary))"
                        : `rgba(91, 108, 255, ${0.2 + intensity * 0.8})`,
                  }}
                  title={`${format(day, "MMM d")}: ${minutesToHours(mins)}`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
        <span>Less</span>
        {[0.1, 0.3, 0.6, 1.0].map((v) => (
          <div
            key={v}
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: `rgba(91, 108, 255, ${v})` }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ProgressPage() {
  const { tasks, subjects, logs } = useStore();

  // ── Computed stats ──────────────────────────────────────────────────────────

  const stats = useMemo(() => {
    const completed = tasks.filter((t) => t.status === "completed");
    const totalTasks = tasks.length;
    const completionRate = totalTasks
      ? Math.round((completed.length / totalTasks) * 100)
      : 0;

    // Total hours studied (sum of completed task durations)
    const totalMinutes = completed.reduce((acc, t) => acc + t.durationMin, 0);

    // Weekly stats
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    const weeklyCompleted = completed.filter(
      (t) =>
        t.completedAt &&
        parseISO(t.completedAt) >= weekStart &&
        parseISO(t.completedAt) <= weekEnd
    );
    const weeklyMinutes = weeklyCompleted.reduce((acc, t) => acc + t.durationMin, 0);

    // Streak
    const studyDaySet = new Set(
      completed
        .filter((t) => t.completedAt)
        .map((t) => format(parseISO(t.completedAt!), "yyyy-MM-dd"))
    );
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = format(subDays(new Date(), i), "yyyy-MM-dd");
      if (studyDaySet.has(d)) streak++;
      else break;
    }

    // Average session length
    const avgSession =
      completed.length > 0
        ? Math.round(totalMinutes / completed.length)
        : 0;

    return { completed, totalTasks, completionRate, totalMinutes, weeklyMinutes, streak, avgSession, weeklyCompleted };
  }, [tasks]);

  // ── Donut chart data ────────────────────────────────────────────────────────

  const donutData = useMemo(() => {
    const statusCounts: Partial<Record<string, number>> = {};
    tasks.forEach((t) => {
      statusCounts[t.status] = (statusCounts[t.status] ?? 0) + 1;
    });
    return Object.entries(statusCounts).map(([status, count]) => ({
      name: STATUS_LABELS[status as keyof typeof STATUS_LABELS] ?? status,
      value: count,
    }));
  }, [tasks]);

  // ── Subject bar chart ───────────────────────────────────────────────────────

  const subjectData = useMemo(() => {
    return subjects.map((sub) => {
      const subjectTasks = tasks.filter((t) => t.subjectId === sub.id);
      const completedTasks = subjectTasks.filter((t) => t.status === "completed");
      const totalMin = subjectTasks.reduce((acc, t) => acc + t.durationMin, 0);
      const completedMin = completedTasks.reduce((acc, t) => acc + t.durationMin, 0);
      return {
        name: sub.name.length > 12 ? sub.name.slice(0, 12) + "…" : sub.name,
        total: Math.round(totalMin / 60),
        studied: Math.round(completedMin / 60),
        color: sub.color,
      };
    });
  }, [tasks, subjects]);

  // ── Study minutes by day (last 28 days) ────────────────────────────────────

  const studyMinutesByDay = useMemo(() => {
    const map: Record<string, number> = {};
    tasks
      .filter((t) => t.status === "completed" && t.completedAt)
      .forEach((t) => {
        const day = format(parseISO(t.completedAt!), "yyyy-MM-dd");
        map[day] = (map[day] ?? 0) + t.durationMin;
      });
    return map;
  }, [tasks]);

  // ── Activity log ───────────────────────────────────────────────────────────

  const recentLogs = logs.slice(0, 20);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-primary" />
        <h1 className="font-serif text-3xl text-foreground">Progress</h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Hours Studied",
            value: minutesToHours(stats.totalMinutes),
            sub: "all time",
            icon: Clock,
            color: "bg-primary/10 text-primary",
          },
          {
            label: "Current Streak",
            value: `${stats.streak}d`,
            sub: stats.streak > 0 ? "Keep it up!" : "Start today",
            icon: Flame,
            color: "bg-amber-500/10 text-amber-600",
          },
          {
            label: "Completion Rate",
            value: `${stats.completionRate}%`,
            sub: `${stats.completed.length}/${stats.totalTasks} tasks`,
            icon: CheckCircle,
            color: "bg-emerald-500/10 text-emerald-600",
          },
          {
            label: "Avg Session",
            value: minutesToHours(stats.avgSession),
            sub: "per completed task",
            icon: TrendingUp,
            color: "bg-purple-500/10 text-purple-600",
          },
        ].map(({ label, value, sub, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="pt-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                    {label}
                  </p>
                  <p className="text-2xl font-bold mt-1">{value}</p>
                  {sub && (
                    <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
                  )}
                </div>
                <div className={`p-2 rounded-lg ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Heatmap */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Study Activity — Last 28 Days
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <WeeklyHeatmap studyMinutesByDay={studyMinutesByDay} />
            <p className="text-xs text-muted-foreground mt-3">
              This week: {minutesToHours(stats.weeklyMinutes)} studied across{" "}
              {stats.weeklyCompleted.length} tasks
            </p>
          </CardContent>
        </Card>

        {/* Completion Donut */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Tasks by Status
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No tasks yet
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {donutData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--card))",
                      color: "hsl(var(--card-foreground))",
                      fontSize: "12px",
                    }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span style={{ fontSize: "12px", color: "hsl(var(--foreground))" }}>
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Subject hours */}
      {subjects.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Hours per Subject
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={Math.max(160, subjects.length * 50)}>
              <BarChart
                layout="vertical"
                data={subjectData}
                margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
              >
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(v) => `${v}h`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tick={{ fontSize: 11, fill: "hsl(var(--foreground))" }}
                />
                <Tooltip
                  formatter={(v, name) => [`${v}h`, name]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--card))",
                    color: "hsl(var(--card-foreground))",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="total" name="Total" fill="hsl(var(--secondary))" radius={4} />
                <Bar dataKey="studied" name="Studied" fill="#5B6CFF" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Activity Log */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Activity className="h-4 w-4 text-primary" />
            Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {recentLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No activity yet
            </p>
          ) : (
            <ScrollArea className="max-h-[320px]">
              <div className="space-y-0.5">
                {recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 py-2 px-2 rounded hover:bg-secondary/50 transition-colors"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">{log.taskTitle}</span>
                        {log.from && log.to ? (
                          <span className="text-muted-foreground">
                            {" "}
                            moved from{" "}
                            <span className={cn(STATUS_COLOR_MAP[log.from].text, "text-xs font-medium")}>
                              {STATUS_LABELS[log.from]}
                            </span>{" "}
                            to{" "}
                            <span className={cn(STATUS_COLOR_MAP[log.to].text, "text-xs font-medium")}>
                              {STATUS_LABELS[log.to]}
                            </span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground"> {log.action}</span>
                        )}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0 font-mono">
                      {format(parseISO(log.timestamp), "MMM d, h:mm a")}
                    </span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
