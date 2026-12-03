export type Priority = 'Low' | 'Medium' | 'High';

export type TaskStatus = 'Pending' | 'Done';

export type StatusFilter = 'All' | 'Pending' | 'Done' | 'Overdue';

export type PriorityFilter = 'All' | Priority;

export type SortBy = 'dueDate' | 'priority';

export interface Task {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  status: TaskStatus;
  notes: string;
  createdAt: number;
}

export interface TaskFormData {
  title: string;
  subject: string;
  dueDate: string;
  priority: Priority;
  notes: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'danger';
}
