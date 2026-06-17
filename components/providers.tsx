"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { CommandPalette } from "./command-palette";
import { SeedLoader } from "./seed-loader";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <SeedLoader />
      <CommandPalette />
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast:
              "bg-card text-card-foreground border border-border shadow-lg rounded-lg font-sans text-sm",
            error: "border-rose-200 dark:border-rose-800",
            success: "border-emerald-200 dark:border-emerald-800",
          },
        }}
      />
    </ThemeProvider>
  );
}
