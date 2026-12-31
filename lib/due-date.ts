// The whole date vocabulary of the picker. A due date travels as a `YYYY-MM-DD`
// string, so no timezone can move it a day, and two of them compare as text.

export const WEEKDAY_LABELS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const pad = (value: number) => String(value).padStart(2, "0");

// 0-based month in, 1-based and zero-padded out.
export function toDueDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

// One definition of "today" for the browser and the server, which runs in UTC.
export function ukToday(now: Date): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

// The trigger face once a date is chosen.
export function formatDueDate(dueDate: string): string {
  const [year, month, day] = dueDate.split("-");
  return `${day} / ${month} / ${year}`;
}

export function formatMonthTitle(year: number, monthIndex: number): string {
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

// Empty cells before the 1st in a Monday-first week.
export function leadingBlanks(year: number, monthIndex: number): number {
  return (new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + 6) % 7;
}
