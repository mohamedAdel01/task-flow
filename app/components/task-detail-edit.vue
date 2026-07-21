<template>
  <div class="rounded-2xl border border-violet-200 dark:border-violet-800 bg-white dark:bg-slate-800 p-6 shadow-lg space-y-5">
    <h2 class="text-base font-bold text-slate-900 dark:text-white">{{ $t('Editing Task') }}</h2>

    <div class="space-y-1.5">
      <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">{{ $t('Title') }} <span class="text-red-500">*</span></label>
      <input
        id="detail-edit-title"
        v-model="editForm.title"
        type="text"
        :class="['w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition dark:bg-slate-900 dark:text-slate-100',
          editErrors.title ? 'border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-500/10' : 'border-slate-200 dark:border-slate-700 focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20']"
      />
      <p v-if="editErrors.title" class="text-xs text-red-500">{{ editErrors.title }}</p>
    </div>

    <div class="space-y-1.5">
      <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">{{ $t('Description') }}</label>
      <textarea
        id="detail-edit-description"
        v-model="editForm.description"
        rows="4"
        class="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent dark:bg-slate-900 px-3.5 py-2.5 text-sm dark:text-slate-100 outline-none transition focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20"
      ></textarea>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">{{ $t('Status') }}</label>
        <select
          id="detail-edit-status"
          v-model="editForm.status"
          class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent dark:bg-slate-900 px-3.5 py-2.5 text-sm dark:text-slate-100 outline-none transition focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20"
        >
          <option v-for="s in TASK_STATUSES" :key="s" :value="s">{{ $t(s) }}</option>
        </select>
      </div>
      <div class="space-y-1.5">
        <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">{{ $t('Due Date') }} <span class="text-red-500">*</span></label>
        <input
          id="detail-edit-due-date"
          v-model="editForm.dueDate"
          type="date"
          :class="['w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition dark:bg-slate-900 dark:text-slate-100',
            editErrors.dueDate ? 'border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-500/10' : 'border-slate-200 dark:border-slate-700 focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:focus:ring-violet-500/20']"
        />
        <p v-if="editErrors.dueDate" class="text-xs text-red-500">{{ editErrors.dueDate }}</p>
      </div>
    </div>

    <div class="flex justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-700">
      <button
        id="detail-cancel-edit-btn"
        @click="$emit('cancel')"
        class="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
      >
        {{ $t('Cancel') }}
      </button>
      <button
        id="detail-save-btn"
        @click="saveEdit"
        class="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg"
      >
        {{ $t('Save Changes') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Task, TaskFormData } from '~/types/task'
import { TASK_STATUSES } from '~/types/task'

const props = defineProps<{ task: Task }>()
const emit = defineEmits<{ cancel: []; save: [data: TaskFormData] }>()

const { t } = useI18n()

const editForm = ref<TaskFormData>({
  title: props.task.title,
  description: props.task.description,
  status: props.task.status,
  dueDate: props.task.dueDate,
})
const editErrors = ref<Partial<Record<keyof TaskFormData, string>>>({})

const saveEdit = () => {
  const e: Partial<Record<keyof TaskFormData, string>> = {}
  if (!editForm.value.title.trim()) e.title = t('Title is required.')
  if (!editForm.value.dueDate) e.dueDate = t('Due date is required.')
  editErrors.value = e
  if (Object.keys(e).length > 0) return

  emit('save', { ...editForm.value })
}
</script>
