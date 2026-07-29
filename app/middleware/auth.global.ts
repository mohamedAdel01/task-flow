import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to) => {
  // Only run on client side or init
  const authStore = useAuthStore()

  if (import.meta.client) {
    authStore.initAuth()

    const isAuthPage = to.path.startsWith('/auth')

    if (!authStore.isAuthenticated && !isAuthPage) {
      return navigateTo('/auth/login')
    }

    if (authStore.isAuthenticated && isAuthPage) {
      return navigateTo('/projects')
    }
  }
})
