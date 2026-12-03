import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Priority, Task } from '../types/task';
import {
  formatReadableDate,
  getRelativeDueLabel,
  isTaskDueSoon,
  isTaskOverdue,
} from '../utils/dateUtils';

interface TaskCardProps {
  task: Task;
  onToggleDone: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_STYLES: Record<Priority, string> = {
  Low: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
  Medium:
    'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
  High: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-400/25',
};

export function TaskCard({ task, onToggleDone, onEdit, onDelete }: TaskCardProps) {
  const isDone = task.status === 'Done';
  const overdue = isTaskOverdue(task);
  const dueSoon = isTaskDueSoon(task);
  const readableDate = formatReadableDate(task.dueDate);
  const relativeLabel = getRelativeDueLabel(task.dueDate, task.status);

  const cardSurfaceClass = overdue
    ? 'border-red-300 bg-red-50/70 shadow-xs hover:shadow-md hover:border-red-400 dark:border-red-500/45 dark:bg-red-950/25 dark:hover:border-red-400/60'
    : isDone
      ? 'border-slate-200/70 bg-white/75 opacity-85 hover:opacity-100 hover:shadow-sm dark:border-slate-700/60 dark:bg-slate-800/65'
      : 'border-slate-200/80 bg-white shadow-xs hover:border-slate-300 hover:shadow-md dark:border-slate-700/80 dark:bg-slate-800 dark:hover:border-slate-600';

  return (
    <article
      className={`group flex h-full flex-col justify-between rounded-2xl border p-5 transition-all duration-150 hover:-translate-y-0.5 ${cardSurfaceClass}`}
    >
      <div>
        {/* Top row: Completion checkbox + Title + Actions */}
        <div className="flex items-start gap-3">
          <button
            type="button"
            role="checkbox"
            aria-checked={isDone}
            aria-label={
              isDone ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as done`
            }
            onClick={() => onToggleDone(task.id)}
            className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-800 ${
              isDone
                ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                : overdue
                  ? 'border-red-400 bg-white hover:border-red-600 dark:border-red-400/70 dark:bg-slate-900/60 dark:hover:border-red-300'
                  : 'border-slate-300 bg-white hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-900/60 dark:hover:border-indigo-400'
            }`}
          >
            <Check
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                isDone ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              }`}
              strokeWidth={3}
              aria-hidden="true"
            />
          </button>

          <div className="min-w-0 flex-1">
            <h3
              className={`text-base font-semibold leading-snug transition-colors duration-150 ${
                isDone
                  ? 'text-slate-400 line-through dark:text-slate-500'
                  : 'text-slate-900 dark:text-slate-50'
              }`}
            >
              {task.title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit "${task.title}"`}
              title="Edit task"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-indigo-300"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete "${task.title}"`}
              title="Delete task"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-slate-400 dark:hover:bg-red-500/15 dark:hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Metadata badges: Subject, Priority, and urgency states */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 pl-8">
          <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/15 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/25">
            {task.subject}
          </span>

          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}
          >
            {task.priority} priority
          </span>

          {overdue && (
            <span className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 text-xs font-semibold text-white dark:bg-red-500">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              Overdue
            </span>
          )}

          {dueSoon && !overdue && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100/90 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-amber-400/30">
              <Clock className="h-3 w-3" aria-hidden="true" />
              Due soon
            </span>
          )}
        </div>

        {/* Notes preview */}
        {task.notes && (
          <p
            className={`mt-3 line-clamp-2 pl-8 text-sm leading-relaxed ${
              isDone
                ? 'text-slate-400 dark:text-slate-500'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {task.notes}
          </p>
        )}
      </div>

      {/* Footer: Readable date + relative due label */}
      <div
        className={`mt-4 flex items-center justify-between gap-2 border-t pt-3 pl-8 text-xs ${
          overdue
            ? 'border-red-200/80 dark:border-red-500/25'
            : 'border-slate-100 dark:border-slate-700/70'
        }`}
      >
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <time dateTime={task.dueDate} className="tabular-nums font-medium">
            {readableDate}
          </time>
        </div>

        <span
          className={`tabular-nums font-semibold ${
            overdue
              ? 'text-red-600 dark:text-red-400'
              : dueSoon
                ? 'text-amber-700 dark:text-amber-300'
                : isDone
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {isDone ? 'Completed' : relativeLabel}
        </span>
      </div>
    </article>
  );
}
