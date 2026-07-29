import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Project, ProjectFormData } from '~/types/project'
import type { User } from '~/types/auth'
import { useAuthStore } from './auth'
import { getApiUrl } from '~/utils/api'

export const useProjectsStore = defineStore('projects', () => {
  const projects = ref<Project[]>([])
  const currentProject = ref<Project | null>(null)
  const allUsers = ref<User[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const authStore = useAuthStore()

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${authStore.token}`,
  })

  const fetchProjects = async () => {
    if (!authStore.token) return
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(getApiUrl('/api/projects'), { headers: getHeaders() })
      const data = await res.json()
      if (res.ok && data.success) {
        projects.value = data.projects
      } else {
        error.value = data.message || 'Failed to load projects'
      }
    } catch (e: any) {
      error.value = e.message || 'Network error loading projects'
    } finally {
      isLoading.value = false
    }
  }

  const fetchProjectById = async (id: string): Promise<Project | null> => {
    if (!authStore.token) return null
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(getApiUrl(`/api/projects/${id}`), { headers: getHeaders() })
      const data = await res.json()
      if (res.ok && data.success) {
        currentProject.value = data.project
        return data.project
      } else {
        error.value = data.message || 'Project not found'
        return null
      }
    } catch (e: any) {
      error.value = e.message || 'Error fetching project details'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createProject = async (formData: ProjectFormData): Promise<Project | null> => {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(getApiUrl('/api/projects'), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        projects.value.unshift(data.project)
        return data.project
      } else {
        error.value = data.message || 'Failed to create project'
        return null
      }
    } catch (e: any) {
      error.value = e.message || 'Network error creating project'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const updateProject = async (id: string, formData: ProjectFormData): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(getApiUrl(`/api/projects/${id}`), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        const idx = projects.value.findIndex(p => p.id === id)
        if (idx !== -1) projects.value[idx] = { ...projects.value[idx], ...formData }
        if (currentProject.value?.id === id) {
          currentProject.value = { ...currentProject.value, ...formData }
        }
        return true
      } else {
        error.value = data.message || 'Failed to update project'
        return false
      }
    } catch (e: any) {
      error.value = e.message || 'Network error updating project'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const deleteProject = async (id: string): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(getApiUrl(`/api/projects/${id}`), {
        method: 'DELETE',
        headers: getHeaders(),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        projects.value = projects.value.filter(p => p.id !== id)
        if (currentProject.value?.id === id) currentProject.value = null
        return true
      } else {
        error.value = data.message || 'Failed to delete project'
        return false
      }
    } catch (e: any) {
      error.value = e.message || 'Network error deleting project'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const fetchUsers = async () => {
    if (!authStore.token) return
    try {
      const res = await fetch(getApiUrl('/api/users'), { headers: getHeaders() })
      const data = await res.json()
      if (res.ok && data.success) {
        allUsers.value = data.users
      }
    } catch {
      // Ignore user fetch errors
    }
  }

  const addMember = async (projectId: string, userId: string): Promise<boolean> => {
    try {
      const res = await fetch(getApiUrl(`/api/projects/${projectId}/members`), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ userId }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        if (currentProject.value?.id === projectId) {
          currentProject.value.members = data.members
        }
        return true
      }
      return false
    } catch {
      return false
    }
  }

  const removeMember = async (projectId: string, userId: string): Promise<boolean> => {
    try {
      const res = await fetch(getApiUrl(`/api/projects/${projectId}/members/${userId}`), {
        method: 'DELETE',
        headers: getHeaders(),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        if (currentProject.value?.id === projectId) {
          currentProject.value.members = data.members
        }
        return true
      }
      return false
    } catch {
      return false
    }
  }

  return {
    projects,
    currentProject,
    allUsers,
    isLoading,
    error,
    fetchProjects,
    fetchProjectById,
    createProject,
    updateProject,
    deleteProject,
    fetchUsers,
    addMember,
    removeMember,
  }
})
