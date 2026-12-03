import { Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { SummaryBar } from './components/SummaryBar';
import { TaskList } from './components/TaskList';
import { TaskModal } from './components/TaskModal';
import { Toast } from './components/Toast';
import { DEFAULT_SUBJECT_SUGGESTIONS, useTasks } from './hooks/useTasks';
import { useTheme } from './hooks/useTheme';
import {
  Priority,
  PriorityFilter,
  SortBy,
  StatusFilter,
  Task,
  TaskFormData,
  ToastMessage,
} from './types/task';
import { isTaskOverdue } from './utils/dateUtils';

const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { tasks, addTask, updateTask, deleteTask, toggleTaskStatus, clearAllTasks } = useTasks();

  // Filters and sorting state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [sortBy, setSortBy] = useState<SortBy>('dueDate');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isClearAllOpen, setIsClearAllOpen] = useState(false);

  // Toast queue state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 3200);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  // Subjects dynamically extracted from tasks
  const existingSubjects = useMemo(() => {
    const unique = new Set<string>();
    tasks.forEach((task) => {
      const subj = task.subject.trim();
      if (subj) unique.add(subj);
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  // Keep subjectFilter valid if the last task of a filtered subject is removed
  useEffect(() => {
    if (subjectFilter !== 'All' && !existingSubjects.includes(subjectFilter)) {
      setSubjectFilter('All');
    }
  }, [existingSubjects, subjectFilter]);

  // Suggestions for the Add/Edit form datalist
  const subjectSuggestions = useMemo(() => {
    const merged = new Set<string>([...existingSubjects, ...DEFAULT_SUBJECT_SUGGESTIONS]);
    return Array.from(merged).sort((a, b) => a.localeCompare(b));
  }, [existingSubjects]);

  // Summary metrics (recomputed from live tasks and today's calendar date)
  const summary = useMemo(() => {
    let pending = 0;
    let done = 0;
    let overdue = 0;

    for (const task of tasks) {
      if (task.status === 'Done') {
        done += 1;
      } else {
        pending += 1;
        if (isTaskOverdue(task)) {
          overdue += 1;
        }
      }
    }

    return {
      total: tasks.length,
      pending,
      done,
      overdue,
    };
  }, [tasks]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    subjectFilter !== 'All' ||
    priorityFilter !== 'All';

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('All');
    setSubjectFilter('All');
    setPriorityFilter('All');
  }, []);

  // Filtered and sorted task list (all filter conditions apply together)
  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matched = tasks.filter((task) => {
      if (normalizedQuery && !task.title.toLowerCase().includes(normalizedQuery)) {
        return false;
      }
      if (statusFilter === 'Pending' && task.status !== 'Pending') {
        return false;
      }
      if (statusFilter === 'Done' && task.status !== 'Done') {
        return false;
      }
      if (statusFilter === 'Overdue' && !isTaskOverdue(task)) {
        return false;
      }
      if (subjectFilter !== 'All' && task.subject !== subjectFilter) {
        return false;
      }
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
        return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        const dateDiff = a.dueDate.localeCompare(b.dueDate);
        if (dateDiff !== 0) return dateDiff;
        return b.createdAt - a.createdAt;
      }

      // Default: due date earliest first
      const dateDiff = a.dueDate.localeCompare(b.dueDate);
      if (dateDiff !== 0) return dateDiff;
      const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return b.createdAt - a.createdAt;
    });
  }, [tasks, searchQuery, statusFilter, subjectFilter, priorityFilter, sortBy]);

  // Modal & CRUD handlers
  const handleOpenAddModal = useCallback(() => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  }, []);

  const handleCloseTaskModal = useCallback(() => {
    setIsTaskModalOpen(false);
  }, []);

  const handleTaskFormSubmit = useCallback(
    (data: TaskFormData) => {
      if (editingTask) {
        updateTask(editingTask.id, data);
        showToast('Task updated', 'info');
      } else {
        addTask(data);
        showToast('Task added', 'success');
      }
      setIsTaskModalOpen(false);
    },
    [editingTask, updateTask, addTask, showToast]
  );

  const handleToggleDone = useCallback(
    (id: string) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;
      const willBeDone = target.status === 'Pending';
      toggleTaskStatus(id);
      showToast(willBeDone ? 'Task marked as done' : 'Task marked as pending', willBeDone ? 'success' : 'info');
    },
    [tasks, toggleTaskStatus, showToast]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!taskToDelete) return;
    deleteTask(taskToDelete.id);
    setTaskToDelete(null);
    showToast('Task deleted', 'danger');
  }, [taskToDelete, deleteTask, showToast]);

  const handleConfirmClearAll = useCallback(() => {
    clearAllTasks();
    handleClearFilters();
    setIsClearAllOpen(false);
    showToast('All tasks cleared', 'danger');
  }, [clearAllTasks, handleClearFilters, showToast]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-900 dark:text-slate-100">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onAddTask={handleOpenAddModal}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pb-24 pt-6 sm:px-6 sm:pb-12 lg:px-8">
        <SummaryBar
          total={summary.total}
          pending={summary.pending}
          done={summary.done}
          overdue={summary.overdue}
          activeStatus={statusFilter}
          onSelectStatus={setStatusFilter}
        />

        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          subjectFilter={subjectFilter}
          onSubjectChange={setSubjectFilter}
          subjects={existingSubjects}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
        />

        {/* Subtle results counter & Clear All utility */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-xs text-slate-500 dark:text-slate-400">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{filteredTasks.length}</span>{' '}
            of <span className="font-semibold text-slate-700 dark:text-slate-200">{tasks.length}</span>{' '}
            {tasks.length === 1 ? 'task' : 'tasks'}
          </p>

          {tasks.length > 0 && (
            <button
              type="button"
              onClick={() => setIsClearAllOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-slate-400 dark:hover:bg-red-500/15 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear all tasks</span>
            </button>
          )}
        </div>

        <TaskList
          tasks={filteredTasks}
          totalTaskCount={tasks.length}
          onToggleDone={handleToggleDone}
          onEdit={handleOpenEditModal}
          onDelete={setTaskToDelete}
          onAddTask={handleOpenAddModal}
          onClearFilters={handleClearFilters}
        />
      </main>

      {/* Mobile floating action button */}
      <button
        type="button"
        onClick={handleOpenAddModal}
        aria-label="Add new task"
        className="fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition-transform duration-150 hover:bg-indigo-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:ring-offset-slate-900 sm:hidden"
      >
        <Plus className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
        <span>Add Task</span>
      </button>

      {/* Add / Edit Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        subjectSuggestions={subjectSuggestions}
        onClose={handleCloseTaskModal}
        onSubmit={handleTaskFormSubmit}
      />

      {/* Delete Single Task Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete this task? This can't be undone."
        description="The task and its notes will be permanently removed from your study planner."
        highlightText={taskToDelete?.title}
        confirmLabel="Delete"
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Clear All Tasks Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isClearAllOpen}
        title="Clear all tasks? This can't be undone."
        description={`This will permanently remove all ${tasks.length} saved ${tasks.length === 1 ? 'task' : 'tasks'} from this browser.`}
        confirmLabel="Clear All"
        onCancel={() => setIsClearAllOpen(false)}
        onConfirm={handleConfirmClearAll}
      />

      {/* Toast notifications */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
