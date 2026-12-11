import type { DateTimeMode } from "./contracts";

const pad = (value: number): string => String(value).padStart(2, "0");

/** Formats a Date for native date/time controls without converting it to UTC. */
export function formatLocalDateTime(
  value: Date,
  mode: DateTimeMode = "datetime",
): string {
  const date = `${String(value.getFullYear()).padStart(4, "0")}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  const time = `${pad(value.getHours())}:${pad(value.getMinutes())}`;

  if (mode === "date") return date;
  if (mode === "time") return time;
  return `${date}T${time}`;
}

export function setLocalDayBoundary(
  value: string | undefined,
  boundary: "start" | "end",
): string {
  const datePart =
    value?.split("T")[0] || formatLocalDateTime(new Date(), "date");
  return `${datePart}T${boundary === "start" ? "00:00" : "23:59"}`;
}

export type CalendarView = "days" | "months" | "years";

/** Creates a calendar month, including years before 100. */
export function calendarMonth(year: number, month: number): Date {
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month, 1);
  if (date.getFullYear() < 1) date.setFullYear(1, 0, 1);
  if (date.getFullYear() > 9999) date.setFullYear(9999, 11, 1);
  return date;
}

export const calendarMonthOptions = (year: number) =>
  Array.from({ length: 12 }, (_, month) => ({
    value: month,
    label: calendarMonth(year, month).toLocaleDateString(undefined, {
      month: "short",
    }),
  }));

export const calendarYearOptions = (year: number) => {
  const first = Math.max(1, Math.floor((year - 1) / 24) * 24 + 1);
  return Array.from(
    { length: Math.min(24, 10000 - first) },
    (_, index) => first + index,
  );
};

export function moveCalendarMonth(
  month: Date,
  view: CalendarView,
  amount: number,
): Date {
  const year = month.getFullYear();
  const index = month.getMonth();
  if (view === "days") return calendarMonth(year, index + amount);
  const nextYear = Math.max(
    1,
    Math.min(9999, year + amount * (view === "years" ? 24 : 1)),
  );
  return calendarMonth(nextYear, index);
}
