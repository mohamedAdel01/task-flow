<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-200">
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <div class="flex justify-center items-center gap-3">
        <div class="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
          <SvgoClipboardCheck filled class="h-7 w-7 text-white" />
        </div>
        <span class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">TaskFlow</span>
      </div>
      <h2 class="mt-4 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Sign in to your account
      </h2>
      <p class="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
        Or
        <NuxtLink to="/auth/register" class="font-medium text-violet-600 dark:text-violet-400 hover:underline">
          create a new account
        </NuxtLink>
      </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
      <div class="bg-white dark:bg-slate-800 py-8 px-6 shadow-xl rounded-2xl border border-slate-100 dark:border-slate-700/60 sm:px-10">
        <!-- Error Alert -->
        <div v-if="authStore.authError" class="mb-5 rounded-xl bg-rose-50 dark:bg-rose-950/40 p-4 border border-rose-200 dark:border-rose-800/60 text-sm text-rose-700 dark:text-rose-400 flex items-start gap-3">
          <SvgoXCircle filled class="h-5 w-5 text-rose-500 flex-shrink-0 mt-0.5" />
          <div>{{ authStore.authError }}</div>
        </div>

        <form class="space-y-5" @submit.prevent="handleSubmit">
          <div>
            <label for="email" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Email address</label>
            <div class="mt-1">
              <input
                id="email"
                v-model="email"
                type="email"
                required
                placeholder="admin@taskflow.dev"
                class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          <div>
            <label for="password" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label>
            <div class="mt-1">
              <input
                id="password"
                v-model="password"
                type="password"
                required
                placeholder="••••••••"
                class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              :disabled="authStore.isLoading"
              class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 disabled:opacity-50 transition duration-150"
            >
              <span v-if="!authStore.isLoading">Sign In</span>
              <span v-else class="flex items-center gap-2">
                <svg class="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                Signing in...
              </span>
            </button>
          </div>
        </form>

        <!-- Quick Demo Credentials Hint -->
        <div class="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700">
          <p class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Demo Test Accounts</p>
          <div class="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 font-mono bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/50">
            <div @click="fillAdmin" class="cursor-pointer hover:text-violet-600 dark:hover:text-violet-400 flex items-center justify-between">
              <span>👑 Admin: admin@taskflow.dev / admin123</span>
              <span class="text-[10px] text-violet-500 underline">fill</span>
            </div>
            <div @click="fillMember" class="cursor-pointer hover:text-violet-600 dark:hover:text-violet-400 flex items-center justify-between">
              <span>👤 Member: member@taskflow.dev / member123</span>
              <span class="text-[10px] text-violet-500 underline">fill</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import SvgoClipboardCheck from '~/assets/icons/clipboard-check.svg'
import SvgoXCircle from '~/assets/icons/x-circle.svg'

const authStore = useAuthStore()

const email = ref('')
const password = ref('')

const handleSubmit = async () => {
  const success = await authStore.login({ email: email.value, password: password.value })
  if (success) {
    navigateTo('/projects')
  }
}

const fillAdmin = () => {
  email.value = 'admin@taskflow.dev'
  password.value = 'admin123'
}

const fillMember = () => {
  email.value = 'member@taskflow.dev'
  password.value = 'member123'
}
</script>
