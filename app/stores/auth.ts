import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '~/types/auth'
import { getApiUrl } from '~/utils/api'

const TOKEN_KEY = 'taskflow_jwt_token'
const USER_KEY = 'taskflow_user'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isLoading = ref(false)
  const authError = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  // Initialize store from localStorage on client load
  const initAuth = () => {
    if (import.meta.client) {
      const savedToken = localStorage.getItem(TOKEN_KEY)
      const savedUser = localStorage.getItem(USER_KEY)
      if (savedToken && savedUser) {
        token.value = savedToken
        try {
          user.value = JSON.parse(savedUser)
        } catch {
          logout()
        }
      }
    }
  }

  const login = async (credentials: { email: string; password: string }): Promise<boolean> => {
    isLoading.value = true
    authError.value = null
    try {
      const res = await fetch(getApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        authError.value = data.message || 'Login failed. Please check your credentials.'
        return false
      }

      token.value = data.token
      user.value = data.user

      if (import.meta.client) {
        localStorage.setItem(TOKEN_KEY, data.token)
        localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      }

      return true
    } catch (e: any) {
      authError.value = e.message || 'An error occurred while logging in'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const register = async (payload: { name: string; email: string; password: string; role: 'admin' | 'member' }): Promise<boolean> => {
    isLoading.value = true
    authError.value = null
    try {
      const res = await fetch(getApiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        authError.value = data.message || (data.errors ? data.errors[0]?.msg : 'Registration failed.')
        return false
      }

      token.value = data.token
      user.value = data.user

      if (import.meta.client) {
        localStorage.setItem(TOKEN_KEY, data.token)
        localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      }

      return true
    } catch (e: any) {
      authError.value = e.message || 'An error occurred while registering'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
    if (import.meta.client) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    }
    navigateTo('/auth/login')
  }

  const fetchCurrentUser = async () => {
    if (!token.value) return
    try {
      const res = await fetch(getApiUrl('/api/auth/me'), {
        headers: { Authorization: `Bearer ${token.value}` },
      })
      const data = await res.json()
      if (res.ok && data.success) {
        user.value = data.user
        if (import.meta.client) {
          localStorage.setItem(USER_KEY, JSON.stringify(data.user))
        }
      } else {
        logout()
      }
    } catch {
      // Ignore background fetch error if token present
    }
  }

  return {
    user,
    token,
    isLoading,
    authError,
    isAuthenticated,
    isAdmin,
    initAuth,
    login,
    register,
    logout,
    fetchCurrentUser,
  }
})
