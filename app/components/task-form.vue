<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="isEditing ? 'Edit Task' : 'Add New Task'"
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
              {{ isEditing ? 'Edit Task' : 'Add New Task' }}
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
          <form @submit.prevent="handleSubmit" class="p-6 space-y-4" novalidate>
            <!-- Title -->
            <div class="space-y-1">
              <label for="form-title" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Title <span class="text-red-500">*</span>
              </label>
              <input
                id="form-title"
                v-model="form.title"
                type="text"
                placeholder="Enter task title…"
                :class="[
                  'w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition',
                  errors.title
                    ? 'border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-500/10 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20'
                ]"
              />
              <p v-if="errors.title" class="text-xs text-red-500 flex items-center gap-1">
                {{ errors.title }}
              </p>
            </div>

            <!-- Description -->
            <div class="space-y-1">
              <label for="form-description" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Description</label>
              <textarea
                id="form-description"
                v-model="form.description"
                placeholder="Describe the task details…"
                rows="3"
                class="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20"
              ></textarea>
            </div>

            <!-- Status + Priority Row -->
            <div class="grid grid-cols-2 gap-4">
              <!-- Status -->
              <div class="space-y-1">
                <label for="form-status" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Status</label>
                <select
                  id="form-status"
                  v-model="form.status"
                  class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-violet-400 dark:focus:border-violet-500 cursor-pointer"
                >
                  <option v-for="s in TASK_STATUSES" :key="s" :value="s">{{ s }}</option>
                </select>
              </div>

              <!-- Priority -->
              <div class="space-y-1">
                <label for="form-priority" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Priority</label>
                <select
                  id="form-priority"
                  v-model="form.priority"
                  class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-violet-400 dark:focus:border-violet-500 cursor-pointer"
                >
                  <option v-for="p in TASK_PRIORITIES" :key="p" :value="p">{{ p }}</option>
                </select>
              </div>
            </div>

            <!-- Due Date + Assignee Row -->
            <div class="grid grid-cols-2 gap-4">
              <!-- Due Date -->
              <div class="space-y-1">
                <label for="form-due-date" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Due Date <span class="text-red-500">*</span>
                </label>
                <input
                  id="form-due-date"
                  v-model="form.dueDate"
                  type="date"
                  :class="[
                    'w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition cursor-pointer',
                    errors.dueDate
                      ? 'border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-500/10 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-violet-400 dark:focus:border-violet-500'
                  ]"
                />
                <p v-if="errors.dueDate" class="text-xs text-red-500 flex items-center gap-1">
                  {{ errors.dueDate }}
                </p>
              </div>

              <!-- Assignee -->
              <div class="space-y-1">
                <label for="form-assignee" class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Assignee</label>
                <select
                  id="form-assignee"
                  v-model="form.assigneeId"
                  class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-violet-400 dark:focus:border-violet-500 cursor-pointer"
                >
                  <option :value="null">Unassigned</option>
                  <option v-for="member in members" :key="member.id" :value="member.id">
                    {{ member.name }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-700">
              <button
                id="form-cancel-btn"
                type="button"
                @click="$emit('cancel')"
                class="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                id="form-submit-btn"
                type="submit"
                class="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-200 dark:shadow-none transition hover:scale-[1.02] active:scale-[0.98]"
              >
                {{ isEditing ? 'Save Changes' : 'Add Task' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { Task, TaskFormData } from '~/types/task'
import { TASK_STATUSES, TASK_PRIORITIES } from '~/types/task'
import type { User } from '~/types/auth'
import SvgoXMark from '~/assets/icons/x-mark.svg'

const props = defineProps<{
  isOpen: boolean
  editTask?: Task | null
  members?: User[]
}>()

const emit = defineEmits<{
  cancel: []
  submit: [data: TaskFormData]
}>()

const isEditing = computed(() => !!props.editTask)

const defaultForm = (): TaskFormData => ({
  title: '',
  description: '',
  status: 'To Do',
  priority: 'Medium',
  dueDate: '',
  assigneeId: null,
})

const form = ref<TaskFormData>(defaultForm())
const errors = ref<Partial<Record<keyof TaskFormData, string>>>({})

const validate = (): boolean => {
  const e: Partial<Record<keyof TaskFormData, string>> = {}

  if (!form.value.title.trim()) {
    e.title = 'Title is required.'
  }

  if (!form.value.dueDate) {
    e.dueDate = 'Due date is required.'
  }

  errors.value = e
  return Object.keys(e).length === 0
}

const handleSubmit = () => {
  if (!validate()) return
  emit('submit', { ...form.value })
}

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
          priority: props.editTask.priority || 'Medium',
          dueDate: props.editTask.due_date || props.editTask.dueDate || '',
          assigneeId: props.editTask.assignee_id || null,
        }
      } else {
        form.value = defaultForm()
      }
    }
  }
)
</script>
