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
        Create a new account
      </h2>
      <p class="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
        Already have an account?
        <NuxtLink to="/auth/login" class="font-medium text-violet-600 dark:text-violet-400 hover:underline">
          Sign in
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

        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label for="name" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
            <div class="mt-1">
              <input
                id="name"
                v-model="name"
                type="text"
                required
                placeholder="Alex Mercer"
                class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          <div>
            <label for="email" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Email address</label>
            <div class="mt-1">
              <input
                id="email"
                v-model="email"
                type="email"
                required
                placeholder="alex@company.com"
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
                placeholder="At least 6 characters"
                class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Account Role</label>
            <div class="grid grid-cols-2 gap-3">
              <label
                :class="[
                  'cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center transition text-center',
                  role === 'member'
                    ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-300 font-semibold ring-2 ring-violet-500/20'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                ]"
              >
                <input type="radio" v-model="role" value="member" class="sr-only" />
                <span class="text-sm font-bold">Member</span>
                <span class="text-[11px] text-slate-400 mt-0.5">Manage & work tasks</span>
              </label>

              <label
                :class="[
                  'cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center transition text-center',
                  role === 'admin'
                    ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-300 font-semibold ring-2 ring-violet-500/20'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                ]"
              >
                <input type="radio" v-model="role" value="admin" class="sr-only" />
                <span class="text-sm font-bold">Admin</span>
                <span class="text-[11px] text-slate-400 mt-0.5">Full control & projects</span>
              </label>
            </div>
          </div>

          <div class="pt-2">
            <button
              type="submit"
              :disabled="authStore.isLoading"
              class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 disabled:opacity-50 transition duration-150"
            >
              <span v-if="!authStore.isLoading">Register Account</span>
              <span v-else class="flex items-center gap-2">
                <svg class="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                Creating account...
              </span>
            </button>
          </div>
        </form>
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

const name = ref('')
const email = ref('')
const password = ref('')
const role = ref<'admin' | 'member'>('member')

const handleSubmit = async () => {
  const success = await authStore.register({
    name: name.value,
    email: email.value,
    password: password.value,
    role: role.value,
  })
  if (success) {
    navigateTo('/projects')
  }
}
</script>
