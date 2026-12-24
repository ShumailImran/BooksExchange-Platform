import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

/**
 * Format a number of points for display (e.g. 50 -> "50 pts")
 */
export function formatPoints(points: number | undefined | null): string {
  if (points === undefined || points === null || isNaN(points)) return "0 pts";
  return `${points.toLocaleString()} pts`;
}

/**
 * Safely parse a date string or Date object
 */
function toDate(date: string | Date | undefined | null): Date | null {
  if (!date) return null;
  const parsed = typeof date === "string" ? parseISO(date) : date;
  return isValid(parsed) ? parsed : null;
}

/**
 * Format a date into a human-readable string (default: "MMM d, yyyy")
 */
export function formatDate(
  date: string | Date | undefined | null,
  pattern = "MMM d, yyyy"
): string {
  const d = toDate(date);
  if (!d) return "—";
  try {
    return format(d, pattern);
  } catch {
    return "—";
  }
}

/**
 * Format relative time (e.g. "about 2 hours ago", "yesterday")
 */
export function formatRelativeTime(
  date: string | Date | undefined | null
): string {
  const d = toDate(date);
  if (!d) return "—";
  try {
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return "—";
  }
}

/**
 * Format bytes into readable file size (e.g. "1.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0 || isNaN(bytes)) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Truncate a string with an ellipsis if it exceeds maxLength
 */
export function truncate(str: string | undefined | null, maxLength: number): string {
  if (!str) return "";
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength).trim()}…`;
}

/**
 * Capitalize first letter of each word
 */
export function capitalize(str: string | undefined | null): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
