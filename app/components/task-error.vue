<template>
  <div class="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-500/10 p-12 text-center">
    <div class="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-500/20">
      <SvgoExclamationCircle filled class="h-8 w-8 text-red-400 dark:text-red-500" />
    </div>
    <div>
      <p class="font-semibold text-red-700 dark:text-red-400">{{ $t('Failed to load tasks') }}</p>
      <p class="text-sm text-red-500 dark:text-red-400/80 mt-1">{{ store.error }}</p>
    </div>
    <button
      id="retry-fetch-btn"
      @click="store.fetchTasks()"
      class="rounded-xl bg-red-500 px-5 py-2 text-sm font-semibold text-white hover:bg-red-600 dark:hover:bg-red-500/90 transition"
    >
      {{ $t('Retry') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useTasksStore } from '~/stores/tasks'
import SvgoExclamationCircle from '~/assets/icons/exclamation-circle.svg'

const store = useTasksStore()
</script>
