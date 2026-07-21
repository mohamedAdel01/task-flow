<template>
  <div class="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-16 text-center">
    <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
      <SvgoClipboard filled class="h-8 w-8 text-slate-400 dark:text-slate-500" />
    </div>
    <div>
      <p class="font-semibold text-slate-700 dark:text-slate-300">{{ $t('No tasks found') }}</p>
      <p class="text-sm text-slate-400 dark:text-slate-500 mt-1">
        {{ store.searchQuery ? $t('Try a different search term.') : $t('Add a task to get started.') }}
      </p>
    </div>
    <button
      v-if="store.filterStatus !== 'All' || store.searchQuery"
      id="clear-filters-btn"
      @click="clearFilters"
      class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
    >
      {{ $t('Clear Filters') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useTasksStore } from '~/stores/tasks'
import SvgoClipboard from '~/assets/icons/clipboard.svg'

const store = useTasksStore()

const clearFilters = () => {
  store.setFilter('All')
  store.setSearch('')
}
</script>
