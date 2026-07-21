export type TaskStatus = 'Pending' | 'In Progress' | 'Done'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  dueDate: string
  createdAt: string
}

export interface TaskFormData {
  title: string
  description: string
  status: TaskStatus
  dueDate: string
}

export type FilterStatus = TaskStatus | 'All'

export const TASK_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Done']
export const FILTER_STATUSES: FilterStatus[] = ['All', 'Pending', 'In Progress', 'Done']

export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; badge: string }> = {
  'Pending': {
    label: 'Pending',
    color: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200/60 dark:border-amber-500/20',
  },
  'In Progress': {
    label: 'In Progress',
    color: 'text-blue-600 dark:text-blue-400',
    badge: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-500/20',
  },
  'Done': {
    label: 'Done',
    color: 'text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-500/20',
  },
}
