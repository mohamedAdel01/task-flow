export type TaskStatus = 'To Do' | 'In Progress' | 'Done'
export type TaskPriority = 'Low' | 'Medium' | 'High'

export interface AuditLog {
  id: string
  task_id: string
  user_id: string
  user_name?: string
  user_email?: string
  old_status: string
  new_status: string
  changed_at: string
}

export interface Task {
  id: string
  project_id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  due_date: string
  dueDate?: string
  creator_id: string
  creator_name?: string
  creator_email?: string
  assignee_id: string | null
  assignee_name?: string | null
  assignee_email?: string | null
  created_at: string
  updated_at: string
  auditLogs?: AuditLog[]
}

export interface TaskFormData {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string
  assigneeId?: string | null
}

export type FilterStatus = TaskStatus | 'All'
export type FilterPriority = TaskPriority | 'All'

export const TASK_STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'Done']
export const TASK_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High']
export const FILTER_STATUSES: FilterStatus[] = ['All', 'To Do', 'In Progress', 'Done']
export const FILTER_PRIORITIES: FilterPriority[] = ['All', 'Low', 'Medium', 'High']

export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; badge: string }> = {
  'To Do': {
    label: 'To Do',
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

export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; badge: string }> = {
  'Low': {
    label: 'Low',
    badge: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700',
  },
  'Medium': {
    label: 'Medium',
    badge: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-700/50',
  },
  'High': {
    label: 'High',
    badge: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60',
  },
}
