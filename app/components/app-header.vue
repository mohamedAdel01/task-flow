<template>
  <header class="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
      <!-- Left: Logo & Navigation -->
      <div class="flex items-center gap-6">
        <NuxtLink to="/projects" class="flex items-center gap-2.5 group">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-md shadow-violet-200 dark:shadow-none transition-transform group-hover:scale-105">
            <SvgoClipboardCheck filled class="h-5 w-5 text-white" />
          </div>
          <div>
            <span class="block text-base font-bold text-slate-900 dark:text-white leading-tight">TaskFlow</span>
            <span class="block text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-tight">Workspace</span>
          </div>
        </NuxtLink>

        <!-- Navigation Links -->
        <nav v-if="authStore.isAuthenticated" class="hidden md:flex items-center gap-2">
          <NuxtLink
            to="/projects"
            class="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            active-class="bg-slate-100 dark:bg-slate-800 text-violet-600 dark:text-violet-400"
          >
            Projects
          </NuxtLink>
        </nav>
      </div>

      <!-- Right: User info & Actions -->
      <div class="flex items-center gap-3">
        <!-- Theme Toggle -->
        <button
          @click="toggleTheme"
          class="flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          title="Toggle Theme"
        >
          <SvgoSun class="h-4 w-4 hidden dark:block" />
          <SvgoMoon class="h-4 w-4 block dark:hidden" />
        </button>

        <!-- Add Task Button (if handler present) -->
        <button
          v-if="showAddButton"
          id="header-add-task-btn"
          @click="$emit('openAdd')"
          class="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-violet-200 dark:shadow-none transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <SvgoPlus filled class="h-4 w-4" />
          <span>New Task</span>
        </button>

        <!-- User Profile Dropdown / Logout -->
        <div v-if="authStore.isAuthenticated" class="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <div class="h-8 w-8 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {{ userInitial }}
            </div>
            <div class="hidden sm:block text-left">
              <p class="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">{{ authStore.user?.name }}</p>
              <span
                :class="[
                  'text-[10px] font-extrabold uppercase tracking-wider',
                  authStore.isAdmin ? 'text-amber-500' : 'text-violet-500'
                ]"
              >
                {{ authStore.user?.role }}
              </span>
            </div>
          </div>

          <button
            @click="authStore.logout()"
            class="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition"
            title="Log Out"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import SvgoClipboardCheck from '~/assets/icons/clipboard-check.svg'
import SvgoPlus from '~/assets/icons/plus.svg'
import SvgoSun from '~/assets/icons/sun.svg'
import SvgoMoon from '~/assets/icons/moon.svg'

defineProps<{
  showAddButton?: boolean
}>()

defineEmits<{ openAdd: [] }>()

const authStore = useAuthStore()
const colorMode = useColorMode()

const userInitial = computed(() => authStore.user?.name?.charAt(0).toUpperCase() || 'U')

const toggleTheme = () => {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>
