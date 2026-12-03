import { useCallback, useEffect, useState } from 'react';
import { Priority, Task, TaskFormData } from '../types/task';
import { getRelativeDateString } from '../utils/dateUtils';

export const TASKS_STORAGE_KEY = 'studyplanner.tasks';

const VALID_PRIORITIES = new Set<Priority>(['Low', 'Medium', 'High']);
const VALID_STATUSES = new Set(['Pending', 'Done']);

export const DEFAULT_SUBJECT_SUGGESTIONS = [
  'Physics',
  'Chemistry',
  'C Programming',
  'Engineering Maths',
  'Engineering Graphics',
  'Basic Electrical',
];

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createSeedTasks(): Task[] {
  const now = Date.now();
  return [
    {
      id: generateId(),
      title: 'Complete Unit 2 notes',
      subject: 'Physics',
      dueDate: getRelativeDateString(-2),
      priority: 'High',
      status: 'Pending',
      notes: "Review Gauss's law derivations, dielectrics numericals, and summarize key formulas for mid-sem.",
      createdAt: now - 400_000,
    },
    {
      id: generateId(),
      title: 'Lab record: Experiment 5',
      subject: 'Chemistry',
      dueDate: getRelativeDateString(1),
      priority: 'High',
      status: 'Pending',
      notes: 'Finish titration observation tables, calculate molarity, and sketch clean calibration graphs before viva.',
      createdAt: now - 300_000,
    },
    {
      id: generateId(),
      title: 'Practice pointer programs',
      subject: 'C Programming',
      dueDate: getRelativeDateString(3),
      priority: 'Medium',
      status: 'Pending',
      notes: 'Solve 10 problems on pointer arithmetic, dynamic memory allocation (malloc/calloc), and string arrays.',
      createdAt: now - 200_000,
    },
    {
      id: generateId(),
      title: 'Maths assignment 3',
      subject: 'Engineering Maths',
      dueDate: getRelativeDateString(6),
      priority: 'Medium',
      status: 'Pending',
      notes: 'Complete Laplace transforms and linear differential equations problem set (questions 1–12).',
      createdAt: now - 100_000,
    },
    {
      id: generateId(),
      title: 'Orthographic projections sheet',
      subject: 'Engineering Graphics',
      dueDate: getRelativeDateString(-1),
      priority: 'Low',
      status: 'Done',
      notes: 'Completed Sheet #4 with first-angle projection views, title block, and clean dimensioning.',
      createdAt: now - 500_000,
    },
  ];
}

function isValidTask(item: unknown): item is Task {
  if (!item || typeof item !== 'object') return false;
  const t = item as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.subject === 'string' &&
    typeof t.dueDate === 'string' &&
    typeof t.priority === 'string' &&
    VALID_PRIORITIES.has(t.priority as Priority) &&
    typeof t.status === 'string' &&
    VALID_STATUSES.has(t.status) &&
    typeof t.notes === 'string' &&
    typeof t.createdAt === 'number'
  );
}

/**
 * Loads tasks from localStorage.
 * - First launch (key absent): seeds 5 realistic sample tasks and persists them.
 * - Existing valid array (including empty "[]"): returns stored tasks as-is.
 * - Corrupted / unparseable data: safely falls back to an empty list.
 */
function loadInitialTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
    if (raw === null) {
      const seeded = createSeedTasks();
      try {
        window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(seeded));
      } catch {
        // Ignore storage quota errors during initial seed
      }
      return seeded;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(loadInitialTasks);

  useEffect(() => {
    try {
      window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Gracefully ignore storage write errors (e.g., private browsing quota exceeded)
    }
  }, [tasks]);

  const addTask = useCallback((data: TaskFormData): Task => {
    const newTask: Task = {
      id: generateId(),
      title: data.title.trim(),
      subject: data.subject.trim() || 'General',
      dueDate: data.dueDate,
      priority: data.priority,
      status: 'Pending',
      notes: data.notes.trim(),
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, data: TaskFormData): void => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              title: data.title.trim(),
              subject: data.subject.trim() || 'General',
              dueDate: data.dueDate,
              priority: data.priority,
              notes: data.notes.trim(),
            }
          : task
      )
    );
  }, []);

  const deleteTask = useCallback((id: string): void => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const toggleTaskStatus = useCallback((id: string): Task['status'] | null => {
    let nextStatus: Task['status'] | null = null;
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        nextStatus = task.status === 'Pending' ? 'Done' : 'Pending';
        return { ...task, status: nextStatus };
      })
    );
    return nextStatus;
  }, []);

  const clearAllTasks = useCallback((): void => {
    setTasks([]);
  }, []);

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    clearAllTasks,
  };
}
