<template>
  <article
    :data-task-id="task.id"
    :data-task-status="task.status"
    class="group relative flex flex-col gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-violet-200 dark:hover:border-violet-800 hover:-translate-y-0.5"
  >
    <!-- Top Row: Status + Overdue Badge + Actions -->
    <div class="flex items-start justify-between gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <!-- Status Badge -->
        <span
          :class="['rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide', STATUS_CONFIG[task.status].badge]"
        >
          {{ getStatusLabel(task.status) }}
        </span>
        <!-- Overdue Indicator -->
        <span
          v-if="isOverdue"
          class="rounded-full bg-red-50 dark:bg-red-500/10 px-2 py-0.5 text-[11px] font-semibold text-red-600 dark:text-red-400 border border-red-100 dark:border-red-500/20"
        >
          {{ $t('Overdue') }}
        </span>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <NuxtLink
          :id="`task-detail-${task.id}`"
          :to="`/tasks/${task.id}`"
          class="rounded-lg p-1.5 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-300 transition"
          :title="$t('View details')"
        >
          <SvgoEye filled class="h-4 w-4" />
        </NuxtLink>

        <button
          :id="`task-edit-${task.id}`"
          @click="$emit('edit', task)"
          class="rounded-lg p-1.5 text-slate-400 dark:text-slate-500 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 transition"
          :title="$t('Edit task')"
        >
          <SvgoPencil filled class="h-4 w-4" />
        </button>

        <button
          :id="`task-delete-${task.id}`"
          @click="handleDelete"
          class="rounded-lg p-1.5 text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400 transition"
          :title="$t('Delete task')"
        >
          <SvgoTrash filled class="h-4 w-4" />
        </button>
      </div>
    </div>

    <!-- Title -->
    <h3 class="text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
      {{ task.title }}
    </h3>

    <!-- Description -->
    <p class="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 flex-1">
      {{ task.description || $t('No description provided.') }}
    </p>

    <!-- Footer: Due Date -->
    <div class="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-700 pt-3 mt-auto">
      <SvgoCalendar filled class="h-4 w-4" />
      <span :class="isOverdue && task.status !== 'Done' ? 'text-red-500 dark:text-red-400 font-medium' : ''">
        {{ $t('Due') }} {{ formattedDate }}
      </span>
    </div>

    <!-- Delete Confirm Overlay -->
    <Transition name="fade">
      <div
        v-if="showConfirm"
        class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-red-200 dark:border-red-900/50"
      >
        <p class="text-sm font-semibold text-slate-800 dark:text-white">{{ $t('Delete this task?') }}</p>
        <div class="flex gap-2">
          <button
            :id="`task-delete-cancel-${task.id}`"
            @click="showConfirm = false"
            class="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            {{ $t('Cancel') }}
          </button>
          <button
            :id="`task-delete-confirm-${task.id}`"
            @click="confirmDelete"
            class="rounded-lg bg-red-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-600 transition"
          >
            {{ $t('Delete') }}
          </button>
        </div>
      </div>
    </Transition>
  </article>
</template>

<script setup lang="ts">
// ==========================================
// Setup
// ==========================================
import { ref, computed } from 'vue'
import type { Task } from '~/types/task'
import { STATUS_CONFIG } from '~/types/task'
import { useTasksStore } from '~/stores/tasks'
import { useI18n } from 'vue-i18n'
import SvgoEye from '~/assets/icons/eye.svg'
import SvgoPencil from '~/assets/icons/pencil.svg'
import SvgoTrash from '~/assets/icons/trash.svg'
import SvgoCalendar from '~/assets/icons/calendar.svg'

const props = defineProps<{ task: Task }>()
const emit = defineEmits<{ edit: [task: Task] }>()

const store = useTasksStore()
const { t, locale } = useI18n()

// ==========================================
// Data
// ==========================================
const showConfirm = ref(false)

const isOverdue = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(props.task.dueDate)
  return due < today && props.task.status !== 'Done'
})

const formattedDate = computed(() => {
  const d = new Date(props.task.dueDate)
  // Format based on current locale
  return d.toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })
})

// ==========================================
// Methods
// ==========================================
const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'Pending': return t('Pending')
    case 'In Progress': return t('In Progress')
    case 'Done': return t('Done')
    default: return status
  }
}

const handleDelete = () => {
  showConfirm.value = true
}

const confirmDelete = () => {
  store.deleteTask(props.task.id)
}

</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
