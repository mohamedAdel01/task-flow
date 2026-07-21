<template>
  <div>
    <!-- Loading Skeletons -->
    <div v-if="store.isLoading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <TaskSkeleton v-for="i in 6" :key="i" />
    </div>

    <!-- Error State -->
    <TaskError v-else-if="store.error" />

    <!-- Empty State -->
    <TaskEmpty v-else-if="store.filteredTasks.length === 0" />

    <!-- Task Grid -->
    <TransitionGroup
      v-else
      tag="div"
      name="task-list"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <TaskCard
        v-for="task in store.filteredTasks"
        :key="task.id"
        :task="task"
        @edit="$emit('edit', $event)"
      />
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
// ==========================================
// Setup
// ==========================================
import type { Task } from '~/types/task'
import { useTasksStore } from '~/stores/tasks'

defineEmits<{ edit: [task: Task] }>()

const store = useTasksStore()

</script>

<style scoped>
.task-list-enter-active {
  transition: all 0.25s ease;
}
.task-list-leave-active {
  transition: all 0.2s ease;
  position: absolute;
}
.task-list-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}
.task-list-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
.task-list-move {
  transition: transform 0.25s ease;
}
</style>
