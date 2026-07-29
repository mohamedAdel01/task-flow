<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
    <div class="text-center">
      <div class="h-10 w-10 mx-auto rounded-xl bg-violet-600 animate-spin flex items-center justify-center mb-3"></div>
      <p class="text-sm font-semibold text-slate-500">Redirecting to TaskFlow Workspace...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()

onMounted(() => {
  if (import.meta.client) {
    authStore.initAuth()
    if (authStore.isAuthenticated) {
      navigateTo('/projects')
    } else {
      navigateTo('/auth/login')
    }
  }
})
</script>
