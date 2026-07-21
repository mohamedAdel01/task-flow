<template>
  <div class="space-y-3">
    <!-- Search -->
    <div class="relative">
      <SvgoSearch filled class="absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      <input
        id="task-search-input"
        type="text"
        :value="store.searchQuery"
        @input="store.setSearch(($event.target as HTMLInputElement).value)"
        :placeholder="$t('Search tasks by title…')"
        class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 ps-10 pe-10 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:focus:border-violet-500 dark:focus:ring-violet-500/20"
      />
      <button
        v-if="store.searchQuery"
        id="task-search-clear"
        @click="store.setSearch('')"
        class="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-600 transition"
        :title="$t('Clear search')"
      >
        <SvgoXMark filled class="h-4 w-4" />
      </button>
    </div>

    <!-- Status Filter Pills -->
    <div class="flex overflow-x-auto gap-2 pb-1 hide-scrollbar">
      <button
        v-for="status in FILTER_STATUSES"
        :id="`filter-${status.toLowerCase().replace(' ', '-')}`"
        :key="status"
        @click="store.setFilter(status)"
        :class="[
          'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 border',
          store.filterStatus === status
            ? PILL_COLORS[status].active
            : PILL_COLORS[status].inactive
        ]"
      >
        {{ $t(status) }}
        <span
          :class="[
            'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
            store.filterStatus === status ? PILL_COLORS[status].badgeActive : PILL_COLORS[status].badgeInactive
          ]"
        >
          {{ store.countByStatus[status] }}
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
// ==========================================
// Setup
// ==========================================
import { useTasksStore } from '~/stores/tasks'
import { FILTER_STATUSES } from '~/types/task'
import SvgoSearch from '~/assets/icons/search.svg'
import SvgoXMark from '~/assets/icons/x-mark.svg'

const PILL_COLORS: Record<FilterStatus, { active: string, inactive: string, badgeActive: string, badgeInactive: string }> = {
  'All': {
    active: 'bg-violet-600 text-white border-violet-600',
    inactive: 'bg-violet-50 dark:bg-violet-500/10 border-violet-200 dark:border-violet-500/20 text-violet-700 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-500/20',
    badgeActive: 'bg-white/20 text-white',
    badgeInactive: 'bg-violet-200 dark:bg-violet-500/30 text-violet-700 dark:text-violet-300'
  },
  'Pending': {
    active: 'bg-amber-500 text-white border-amber-500',
    inactive: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200/60 dark:border-amber-500/20 text-amber-600 dark:text-amber-400 hover:bg-amber-100/60 dark:hover:bg-amber-500/20',
    badgeActive: 'bg-white/20 text-white',
    badgeInactive: 'bg-amber-200/60 dark:bg-amber-500/30 text-amber-600 dark:text-amber-300'
  },
  'In Progress': {
    active: 'bg-blue-500 text-white border-blue-500',
    inactive: 'bg-blue-50 dark:bg-blue-500/10 border-blue-200/60 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100/60 dark:hover:bg-blue-500/20',
    badgeActive: 'bg-white/20 text-white',
    badgeInactive: 'bg-blue-200/60 dark:bg-blue-500/30 text-blue-600 dark:text-blue-300'
  },
  'Done': {
    active: 'bg-emerald-500 text-white border-emerald-500',
    inactive: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/60 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100/60 dark:hover:bg-emerald-500/20',
    badgeActive: 'bg-white/20 text-white',
    badgeInactive: 'bg-emerald-200/60 dark:bg-emerald-500/30 text-emerald-600 dark:text-emerald-300'
  }
}

const store = useTasksStore()
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
