import { Task } from '../types/task';
import { EmptyState } from './EmptyState';
import { TaskCard } from './TaskCard';

interface TaskListProps {
  tasks: Task[];
  totalTaskCount: number;
  onToggleDone: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onAddTask: () => void;
  onClearFilters: () => void;
}

export function TaskList({
  tasks,
  totalTaskCount,
  onToggleDone,
  onEdit,
  onDelete,
  onAddTask,
  onClearFilters,
}: TaskListProps) {
  if (totalTaskCount === 0) {
    return (
      <EmptyState
        variant="no-tasks"
        onAddTask={onAddTask}
        onClearFilters={onClearFilters}
      />
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        variant="no-matches"
        onAddTask={onAddTask}
        onClearFilters={onClearFilters}
      />
    );
  }

  return (
    <section aria-label="Study tasks">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggleDone={onToggleDone}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  );
}
