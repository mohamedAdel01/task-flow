<template>
  <header class="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
      <!-- Logo -->
      <NuxtLink to="/" class="flex items-center gap-2.5 group">
        <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-md shadow-violet-200 dark:shadow-none transition-transform group-hover:scale-105">
          <SvgoClipboardCheck filled class="h-5 w-5 text-white" />
        </div>
        <div>
          <span class="block text-base font-bold text-slate-900 dark:text-white leading-tight">{{ $t('TaskFlow') }}</span>
          <span class="block text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-tight">{{ $t('Mini App') }}</span>
        </div>
      </NuxtLink>

      <!-- Stats -->
      <div class="hidden sm:flex items-center gap-4 text-sm text-slate-500">
        <span v-if="!store.isLoading" class="flex items-center gap-1.5">
          <span class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span><strong class="text-slate-700 dark:text-slate-300">{{ store.totalCount }}</strong> <span class="dark:text-slate-400">{{ $t('tasks') }}</span></span>
        </span>
      </div>

      <!-- Actions -->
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

        <!-- Language Switcher -->
        <button
          @click="toggleLanguage"
          class="flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          title="Toggle Language"
        >
          {{ locale === 'en' ? 'AR' : 'EN' }}
        </button>

        <!-- Add Task Button -->
        <button
          id="header-add-task-btn"
          @click="$emit('openAdd')"
          class="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-violet-200 dark:shadow-none transition-all hover:shadow-lg hover:shadow-violet-300 dark:hover:shadow-none hover:scale-[1.02] active:scale-[0.98]"
        >
          <SvgoPlus filled class="h-4 w-4" />
          <span class="hidden sm:inline">{{ $t('Add Task') }}</span>
          <span class="sm:hidden">{{ $t('Add') }}</span>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
// ==========================================
// Setup
// ==========================================
import { useTasksStore } from '~/stores/tasks'
import { useI18n } from 'vue-i18n'
import SvgoClipboardCheck from '~/assets/icons/clipboard-check.svg'
import SvgoPlus from '~/assets/icons/plus.svg'
import SvgoSun from '~/assets/icons/sun.svg'
import SvgoMoon from '~/assets/icons/moon.svg'

const colorMode = useColorMode()

const emit = defineEmits<{ openAdd: [] }>()
const store = useTasksStore()
const { locale, setLocale } = useI18n()

// ==========================================
// Methods
// ==========================================
const toggleLanguage = () => {
  const newLocale = locale.value === 'en' ? 'ar' : 'en'
  setLocale(newLocale)
}

const toggleTheme = () => {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>
