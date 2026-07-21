<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
    <TaskDetailHeader :title="task?.title" />

    <main class="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <TaskDetailSkeleton v-if="store.isLoading" />
      <TaskNotFound v-else-if="!task" />
      <template v-else>
        <TaskDetailView
          v-if="!isEditing"
          :task="task"
          @edit="isEditing = true"
          @delete="showDeleteModal = true"
        />
        <TaskDetailEdit
          v-else
          :task="task"
          @cancel="isEditing = false"
          @save="handleSave"
        />
      </template>
    </main>

    <TaskDeleteModal
      :is-open="showDeleteModal"
      @cancel="showDeleteModal = false"
      @confirm="handleConfirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTasksStore } from '~/stores/tasks'
import type { TaskFormData } from '~/types/task'
import { useI18n } from 'vue-i18n'
import { useHead } from '#imports'

const route = useRoute()
const router = useRouter()
const store = useTasksStore()
const { t } = useI18n()

const taskId = computed(() => route.params.id as string)
const task = computed(() => store.getTaskById(taskId.value))

const isEditing = ref(false)
const showDeleteModal = ref(false)

const handleSave = (data: TaskFormData) => {
  store.updateTask(taskId.value, data)
  isEditing.value = false
}

const handleConfirmDelete = () => {
  store.deleteTask(taskId.value)
  router.push('/')
}

useHead(computed(() => ({
  title: task.value ? `${task.value.title} — ${t('TaskFlow')}` : `${t('Task not found')} — ${t('TaskFlow')}`,
  meta: [{ name: 'description', content: task.value?.description || '' }],
})))
</script>
