import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Priority, Task, TaskFormData } from '../types/task';
import { getRelativeDateString } from '../utils/dateUtils';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  subjectSuggestions: string[];
  onClose: () => void;
  onSubmit: (data: TaskFormData) => void;
}

const PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];

interface ValidationErrors {
  title?: string;
  dueDate?: string;
}

export function TaskModal({
  isOpen,
  editingTask,
  subjectSuggestions,
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});

  const dialogRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useFocusTrap(dialogRef, isOpen, onClose, titleInputRef);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setSubject(editingTask.subject);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setNotes(editingTask.notes);
    } else {
      setTitle('');
      setSubject('');
      setDueDate('');
      setPriority('Medium');
      setNotes('');
    }
    setErrors({});
  }, [isOpen, editingTask]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const nextErrors: ValidationErrors = {};

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter a task title.';
    }
    if (!dueDate.trim()) {
      nextErrors.dueDate = 'Please select a due date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    onSubmit({
      title: trimmedTitle,
      subject: subject.trim(),
      dueDate,
      priority,
      notes: notes.trim(),
    });
  };

  const isEditMode = Boolean(editingTask);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="presentation"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] dark:bg-slate-950/70"
            aria-hidden="true"
          />

          {/* Modal panel */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2
                  id="task-modal-title"
                  className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
                >
                  {isEditMode ? 'Edit Study Task' : 'Add Study Task'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isEditMode
                    ? 'Update task details or reschedule the deadline.'
                    : 'Capture an assignment, lab record, or exam topic in seconds.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {/* Title */}
              <div>
                <label
                  htmlFor="task-title-input"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Task title <span className="text-red-500">*</span>
                </label>
                <input
                  ref={titleInputRef}
                  id="task-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                  }}
                  placeholder="e.g. Complete Unit 3 Physics numericals"
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? 'task-title-error' : undefined}
                  className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                    errors.title
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/70 dark:bg-red-950/20'
                      : 'border-slate-200 bg-slate-50 focus:border-indigo-500 focus:bg-white focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                  }`}
                />
                {errors.title && (
                  <p
                    id="task-title-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Subject + Due Date */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="task-subject-input"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Subject
                  </label>
                  <input
                    id="task-subject-input"
                    type="text"
                    list="subject-suggestions-list"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Physics, C Programming"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
                  />
                  <datalist id="subject-suggestions-list">
                    {subjectSuggestions.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="task-duedate-input"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Due date <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setDueDate(getRelativeDateString(0));
                          if (errors.dueDate)
                            setErrors((prev) => ({ ...prev, dueDate: undefined }));
                        }}
                        className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDueDate(getRelativeDateString(1));
                          if (errors.dueDate)
                            setErrors((prev) => ({ ...prev, dueDate: undefined }));
                        }}
                        className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                      >
                        Tomorrow
                      </button>
                    </div>
                  </div>
                  <input
                    id="task-duedate-input"
                    type="date"
                    value={dueDate}
                    onChange={(e) => {
                      setDueDate(e.target.value);
                      if (errors.dueDate)
                        setErrors((prev) => ({ ...prev, dueDate: undefined }));
                    }}
                    aria-invalid={Boolean(errors.dueDate)}
                    aria-describedby={errors.dueDate ? 'task-duedate-error' : undefined}
                    className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-slate-100 ${
                      errors.dueDate
                        ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/70 dark:bg-red-950/20'
                        : 'border-slate-200 bg-slate-50 focus:border-indigo-500 focus:bg-white focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                    }`}
                  />
                  {errors.dueDate && (
                    <p
                      id="task-duedate-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      {errors.dueDate}
                    </p>
                  )}
                </div>
              </div>

              {/* Priority segmented control */}
              <fieldset>
                <legend className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Priority
                </legend>
                <div className="mt-1.5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-900/70">
                  {PRIORITIES.map((level) => {
                    const selected = priority === level;
                    const activeColor =
                      level === 'High'
                        ? 'bg-red-600 text-white shadow-xs dark:bg-red-500'
                        : level === 'Medium'
                          ? 'bg-amber-500 text-white shadow-xs dark:bg-amber-500'
                          : 'bg-emerald-600 text-white shadow-xs dark:bg-emerald-500';
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setPriority(level)}
                        aria-pressed={selected}
                        className={`rounded-lg py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                          selected
                            ? activeColor
                            : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Notes */}
              <div>
                <label
                  htmlFor="task-notes-input"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Notes <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="task-notes-input"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Chapters to cover, syllabus pages, viva prep reminders..."
                  className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:ring-offset-slate-800"
                >
                  {isEditMode ? 'Save Changes' : 'Add Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
