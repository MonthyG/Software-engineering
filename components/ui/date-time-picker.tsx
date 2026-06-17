"use client";

import { useRef, useEffect, useState } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  isValid,
  parseISO,
} from "date-fns";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ─── Scrollable time column ───────────────────────────────────────────────────

function TimeColumn({
  values,
  selected,
  onSelect,
}: {
  values: string[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Scroll the selected item into view whenever it changes
  useEffect(() => {
    const idx = values.indexOf(selected);
    if (ref.current && idx !== -1) {
      ref.current.scrollTop = idx * 36 - 36;
    }
  }, [selected, values]);

  return (
    <div
      ref={ref}
      className="h-[180px] w-14 overflow-y-auto [&::-webkit-scrollbar]:hidden snap-y snap-mandatory"
    >
      {values.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onSelect(v)}
          className={cn(
            "w-full h-9 flex items-center justify-center text-sm rounded snap-start transition-colors",
            v === selected
              ? "bg-primary text-primary-foreground font-semibold"
              : "hover:bg-secondary text-foreground"
          )}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export interface DateTimePickerProps {
  /** "yyyy-MM-dd'T'HH:mm" string or empty string */
  value: string;
  onChange: (value: string) => void;
  /** Minimum selectable datetime ("yyyy-MM-dd'T'HH:mm") */
  min?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

const HOURS = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0")
); // "01" … "12"

const MINUTES = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
); // "00" … "59"

export function DateTimePicker({
  value,
  onChange,
  min,
  placeholder = "Pick date & time",
  className,
  disabled,
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);

  // Derive a valid Date from the value prop
  const parsedExternal = value ? new Date(value) : null;
  const hasValue = parsedExternal && isValid(parsedExternal);

  // Internal draft state — only committed to parent on OK
  const initDate = hasValue ? parsedExternal! : new Date();
  const [viewMonth, setViewMonth] = useState(initDate);
  const [draftDate, setDraftDate] = useState<Date | null>(hasValue ? parsedExternal! : null);
  const [hour, setHour] = useState(hasValue ? format(parsedExternal!, "hh") : "08");
  const [minute, setMinute] = useState(hasValue ? format(parsedExternal!, "mm") : "00");
  const [ampm, setAmpm] = useState(hasValue ? format(parsedExternal!, "a") : "AM");

  // Re-sync draft when the external value changes (e.g. preset buttons)
  useEffect(() => {
    if (hasValue && parsedExternal) {
      setDraftDate(parsedExternal);
      setViewMonth(parsedExternal);
      setHour(format(parsedExternal, "hh"));
      setMinute(format(parsedExternal, "mm"));
      setAmpm(format(parsedExternal, "a"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Calendar grid
  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const minDate = min ? new Date(min) : null;

  function handleDayClick(day: Date) {
    setDraftDate(day);
  }

  function handleToday() {
    const today = new Date();
    setDraftDate(today);
    setViewMonth(today);
    setHour(format(today, "hh"));
    setMinute(format(today, "mm"));
    setAmpm(format(today, "a"));
  }

  function handleClear() {
    setDraftDate(null);
    onChange("");
    setOpen(false);
  }

  function handleOK() {
    if (!draftDate) return;

    let h = parseInt(hour, 10);
    if (ampm === "PM" && h !== 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;

    const result = new Date(draftDate);
    result.setHours(h, parseInt(minute, 10), 0, 0);
    onChange(format(result, "yyyy-MM-dd'T'HH:mm"));
    setOpen(false);
  }

  const displayLabel = hasValue
    ? format(parsedExternal!, "MMM d, yyyy 'at' h:mm a")
    : placeholder;

  return (
    <Popover open={open} onOpenChange={disabled ? undefined : setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors text-left",
            "hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            !hasValue && "text-muted-foreground",
            disabled && "opacity-50 cursor-not-allowed",
            className
          )}
        >
          <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="flex-1 truncate">{displayLabel}</span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        className="w-auto p-0 overflow-hidden shadow-xl"
        align="start"
        sideOffset={4}
      >
        <div className="flex">
          {/* ── Calendar ──────────────────────────────────────────── */}
          <div className="p-3 border-r border-border">
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-3 gap-2">
              <button
                type="button"
                onClick={() => setViewMonth((m) => subMonths(m, 1))}
                className="p-1 rounded hover:bg-secondary transition-colors"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold">
                {format(viewMonth, "MMMM yyyy")}
              </span>
              <button
                type="button"
                onClick={() => setViewMonth((m) => addMonths(m, 1))}
                className="p-1 rounded hover:bg-secondary transition-colors"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Day-of-week headers */}
            <div className="grid grid-cols-7 mb-1">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div
                  key={d}
                  className="h-8 w-9 flex items-center justify-center text-xs text-muted-foreground font-medium"
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Day buttons */}
            <div className="grid grid-cols-7 gap-0.5">
              {days.map((day) => {
                const isSelected = draftDate && isSameDay(day, draftDate);
                const isCurrentDay = isToday(day);
                const inMonth = isSameMonth(day, viewMonth);
                const isDisabled = minDate
                  ? day < new Date(minDate.toDateString()) // date-only compare
                  : false;

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => !isDisabled && handleDayClick(day)}
                    disabled={isDisabled}
                    className={cn(
                      "h-9 w-9 flex items-center justify-center text-sm rounded transition-colors",
                      !inMonth && "text-muted-foreground/30",
                      inMonth && !isSelected && !isDisabled && "hover:bg-secondary",
                      isCurrentDay && !isSelected && "border border-primary text-primary font-medium",
                      isSelected && "bg-primary text-primary-foreground font-semibold",
                      isDisabled && "opacity-30 cursor-not-allowed pointer-events-none"
                    )}
                  >
                    {format(day, "d")}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Time picker ───────────────────────────────────────── */}
          <div className="p-3 flex flex-col">
            <p className="text-xs font-medium text-muted-foreground mb-2 text-center">
              Time
            </p>
            <div className="flex gap-1 flex-1">
              <TimeColumn values={HOURS} selected={hour} onSelect={setHour} />
              <TimeColumn values={MINUTES} selected={minute} onSelect={setMinute} />
              <TimeColumn values={["AM", "PM"]} selected={ampm} onSelect={setAmpm} />
            </div>
          </div>
        </div>

        {/* ── Footer with OK ───────────────────────────────────── */}
        <div className="flex items-center justify-between px-3 py-2 border-t border-border bg-secondary/30">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClear}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="text-xs text-primary hover:text-primary/80 transition-colors font-medium"
            >
              Today
            </button>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={handleOK}
            disabled={!draftDate}
            className="h-7 px-5 text-xs font-semibold"
          >
            OK
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
