<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="space-y-2">
        <span :class="['rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide', STATUS_CONFIG[task.status].badge]">
          {{ $t(task.status) }}
        </span>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white leading-tight">{{ task.title }}</h1>
      </div>
      <div class="flex gap-2 shrink-0">
        <button
          id="detail-edit-btn"
          @click="$emit('edit')"
          class="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:border-violet-300 dark:hover:border-violet-600 hover:text-violet-600 dark:hover:text-violet-400 transition shadow-sm"
        >
          <SvgoPencil filled class="h-4 w-4" />
          {{ $t('Edit') }}
        </button>
        <button
          id="detail-delete-btn"
          @click="$emit('delete')"
          class="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition shadow-sm"
        >
          <SvgoTrash filled class="h-4 w-4" />
          {{ $t('Delete') }}
        </button>
      </div>
    </div>

    <!-- Info Cards -->
    <div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
      <div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
        <p class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{{ $t('Due Date') }}</p>
        <p :class="['text-sm font-semibold', isOverdue ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-200']">{{ formattedDueDate }}</p>
        <p v-if="isOverdue" class="text-xs text-red-400 dark:text-red-500 mt-0.5">{{ $t('Overdue') }}</p>
      </div>
      <div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
        <p class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{{ $t('Created') }}</p>
        <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ formattedCreatedAt }}</p>
      </div>
      <div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 col-span-2 sm:col-span-1">
        <p class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{{ $t('Task ID') }}</p>
        <p class="text-sm font-mono text-slate-500 dark:text-slate-400 truncate" :dir="locale === 'ar' ? 'ltr' : undefined" :class="locale === 'ar' ? 'text-end' : ''">{{ task.id }}</p>
      </div>
    </div>

    <!-- Description -->
    <div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5">
      <p class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">{{ $t('Description') }}</p>
      <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
        {{ task.description || $t('No description provided.') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Task } from '~/types/task'
import { STATUS_CONFIG } from '~/types/task'
import SvgoPencil from '~/assets/icons/pencil.svg'
import SvgoTrash from '~/assets/icons/trash.svg'

const props = defineProps<{ task: Task }>()
defineEmits<{ edit: []; delete: [] }>()

const { locale } = useI18n()

const isOverdue = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(props.task.dueDate)
  return due < today && props.task.status !== 'Done'
})

const formattedDueDate = computed(() => {
  return new Date(props.task.dueDate).toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' })
})

const formattedCreatedAt = computed(() => {
  return new Date(props.task.createdAt).toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })
})
</script>
