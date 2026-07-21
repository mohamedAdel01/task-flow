<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
    <AppHeader @open-add="handleForm()" />

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <!-- Page Title -->
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{{ $t('My Tasks') }}</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
          <template v-if="!store.isLoading">
            {{ $t('Showing') }} <strong class="text-slate-700 dark:text-slate-300">{{ store.filteredCount }}</strong> {{ $t('of') }}
            <strong class="text-slate-700 dark:text-slate-300">{{ store.totalCount }}</strong> {{ $t('tasks') }}
          </template>
          <template v-else>{{ $t('Loading your tasks…') }}</template>
        </p>
      </div>

      <!-- Filters -->
      <TaskFilters class="mb-6" />

      <!-- Task List -->
      <TaskList @edit="handleForm" />
    </main>

    <!-- Add/Edit Modal -->
    <TaskForm
      :is-open="showForm"
      :edit-task="editingTask"
      @cancel="handleForm(null, false)"
      @submit="handleFormSubmit"
    />
  </div>
</template>

<script setup lang="ts">
// ==========================================
// Setup
// ==========================================
import { ref, onMounted, computed } from 'vue'
import type { Task, TaskFormData } from '~/types/task'
import { useTasksStore } from '~/stores/tasks'
import { useI18n } from 'vue-i18n'
import { useHead } from '#imports'

const store = useTasksStore()
const { t } = useI18n()

// ==========================================
// Data
// ==========================================
const showForm = ref(false)
const editingTask = ref<Task | null>(null)

// ==========================================
// Methods
// ==========================================
const handleForm = (task: Task | null = null, isOpen: boolean = true) => {
  editingTask.value = task && 'id' in task ? task : null
  showForm.value = isOpen
}

const handleFormSubmit = (data: TaskFormData) => {
  if (editingTask.value) store.updateTask(editingTask.value.id, data)
  else store.addTask(data)
  
  handleForm(null, false)
}

// ==========================================
// Hooks
// ==========================================
onMounted(() => {
  store.fetchTasks()
})

// ==========================================
// Head
// ==========================================
useHead(computed(() => ({
  title: `${t('My Tasks')} — ${t('TaskFlow')}`,
  meta: [
    { name: 'description', content: 'Manage your tasks with TaskFlow — add, edit, filter, and track progress.' },
  ],
})))
</script>
