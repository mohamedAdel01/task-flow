import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Task, TaskFormData, FilterStatus } from '~/types/task'

// --- Mock seed data ---
const SEED_TASKS: Task[] = [
  {
    id: '1',
    title: 'Design System Setup',
    description: 'Establish Tailwind design tokens, typography scale, and color palette for the project.',
    status: 'Done',
    dueDate: '2026-07-10',
    createdAt: '2026-07-01T08:00:00Z',
  },
  {
    id: '2',
    title: 'API Integration',
    description: 'Connect the frontend to the REST API endpoints for user authentication and data fetching.',
    status: 'In Progress',
    dueDate: '2026-07-25',
    createdAt: '2026-07-05T09:30:00Z',
  },
  {
    id: '3',
    title: 'Write Unit Tests',
    description: 'Cover all store actions and key components with Cypress E2E tests to ensure stability.',
    status: 'Pending',
    dueDate: '2026-07-30',
    createdAt: '2026-07-06T10:00:00Z',
  },
  {
    id: '4',
    title: 'Performance Audit',
    description: 'Run Lighthouse audits and optimize bundle size, lazy loading, and image compression.',
    status: 'Pending',
    dueDate: '2026-08-05',
    createdAt: '2026-07-07T11:00:00Z',
  },
  {
    id: '5',
    title: 'User Acceptance Testing',
    description: 'Coordinate with stakeholders to perform UAT sessions and gather feedback.',
    status: 'In Progress',
    dueDate: '2026-07-22',
    createdAt: '2026-07-08T14:00:00Z',
  },
  {
    id: '6',
    title: 'Deploy to Production',
    description: 'Set up CI/CD pipeline, configure environment variables, and deploy to Vercel.',
    status: 'Pending',
    dueDate: '2026-08-10',
    createdAt: '2026-07-09T09:00:00Z',
  },
]

// LocalStorage key
const STORAGE_KEY = 'taskflow_tasks'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export const useTasksStore = defineStore('tasks', () => {
  // --- State ---
  const tasks = ref<Task[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const filterStatus = ref<FilterStatus>('All')
  const searchQuery = ref('')

  // Watch for changes and save to local storage
  watch(tasks, (newTasks) => {
    if (import.meta.client && !isLoading.value) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks))
    }
  }, { deep: true })

  // --- Getters ---
  const filteredTasks = computed(() => {
    let result = tasks.value

    if (filterStatus.value !== 'All') {
      result = result.filter((t) => t.status === filterStatus.value)
    }

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      result = result.filter((t) => t.title.toLowerCase().includes(q))
    }

    return result
  })

  const totalCount = computed(() => tasks.value.length)
  const filteredCount = computed(() => filteredTasks.value.length)

  const countByStatus = computed(() => ({
    All: tasks.value.length,
    Pending: tasks.value.filter((t) => t.status === 'Pending').length,
    'In Progress': tasks.value.filter((t) => t.status === 'In Progress').length,
    Done: tasks.value.filter((t) => t.status === 'Done').length,
  }))

  // --- Actions ---
  const fetchTasks = async () => {
    isLoading.value = true
    error.value = null
    try {
      // Simulate slight network delay for UX
      await new Promise(resolve => setTimeout(resolve, 400))
      
      if (import.meta.client) {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          tasks.value = JSON.parse(stored)
        } else {
          tasks.value = [...SEED_TASKS]
          localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.value))
        }
      } else {
        tasks.value = [...SEED_TASKS]
      }
    }
    catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Failed to load tasks'
    }
    finally {
      isLoading.value = false
    }
  }

  const addTask = (formData: TaskFormData): Task => {
    const task: Task = {
      id: generateId(),
      ...formData,
      createdAt: new Date().toISOString(),
    }
    tasks.value.unshift(task)
    return task
  }

  const updateTask = (id: string, patch: Partial<TaskFormData>): boolean => {
    const index = tasks.value.findIndex((t) => t.id === id)
    if (index === -1) return false
    tasks.value[index] = { ...tasks.value[index], ...patch }
    return true
  }

  const deleteTask = (id: string): boolean => {
    const index = tasks.value.findIndex((t) => t.id === id)
    if (index === -1) return false
    tasks.value.splice(index, 1)
    return true
  }

  const getTaskById = (id: string): Task | undefined => {
    return tasks.value.find((t) => t.id === id)
  }

  const setFilter = (status: FilterStatus) => {
    filterStatus.value = status
  }

  const setSearch = (query: string) => {
    searchQuery.value = query
  }

  return {
    // State
    tasks,
    isLoading,
    error,
    filterStatus,
    searchQuery,
    // Getters
    filteredTasks,
    totalCount,
    filteredCount,
    countByStatus,
    // Actions
    fetchTasks,
    addTask,
    updateTask,
    deleteTask,
    getTaskById,
    setFilter,
    setSearch,
  }
})
