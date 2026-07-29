import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Task, TaskFormData, FilterStatus, FilterPriority } from '~/types/task'
import { useAuthStore } from './auth'
import { getApiUrl } from '~/utils/api'

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>([])
  const currentTask = ref<Task | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const filterStatus = ref<FilterStatus>('All')
  const filterPriority = ref<FilterPriority>('All')
  const filterAssigneeId = ref<string>('All')
  const searchQuery = ref('')
  const activeProjectId = ref<string | null>(null)

  const authStore = useAuthStore()

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${authStore.token}`,
  })

  // Getters
  const filteredTasks = computed(() => {
    let result = tasks.value

    if (filterStatus.value !== 'All') {
      result = result.filter((t) => t.status === filterStatus.value)
    }

    if (filterPriority.value !== 'All') {
      result = result.filter((t) => t.priority === filterPriority.value)
    }

    if (filterAssigneeId.value !== 'All') {
      result = result.filter((t) => t.assignee_id === filterAssigneeId.value)
    }

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      result = result.filter((t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
    }

    return result
  })

  const totalCount = computed(() => tasks.value.length)
  const filteredCount = computed(() => filteredTasks.value.length)

  const countByStatus = computed(() => ({
    All: tasks.value.length,
    'To Do': tasks.value.filter((t) => t.status === 'To Do').length,
    'In Progress': tasks.value.filter((t) => t.status === 'In Progress').length,
    Done: tasks.value.filter((t) => t.status === 'Done').length,
  }))

  const tasksByStatus = computed(() => ({
    'To Do': filteredTasks.value.filter((t) => t.status === 'To Do'),
    'In Progress': filteredTasks.value.filter((t) => t.status === 'In Progress'),
    Done: filteredTasks.value.filter((t) => t.status === 'Done'),
  }))

  // Actions
  const fetchTasks = async (projectId: string) => {
    if (!authStore.token || !projectId) return
    activeProjectId.value = projectId
    isLoading.value = true
    error.value = null
    try {
      const queryParams = new URLSearchParams()
      if (filterStatus.value !== 'All') queryParams.append('status', filterStatus.value)
      if (filterPriority.value !== 'All') queryParams.append('priority', filterPriority.value)
      if (filterAssigneeId.value !== 'All') queryParams.append('assigneeId', filterAssigneeId.value)
      if (searchQuery.value.trim()) queryParams.append('search', searchQuery.value.trim())

      const res = await fetch(getApiUrl(`/api/projects/${projectId}/tasks?${queryParams.toString()}`), {
        headers: getHeaders(),
      })
      const data = await res.json()

      if (res.ok && data.success) {
        tasks.value = data.tasks
      } else {
        error.value = data.message || 'Failed to fetch tasks'
      }
    } catch (e: any) {
      error.value = e.message || 'Network error fetching tasks'
    } finally {
      isLoading.value = false
    }
  }

  const fetchTaskById = async (projectId: string, taskId: string): Promise<Task | null> => {
    if (!authStore.token) return null
    isLoading.value = true
    try {
      const res = await fetch(getApiUrl(`/api/projects/${projectId}/tasks/${taskId}`), {
        headers: getHeaders(),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        currentTask.value = data.task
        return data.task
      }
      return null
    } catch {
      return null
    } finally {
      isLoading.value = false
    }
  }

  const addTask = async (projectId: string, formData: TaskFormData): Promise<Task | null> => {
    if (!authStore.token) return null
    isLoading.value = true
    try {
      const res = await fetch(getApiUrl(`/api/projects/${projectId}/tasks`), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        await fetchTasks(projectId)
        return data.task
      } else {
        error.value = data.message || 'Failed to add task'
        return null
      }
    } catch (e: any) {
      error.value = e.message || 'Network error adding task'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const updateTask = async (projectId: string, id: string, patch: Partial<TaskFormData>): Promise<boolean> => {
    if (!authStore.token) return false
    isLoading.value = true
    try {
      const res = await fetch(getApiUrl(`/api/projects/${projectId}/tasks/${id}`), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(patch),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        await fetchTasks(projectId)
        return true
      } else {
        error.value = data.message || 'Failed to update task'
        return false
      }
    } catch (e: any) {
      error.value = e.message || 'Network error updating task'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const deleteTask = async (projectId: string, id: string): Promise<boolean> => {
    if (!authStore.token) return false
    isLoading.value = true
    try {
      const res = await fetch(getApiUrl(`/api/projects/${projectId}/tasks/${id}`), {
        method: 'DELETE',
        headers: getHeaders(),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        tasks.value = tasks.value.filter(t => t.id !== id)
        return true
      } else {
        error.value = data.message || 'Failed to delete task'
        return false
      }
    } catch (e: any) {
      error.value = e.message || 'Network error deleting task'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const setFilter = (status: FilterStatus) => {
    filterStatus.value = status
  }

  const setPriorityFilter = (priority: FilterPriority) => {
    filterPriority.value = priority
  }

  const setAssigneeFilter = (assigneeId: string) => {
    filterAssigneeId.value = assigneeId
  }

  const setSearch = (query: string) => {
    searchQuery.value = query
  }

  return {
    tasks,
    currentTask,
    isLoading,
    error,
    filterStatus,
    filterPriority,
    filterAssigneeId,
    searchQuery,
    filteredTasks,
    totalCount,
    filteredCount,
    countByStatus,
    tasksByStatus,
    fetchTasks,
    fetchTaskById,
    addTask,
    updateTask,
    deleteTask,
    setFilter,
    setPriorityFilter,
    setAssigneeFilter,
    setSearch,
  }
})
