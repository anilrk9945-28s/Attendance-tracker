import { AlertCircle, CheckCircle2, Clock, Layers } from 'lucide-react';
import { StatusFilter } from '../types/task';

interface SummaryBarProps {
  total: number;
  pending: number;
  done: number;
  overdue: number;
  activeStatus: StatusFilter;
  onSelectStatus: (status: StatusFilter) => void;
}

export function SummaryBar({
  total,
  pending,
  done,
  overdue,
  activeStatus,
  onSelectStatus,
}: SummaryBarProps) {
  const completionPercent = total > 0 ? Math.round((done / total) * 100) : 0;

  const stats: Array<{
    label: string;
    filterValue: StatusFilter;
    value: number;
    icon: typeof Layers;
    iconBoxClass: string;
    valueClass: string;
    activeRingClass: string;
  }> = [
    {
      label: 'Total Tasks',
      filterValue: 'All',
      value: total,
      icon: Layers,
      iconBoxClass: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
      valueClass: 'text-slate-900 dark:text-slate-50',
      activeRingClass: 'ring-2 ring-indigo-500/70 border-indigo-300 dark:border-indigo-500/60',
    },
    {
      label: 'Pending',
      filterValue: 'Pending',
      value: pending,
      icon: Clock,
      iconBoxClass: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
      valueClass: 'text-slate-900 dark:text-slate-50',
      activeRingClass: 'ring-2 ring-violet-500/70 border-violet-300 dark:border-violet-500/60',
    },
    {
      label: 'Done',
      filterValue: 'Done',
      value: done,
      icon: CheckCircle2,
      iconBoxClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
      valueClass: 'text-emerald-700 dark:text-emerald-300',
      activeRingClass: 'ring-2 ring-emerald-500/70 border-emerald-300 dark:border-emerald-500/60',
    },
    {
      label: 'Overdue',
      filterValue: 'Overdue',
      value: overdue,
      icon: AlertCircle,
      iconBoxClass: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300',
      valueClass: overdue > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-50',
      activeRingClass: 'ring-2 ring-red-500/70 border-red-300 dark:border-red-500/60',
    },
  ];

  return (
    <section aria-label="Study task summary" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isActive = activeStatus === stat.filterValue;
          const isOverdueCard = stat.filterValue === 'Overdue' && stat.value > 0;

          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onSelectStatus(stat.filterValue)}
              aria-pressed={isActive}
              className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 text-left shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                isOverdueCard
                  ? 'border-red-200/90 bg-red-50/40 dark:border-red-500/30 dark:bg-red-950/20'
                  : 'border-slate-200/80 bg-white dark:border-slate-700/80 dark:bg-slate-800'
              } ${isActive ? stat.activeRingClass : ''}`}
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
                <p
                  className={`mt-1 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl ${stat.valueClass}`}
                >
                  {stat.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${stat.iconBoxClass}`}
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Completion progress bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">
            Completion progress
          </span>
          <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
            {done} of {total} done ({completionPercent}%)
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Task completion percentage"
          aria-valuenow={completionPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/80"
        >
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300 ease-out dark:bg-indigo-400"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
}
