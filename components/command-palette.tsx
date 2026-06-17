"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  KanbanSquare,
  Calendar,
  Wand2,
  BarChart3,
  BookOpen,
  Settings,
  Plus,
  ArrowRight,
} from "lucide-react";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "cmdk";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const PAGES = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Tasks", href: "/tasks", icon: KanbanSquare },
  { label: "Calendar", href: "/calendar", icon: Calendar },
  { label: "Planner", href: "/planner", icon: Wand2 },
  { label: "Progress", href: "/progress", icon: BarChart3 },
  { label: "Subjects", href: "/subjects", icon: BookOpen },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { tasks } = useStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  const recentTasks = tasks
    .filter((t) => t.status !== "completed")
    .slice(0, 5);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <div className="flex flex-col overflow-hidden rounded-xl bg-card border border-border shadow-2xl">
        <div className="flex items-center border-b border-border px-3">
          <Command className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          <CommandInput
            placeholder="Search pages, tasks…"
            className="flex h-11 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <CommandList className="max-h-[400px] overflow-y-auto p-1">
          <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
            No results found.
          </CommandEmpty>

          <CommandGroup
            heading={
              <span className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                Navigation
              </span>
            }
          >
            {PAGES.map(({ label, href, icon: Icon }) => (
              <CommandItem
                key={href}
                onSelect={() => go(href)}
                className="flex items-center gap-2 rounded-md px-2 py-2 text-sm cursor-pointer hover:bg-secondary aria-selected:bg-secondary"
              >
                <Icon className="h-4 w-4 text-muted-foreground" />
                {label}
                <ArrowRight className="ml-auto h-3 w-3 text-muted-foreground opacity-50" />
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator className="my-1 h-px bg-border" />

          <CommandGroup
            heading={
              <span className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                Create
              </span>
            }
          >
            <CommandItem
              onSelect={() => go("/tasks?new=1")}
              className="flex items-center gap-2 rounded-md px-2 py-2 text-sm cursor-pointer hover:bg-secondary aria-selected:bg-secondary"
            >
              <Plus className="h-4 w-4 text-primary" />
              <span>New Task</span>
            </CommandItem>
            <CommandItem
              onSelect={() => go("/subjects?new=1")}
              className="flex items-center gap-2 rounded-md px-2 py-2 text-sm cursor-pointer hover:bg-secondary aria-selected:bg-secondary"
            >
              <Plus className="h-4 w-4 text-primary" />
              <span>New Subject</span>
            </CommandItem>
          </CommandGroup>

          {recentTasks.length > 0 && (
            <>
              <CommandSeparator className="my-1 h-px bg-border" />
              <CommandGroup
                heading={
                  <span className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    Active Tasks
                  </span>
                }
              >
                {recentTasks.map((task) => (
                  <CommandItem
                    key={task.id}
                    onSelect={() => go(`/tasks?task=${task.id}`)}
                    className="flex items-center gap-2 rounded-md px-2 py-2 text-sm cursor-pointer hover:bg-secondary aria-selected:bg-secondary"
                  >
                    <KanbanSquare className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{task.title}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </div>
    </CommandDialog>
  );
}
