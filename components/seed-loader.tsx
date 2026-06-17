"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { SEED_TASKS, SEED_SUBJECTS } from "@/lib/seed";

/** Loads demo data on first visit. Runs once, client-side only. */
export function SeedLoader() {
  const { seedLoaded, setSeedLoaded, tasks, subjects } = useStore();

  useEffect(() => {
    if (seedLoaded) return;

    // Only load seed if store is empty
    if (tasks.length === 0 && subjects.length === 0) {
      useStore.setState({
        subjects: SEED_SUBJECTS,
        tasks: SEED_TASKS,
      });
    }

    setSeedLoaded();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
