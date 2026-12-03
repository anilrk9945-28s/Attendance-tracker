import { ClipboardList, Plus, RotateCcw, SearchX } from 'lucide-react';

interface EmptyStateProps {
  variant: 'no-tasks' | 'no-matches';
  onAddTask: () => void;
  onClearFilters: () => void;
}

export function EmptyState({ variant, onAddTask, onClearFilters }: EmptyStateProps) {
  if (variant === 'no-matches') {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-800/60">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-700/80 dark:text-slate-300"
          aria-hidden="true"
        >
          <SearchX className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          No tasks match your filters
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Try adjusting your search query or clearing one of the active status, subject, or
          priority filters.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Clear filters</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-800/60">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"
        aria-hidden="true"
      >
        <ClipboardList className="h-8 w-8" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
        No tasks yet. Add your first one!
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        Keep all your assignments, lab records, and exam prep in one place so deadlines never
        sneak up on you.
      </p>
      <button
        type="button"
        onClick={onAddTask}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:ring-offset-slate-900"
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        <span>Add Task</span>
      </button>
    </div>
  );
}
