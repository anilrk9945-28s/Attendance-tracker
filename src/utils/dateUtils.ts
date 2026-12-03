import { Task } from '../types/task';

const MS_PER_DAY = 86_400_000;

/**
 * Formats a local Date instance as YYYY-MM-DD without UTC timezone drift.
 */
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a YYYY-MM-DD string offset by `daysOffset` from today's local calendar date.
 */
export function getRelativeDateString(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return toDateInputValue(date);
}

/**
 * Parses a YYYY-MM-DD string into numeric calendar parts, or null if malformed.
 */
function parseYmd(dateStr: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

/**
 * Computes whole-day difference (dueDate - today) comparing calendar dates only,
 * ignoring hours/minutes/seconds and DST transitions by using Date.UTC on local calendar parts.
 */
export function getDaysUntilDue(dueDate: string): number {
  const parsed = parseYmd(dueDate);
  if (!parsed) return 0;

  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const dueUtc = Date.UTC(parsed.year, parsed.month - 1, parsed.day);

  return Math.round((dueUtc - todayUtc) / MS_PER_DAY);
}

/**
 * Overdue is strictly Pending tasks whose calendar dueDate is before today.
 */
export function isTaskOverdue(task: Pick<Task, 'status' | 'dueDate'>): boolean {
  if (task.status !== 'Pending') return false;
  return getDaysUntilDue(task.dueDate) < 0;
}

/**
 * Due soon = Pending tasks due today or within the next 3 days (not overdue).
 */
export function isTaskDueSoon(task: Pick<Task, 'status' | 'dueDate'>): boolean {
  if (task.status !== 'Pending') return false;
  const diff = getDaysUntilDue(task.dueDate);
  return diff >= 0 && diff <= 3;
}

/**
 * Returns a human-readable date like "Dec 5, 2026".
 */
export function formatReadableDate(dueDate: string): string {
  const parsed = parseYmd(dueDate);
  if (!parsed) return dueDate;
  const localDate = new Date(parsed.year, parsed.month - 1, parsed.day);
  return localDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Returns a relative urgency label such as "Due today", "Due in 3 days", or "2 days overdue".
 */
export function getRelativeDueLabel(dueDate: string, status: Task['status']): string {
  const diff = getDaysUntilDue(dueDate);

  if (status === 'Done') {
    if (diff === 0) return 'Due today';
    if (diff === 1) return 'Due tomorrow';
    if (diff === -1) return 'Was due yesterday';
    if (diff > 1) return `Due in ${diff} days`;
    return `${Math.abs(diff)} days ago`;
  }

  if (diff < 0) {
    const days = Math.abs(diff);
    return days === 1 ? '1 day overdue' : `${days} days overdue`;
  }
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `Due in ${diff} days`;
}
