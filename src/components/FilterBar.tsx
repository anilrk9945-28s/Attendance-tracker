import { ArrowUpDown, RotateCcw, Search, X } from 'lucide-react';
import { PriorityFilter, SortBy, StatusFilter } from '../types/task';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  subjectFilter: string;
  onSubjectChange: (subject: string) => void;
  subjects: string[];
  priorityFilter: PriorityFilter;
  onPriorityChange: (priority: PriorityFilter) => void;
  sortBy: SortBy;
  onSortChange: (sort: SortBy) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const STATUS_OPTIONS: StatusFilter[] = ['All', 'Pending', 'Done', 'Overdue'];
const PRIORITY_OPTIONS: PriorityFilter[] = ['All', 'High', 'Medium', 'Low'];

export function FilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  subjectFilter,
  onSubjectChange,
  subjects,
  priorityFilter,
  onPriorityChange,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onClearFilters,
}: FilterBarProps) {
  return (
    <section
      aria-label="Filter and search tasks"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-700/80 dark:bg-slate-800"
    >
      <div className="flex flex-col gap-3">
        {/* Top row: Search + Status segmented tabs */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search input */}
          <div className="relative flex-1">
            <label htmlFor="task-search" className="sr-only">
              Search tasks by title
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <input
              id="task-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks by title..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Status filter segmented control */}
          <div
            role="group"
            aria-label="Filter by status"
            className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900/70 sm:inline-flex sm:w-auto"
          >
            {STATUS_OPTIONS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onStatusChange(status)}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? status === 'Overdue'
                        ? 'bg-red-600 text-white shadow-xs dark:bg-red-500'
                        : 'bg-white text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom row: Subject dropdown, Priority dropdown, Sort toggle, Clear filters */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            {/* Subject select */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-subject"
                className="text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                Subject
              </label>
              <select
                id="filter-subject"
                value={subjectFilter}
                onChange={(e) => onSubjectChange(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-indigo-400 sm:min-w-[150px] sm:flex-initial"
              >
                <option value="All">All subjects</option>
                {subjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority select */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-priority"
                className="text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                Priority
              </label>
              <select
                id="filter-priority"
                value={priorityFilter}
                onChange={(e) => onPriorityChange(e.target.value as PriorityFilter)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-indigo-400 sm:min-w-[125px] sm:flex-initial"
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority === 'All' ? 'All priorities' : priority}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            {/* Sort toggle */}
            <button
              type="button"
              onClick={() => onSortChange(sortBy === 'dueDate' ? 'priority' : 'dueDate')}
              aria-label={`Sort by ${sortBy === 'dueDate' ? 'priority' : 'due date'}`}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>Sort: {sortBy === 'dueDate' ? 'Due date' : 'Priority'}</span>
            </button>

            {/* Clear filters button */}
            <button
              type="button"
              onClick={onClearFilters}
              disabled={!hasActiveFilters}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                hasActiveFilters
                  ? 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25'
                  : 'cursor-not-allowed border border-transparent text-slate-400 dark:text-slate-500'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear filters</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
