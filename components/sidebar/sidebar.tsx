"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  KanbanSquare,
  Calendar,
  Wand2,
  BarChart3,
  BookOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  GripVertical,
  Command,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

// ─── StudySync Logo SVG ───────────────────────────────────────────────────────

function StudySyncLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="StudySync logo"
    >
      {/* Overlapping rounded square + circle mark */}
      <rect x="2" y="6" width="18" height="18" rx="5" fill="#5B6CFF" opacity="0.9" />
      <circle cx="20" cy="10" r="7" fill="#FF8A5B" opacity="0.85" />
      <rect x="7" y="11" width="8" height="1.5" rx="0.75" fill="white" opacity="0.9" />
      <rect x="7" y="14.5" width="10" height="1.5" rx="0.75" fill="white" opacity="0.9" />
      <rect x="7" y="18" width="6" height="1.5" rx="0.75" fill="white" opacity="0.9" />
    </svg>
  );
}

// ─── Nav items ────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: KanbanSquare },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/planner", label: "Planner", icon: Wand2 },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/subjects", label: "Subjects", icon: BookOpen },
] as const;

// ─── Component ────────────────────────────────────────────────────────────────

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { profile } = useStore();

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "flex flex-col h-screen bg-card border-r border-border transition-all duration-300 shrink-0 relative",
          collapsed ? "w-[60px]" : "w-[260px]"
        )}
      >
        {/* Workspace header */}
        <div className="flex items-center gap-2.5 px-3 py-4 min-h-[56px]">
          <StudySyncLogo size={28} />
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-foreground truncate">
                StudySync
              </span>
              <span className="text-[10px] text-muted-foreground truncate">
                {profile.semester}
              </span>
            </div>
          )}
        </div>

        <Separator />

        {/* Cmd+K hint */}
        {!collapsed && (
          <div className="px-3 py-2">
            <button
              onClick={() => {
                const event = new KeyboardEvent("keydown", {
                  key: "k",
                  metaKey: true,
                  bubbles: true,
                });
                document.dispatchEvent(event);
              }}
              className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-secondary transition-colors"
            >
              <Command className="h-3 w-3" />
              <span>Quick search</span>
              <kbd className="ml-auto font-mono text-[10px] bg-border/60 rounded px-1 py-0.5">
                ⌘K
              </kbd>
            </button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            const item = (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  collapsed && "justify-center px-2"
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  className={cn(
                    "shrink-0 h-4 w-4",
                    active && "text-primary"
                  )}
                />
                {!collapsed && <span>{label}</span>}
                {!collapsed && active && (
                  <div className="ml-auto w-1 h-1 rounded-full bg-primary" />
                )}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={href}>
                  <TooltipTrigger asChild>{item}</TooltipTrigger>
                  <TooltipContent side="right">{label}</TooltipContent>
                </Tooltip>
              );
            }
            return item;
          })}
        </nav>

        <Separator />

        {/* Bottom controls */}
        <div className="p-2 space-y-1">
          {/* Theme toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size={collapsed ? "icon" : "sm"}
                className={cn(
                  "w-full text-muted-foreground",
                  !collapsed && "justify-start gap-3"
                )}
                onClick={() =>
                  setTheme(theme === "dark" ? "light" : "dark")
                }
                aria-label="Toggle dark mode"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                {!collapsed && (
                  <span className="text-sm">
                    {theme === "dark" ? "Light mode" : "Dark mode"}
                  </span>
                )}
              </Button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right">Toggle theme</TooltipContent>
            )}
          </Tooltip>

          {/* Settings */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/settings"
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors",
                  collapsed && "justify-center px-2",
                  pathname === "/settings" && "bg-primary/10 text-primary"
                )}
              >
                <Settings className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Settings</span>}
              </Link>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right">Settings</TooltipContent>
            )}
          </Tooltip>

          {/* User profile */}
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 hover:bg-secondary transition-colors cursor-default",
              collapsed && "justify-center px-2"
            )}
          >
            <Avatar className="h-7 w-7 shrink-0">
              <AvatarFallback className="text-xs bg-brand-accent text-white">
                {profile.avatarInitials}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium truncate">
                  {profile.name}
                </span>
                <span className="text-[10px] text-muted-foreground truncate">
                  {profile.school}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="absolute -right-3 top-[72px] z-10 flex h-6 w-6 items-center justify-center rounded-full bg-card border border-border shadow-sm hover:bg-secondary transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          ) : (
            <ChevronLeft className="h-3 w-3 text-muted-foreground" />
          )}
        </button>
      </aside>
    </TooltipProvider>
  );
}
