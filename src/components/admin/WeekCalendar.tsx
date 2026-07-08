"use client";

import { motion } from "framer-motion";

interface DayOption {
  iso: string; // YYYY-MM-DD (local)
  dayLabel: string; // "Pzt", "Sal", ...
  dayNumber: string; // "08"
  monthLabel: string; // "Tem"
  isToday: boolean;
}

interface WeekCalendarProps {
  selectedDate: string;
  onSelect: (iso: string) => void;
}

/** Formats a Date as YYYY-MM-DD using local time (avoids the UTC-shift bug of toISOString). */
function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Today + the upcoming 6 days (7 total), in the visitor's local timezone. */
function buildWeek(): DayOption[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    return {
      iso: toLocalISODate(date),
      dayLabel: date.toLocaleDateString("tr-TR", { weekday: "short" }),
      dayNumber: String(date.getDate()).padStart(2, "0"),
      monthLabel: date.toLocaleDateString("tr-TR", { month: "short" }),
      isToday: i === 0,
    };
  });
}

export default function WeekCalendar({ selectedDate, onSelect }: WeekCalendarProps) {
  const week = buildWeek();

  return (
    <div className="-mx-4 px-4">
      <div
        className="flex gap-2.5 overflow-x-auto pb-1 snap-x snap-mandatory scrollbar-none"
        style={{ scrollbarWidth: "none" }}
      >
        {week.map((day) => {
          const isActive = day.iso === selectedDate;

          return (
            <button
              key={day.iso}
              onClick={() => onSelect(day.iso)}
              className="relative flex-shrink-0 snap-start"
            >
              <div
                className={`relative flex flex-col items-center justify-center w-[3.9rem] h-[4.9rem] rounded-2xl border transition-colors duration-300 overflow-hidden ${
                  isActive
                    ? "border-transparent"
                    : "border-white/[0.06] bg-white/[0.03] backdrop-blur-md hover:border-white/[0.12] hover:bg-white/[0.05]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="week-day-active"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    className="absolute inset-0 bg-gradient-to-b from-[#e2c174] to-[#c9a84c] shadow-[0_6px_18px_-4px_rgba(201,168,76,0.5)]"
                  />
                )}

                <span
                  className={`relative z-10 text-[10px] font-semibold uppercase tracking-wider ${
                    isActive ? "text-black/60" : "text-[#707070]"
                  }`}
                >
                  {day.dayLabel}
                </span>
                <span
                  className={`relative z-10 text-xl font-bold leading-tight tabular-nums ${
                    isActive ? "text-black" : "text-white"
                  }`}
                >
                  {day.dayNumber}
                </span>
                <span
                  className={`relative z-10 text-[9px] tracking-wide ${
                    isActive ? "text-black/50" : "text-[#4a4a4a]"
                  }`}
                >
                  {day.monthLabel}
                </span>

                {day.isToday && !isActive && (
                  <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-[#c9a84c]" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
