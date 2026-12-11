import { format, isValid, parseISO } from "date-fns";

const IST = "Asia/Kolkata";

export function toDate(value: string | Date): Date | null {
  const date = typeof value === "string" ? parseISO(value) : value;
  return isValid(date) ? date : null;
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = toDate(value);
  if (!date) return "—";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return format(date, "d MMM yyyy");
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: IST,
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = toDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: IST,
  }).format(date);
}

export function formatTime(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = toDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: IST,
  }).format(date);
}

export function formatInrPackage(value: string | null | undefined) {
  if (!value) return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  const amount = trimmed.replace(/^(?:₹|rs\.?|inr)\s*/i, "").trim();
  if (!amount) return "";
  return `₹${amount}`;
}
export function parsePackageForSort(value: string | null | undefined) {
  if (!value) return 0;
  const text = value.toLowerCase().replace(/₹/g, "").replace(/,/g, "").replace(/\s+/g, " ").trim();
  const match = text.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;

  let amount = Number(match[1]);
  if (!Number.isFinite(amount)) return 0;

  if (/\bcrore\b|\bcr\b/.test(text)) amount *= 10_000_000;
  else if (/\blpa\b|\blakh\b|\blakhs\b|\blac\b|\blacs\b/.test(text)) amount *= 100_000;
  else if (/\d\s*k\b|\bthousand\b/.test(text)) amount *= 1_000;

  if (
    /\bmonth\b|\bmonthly\b|\bpm\b|\bstipend\b/.test(text) &&
    !/\blpa\b|\blakh\b|\blakhs\b|\blac\b|\blacs\b|\bcrore\b|\bcr\b/.test(text)
  ) {
    amount *= 12;
  }

  return amount;
}
export function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${Math.round(value * 100)}%`;
}

export function formatRelativeDays(dateValue: string | Date, now = new Date()) {
  const date = toDate(dateValue);
  if (!date) return "—";
  const diff = Math.floor((now.getTime() - date.getTime()) / 86_400_000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 30) return `${diff} days ago`;
  const months = Math.floor(diff / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

export function todayISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function dateAtDaysAgo(days: number, hour = 10) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

export function dateAtDaysFromNow(days: number, hour = 11) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

export function isoDateAtDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return format(date, "yyyy-MM-dd");
}

export function greetingForHour(hour = new Date().getHours()) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function longDateToday() {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: IST,
  }).format(new Date());
}

export function shortWeekLabel(value: string) {
  const date = toDate(value);
  return date ? format(date, "d MMM") : value;
}

export function monthShort(value: string) {
  const date = toDate(value);
  return date ? format(date, "MMM").toUpperCase() : "—";
}

export function dayOfMonth(value: string) {
  const date = toDate(value);
  return date ? format(date, "d") : "—";
}
