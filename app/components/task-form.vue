<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="isEditing ? $t('Edit Task') : $t('Add New Task')"
      >
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
          @click="$emit('cancel')"
        ></div>

        <!-- Panel -->
        <div class="relative w-full max-w-lg rounded-2xl bg-white dark:bg-slate-800 shadow-2xl ring-1 ring-slate-200 dark:ring-slate-700 overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
            <h2 class="text-base font-bold text-slate-900 dark:text-white">
              {{ isEditing ? $t('Edit Task') : $t('Add New Task') }}
            </h2>
            <button
              id="task-form-close"
              @click="$emit('cancel')"
              class="rounded-lg p-1.5 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-300 transition"
            >
              <SvgoXMark filled class="h-5 w-5" />
            </button>
          </div>

          <!-- Form -->
          <form @submit.prevent="handleSubmit" class="p-6 space-y-5" novalidate>

            <!-- Title -->
            <div class="space-y-1.5">
              <label for="form-title" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                {{ $t('Title') }} <span class="text-red-500">*</span>
              </label>
              <input
                id="form-title"
                v-model="form.title"
                type="text"
                :placeholder="$t('Enter task title…')"
                :class="[
                  'w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition',
                  errors.title
                    ? 'border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-500/10 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20'
                ]"
              />
              <p v-if="errors.title" class="text-xs text-red-500 flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {{ errors.title }}
              </p>
            </div>

            <!-- Description -->
            <div class="space-y-1.5">
              <label for="form-description" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">{{ $t('Description') }}</label>
              <textarea
                id="form-description"
                v-model="form.description"
                :placeholder="$t('Describe the task…')"
                rows="3"
                class="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20"
              ></textarea>
            </div>

            <!-- Status + Due Date Row -->
            <div class="grid grid-cols-2 gap-4">
              <!-- Status -->
              <div class="space-y-1.5">
                <label for="form-status" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">{{ $t('Status') }}</label>
                <select
                  id="form-status"
                  v-model="form.status"
                  class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20 cursor-pointer"
                >
                  <option v-for="s in TASK_STATUSES" :key="s" :value="s">{{ getStatusLabel(s) }}</option>
                </select>
              </div>

              <!-- Due Date -->
              <div class="space-y-1.5">
                <label for="form-due-date" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {{ $t('Due Date') }} <span class="text-red-500">*</span>
                </label>
                <input
                  id="form-due-date"
                  v-model="form.dueDate"
                  type="date"
                  :min="minDate"
                  :class="[
                    'w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition cursor-pointer',
                    errors.dueDate
                      ? 'border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-500/10 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20'
                  ]"
                />
                <p v-if="errors.dueDate" class="text-xs text-red-500 flex items-center gap-1">
                  <SvgoXCircle filled class="h-5 w-5 text-red-500" />{{ errors.dueDate }}
                </p>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                id="form-cancel-btn"
                type="button"
                @click="$emit('cancel')"
                class="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                {{ $t('Cancel') }}
              </button>
              <button
                id="form-submit-btn"
                type="submit"
                class="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-200 dark:shadow-none transition hover:shadow-lg hover:shadow-violet-300 dark:hover:shadow-none hover:scale-[1.02] active:scale-[0.98]"
              >
                {{ isEditing ? $t('Save Changes') : $t('Add Task') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// ==========================================
// Setup
// ==========================================
import { ref, watch, computed } from 'vue'
import type { Task, TaskFormData } from '~/types/task'
import { STATUS_CONFIG, TASK_STATUSES } from '~/types/task'
import { useI18n } from 'vue-i18n'
import SvgoXMark from '~/assets/icons/x-mark.svg'
import SvgoXCircle from '~/assets/icons/x-circle.svg'

const props = defineProps<{
  isOpen: boolean
  editTask?: Task | null
}>()

const emit = defineEmits<{
  cancel: []
  submit: [data: TaskFormData]
}>()

const { t } = useI18n()

// ==========================================
// Data
// ==========================================
const isEditing = computed(() => !!props.editTask)

const minDate = computed(() => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
})

const defaultForm = (): TaskFormData => ({
  title: '',
  description: '',
  status: 'Pending',
  dueDate: '',
})

const form = ref<TaskFormData>(defaultForm())
const errors = ref<Partial<Record<keyof TaskFormData, string>>>({})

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

const validate = (): boolean => {
  const e: Partial<Record<keyof TaskFormData, string>> = {}

  if (!form.value.title.trim()) {
    e.title = t('Title is required.')
  }

  if (!form.value.dueDate) {
    e.dueDate = t('Due date is required.')
  }
  else {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const due = new Date(form.value.dueDate)
    if (due <= today) {
      e.dueDate = t('Due date must be in the future.')
    }
  }

  errors.value = e
  return Object.keys(e).length === 0
}

const handleSubmit = () => {
  if (!validate()) return
  emit('submit', { ...form.value })
}

// ==========================================
// Hooks
// ==========================================
watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      errors.value = {}
      if (props.editTask) {
        form.value = {
          title: props.editTask.title,
          description: props.editTask.description,
          status: props.editTask.status,
          dueDate: props.editTask.dueDate,
        }
      }
      else {
        form.value = defaultForm()
      }
    }
  },
)
</script>

<style scoped>
.modal-enter-active { transition: all 0.2s ease; }
.modal-leave-active { transition: all 0.15s ease; }
.modal-enter-from { opacity: 0; }
.modal-leave-to { opacity: 0; }
.modal-enter-from .relative { transform: scale(0.96) translateY(8px); }
.modal-leave-to .relative { transform: scale(0.96); }
</style>
