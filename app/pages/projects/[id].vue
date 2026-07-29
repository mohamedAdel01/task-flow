<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
    <AppHeader :show-add-button="true" @open-add="openTaskForm(null)" />

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <!-- Project Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div class="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
            <NuxtLink to="/projects" class="hover:text-violet-600 dark:hover:text-violet-400">Projects</NuxtLink>
            <span>&gt;</span>
            <span class="text-slate-700 dark:text-slate-300 font-bold">{{ project?.name || 'Project Board' }}</span>
          </div>
          <h1 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {{ project?.name || 'Loading Project...' }}
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5 max-w-2xl">
            {{ project?.description || 'Manage tasks, assign team members, and track status.' }}
          </p>
        </div>

        <div class="flex items-center gap-3">
          <!-- Admin: Manage Members -->
          <button
            v-if="authStore.isAdmin"
            @click="showMembersModal = true"
            class="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            <span>👥</span>
            <span>Members ({{ project?.members?.length || 1 }})</span>
          </button>

          <!-- View Mode Toggle: Kanban vs Table -->
          <div class="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1">
            <button
              @click="viewMode = 'kanban'"
              :class="[
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition',
                viewMode === 'kanban'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              ]"
            >
              📋 Kanban
            </button>
            <button
              @click="viewMode = 'table'"
              :class="[
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition',
                viewMode === 'table'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              ]"
            >
              📑 List Table
            </button>
          </div>
        </div>
      </div>

      <!-- Filters Bar -->
      <div class="mb-6 rounded-2xl bg-white dark:bg-slate-800 p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <!-- Search -->
        <div class="relative flex-1">
          <input
            v-model="searchInput"
            @input="handleSearch"
            type="text"
            placeholder="Filter tasks by title or keyword..."
            class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-violet-500"
          />
        </div>

        <!-- Filter Selects -->
        <div class="flex flex-wrap items-center gap-3">
          <!-- Status Filter -->
          <select
            v-model="selectedStatus"
            @change="applyFilters"
            class="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>

          <!-- Priority Filter -->
          <select
            v-model="selectedPriority"
            @change="applyFilters"
            class="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>

          <!-- Assignee Filter -->
          <select
            v-model="selectedAssignee"
            @change="applyFilters"
            class="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 outline-none"
          >
            <option value="All">All Assignees</option>
            <option v-for="member in project?.members || []" :key="member.id" :value="member.id">
              {{ member.name }}
            </option>
          </select>
        </div>
      </div>

      <!-- KANBAN BOARD VIEW -->
      <div v-if="viewMode === 'kanban'" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          v-for="col in columns"
          :key="col.status"
          class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/40 p-4 flex flex-col min-h-[500px]"
        >
          <!-- Column Header -->
          <div class="flex items-center justify-between mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
            <div class="flex items-center gap-2">
              <span :class="['h-2.5 w-2.5 rounded-full', col.color]"></span>
              <h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">{{ col.title }}</h3>
              <span class="rounded-full bg-slate-200 dark:bg-slate-700 px-2 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                {{ tasksStore.tasksByStatus[col.status].length }}
              </span>
            </div>
            <button
              @click="openTaskFormWithStatus(col.status)"
              class="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white transition"
              title="Add task in this column"
            >
              <SvgoPlus filled class="h-4 w-4" />
            </button>
          </div>

          <!-- Task Cards in Column -->
          <div class="space-y-3 flex-1 overflow-y-auto">
            <div
              v-for="task in tasksStore.tasksByStatus[col.status]"
              :key="task.id"
              class="group rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm hover:shadow-md transition"
            >
              <div class="flex items-start justify-between gap-2 mb-2">
                <span :class="['text-[10px] font-bold uppercase px-2 py-0.5 rounded border', PRIORITY_CONFIG[task.priority]?.badge]">
                  {{ task.priority }} Priority
                </span>
                <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button @click="inspectAuditLog(task)" class="p-1 text-slate-400 hover:text-violet-500" title="Audit Log">
                    🕒
                  </button>
                  <button @click="openTaskForm(task)" class="p-1 text-slate-400 hover:text-violet-500" title="Edit Task">
                    <SvgoPencil filled class="h-3.5 w-3.5" />
                  </button>
                  <button @click="handleDeleteTask(task.id)" class="p-1 text-slate-400 hover:text-rose-500" title="Delete Task">
                    <SvgoTrash filled class="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <h4 class="text-sm font-bold text-slate-900 dark:text-white mb-1 leading-snug">{{ task.title }}</h4>
              <p v-if="task.description" class="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">{{ task.description }}</p>

              <!-- Footer: Status controls & Assignee -->
              <div class="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
                <div class="flex items-center gap-1">
                  <span>📅 {{ task.due_date || task.dueDate }}</span>
                </div>

                <!-- Move Status Quick Select -->
                <select
                  :value="task.status"
                  @change="e => handleStatusChange(task.id, (e.target as HTMLSelectElement).value as any)"
                  class="rounded bg-slate-50 dark:bg-slate-900 text-[10px] font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 outline-none cursor-pointer"
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>
            </div>

            <!-- Empty column placeholder -->
            <div v-if="tasksStore.tasksByStatus[col.status].length === 0" class="text-center py-10 text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
              No {{ col.title.toLowerCase() }} tasks
            </div>
          </div>
        </div>
      </div>

      <!-- LIST TABLE VIEW -->
      <div v-else class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 overflow-hidden shadow-sm">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-900 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th class="p-4">Title & Description</th>
              <th class="p-4">Status</th>
              <th class="p-4">Priority</th>
              <th class="p-4">Assignee</th>
              <th class="p-4">Due Date</th>
              <th class="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-700/60">
            <tr v-for="task in tasksStore.filteredTasks" :key="task.id" class="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition">
              <td class="p-4">
                <p class="font-bold text-slate-900 dark:text-white text-sm">{{ task.title }}</p>
                <p class="text-slate-400 line-clamp-1 mt-0.5">{{ task.description }}</p>
              </td>
              <td class="p-4">
                <select
                  :value="task.status"
                  @change="e => handleStatusChange(task.id, (e.target as HTMLSelectElement).value as any)"
                  class="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-semibold outline-none"
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </td>
              <td class="p-4">
                <span :class="['font-bold px-2 py-0.5 rounded border', PRIORITY_CONFIG[task.priority]?.badge]">
                  {{ task.priority }}
                </span>
              </td>
              <td class="p-4 text-slate-600 dark:text-slate-300 font-medium">
                {{ task.assignee_name || 'Unassigned' }}
              </td>
              <td class="p-4 text-slate-500">
                {{ task.due_date || task.dueDate }}
              </td>
              <td class="p-4 text-right space-x-2">
                <button @click="inspectAuditLog(task)" class="text-slate-400 hover:text-violet-500 p-1" title="Audit Log">🕒</button>
                <button @click="openTaskForm(task)" class="text-slate-400 hover:text-violet-500 p-1"><SvgoPencil filled class="h-4 w-4 inline" /></button>
                <button @click="handleDeleteTask(task.id)" class="text-slate-400 hover:text-rose-500 p-1"><SvgoTrash filled class="h-4 w-4 inline" /></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- Task Create / Edit Modal -->
    <TaskForm
      :is-open="showTaskForm"
      :edit-task="editingTask"
      :members="project?.members || []"
      @cancel="showTaskForm = false"
      @submit="handleTaskSubmit"
    />

    <!-- Member Manager Modal -->
    <ProjectsMemberManager
      :is-open="showMembersModal"
      :project="project"
      @close="showMembersModal = false"
    />

    <!-- Audit Log Modal -->
    <TaskAuditModal
      :is-open="showAuditModal"
      :task="auditTask"
      @close="showAuditModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '~/stores/auth'
import { useProjectsStore } from '~/stores/projects'
import { useTasksStore } from '~/stores/tasks'
import type { Task, TaskFormData, TaskStatus, FilterStatus, FilterPriority } from '~/types/task'
import { PRIORITY_CONFIG } from '~/types/task'
import SvgoPlus from '~/assets/icons/plus.svg'
import SvgoPencil from '~/assets/icons/pencil.svg'
import SvgoTrash from '~/assets/icons/trash.svg'

const route = useRoute()
const projectId = route.params.id as string

const authStore = useAuthStore()
const projectsStore = useProjectsStore()
const tasksStore = useTasksStore()

const viewMode = ref<'kanban' | 'table'>('kanban')
const showTaskForm = ref(false)
const showMembersModal = ref(false)
const showAuditModal = ref(false)
const editingTask = ref<Task | null>(null)
const auditTask = ref<Task | null>(null)

const searchInput = ref('')
const selectedStatus = ref<FilterStatus>('All')
const selectedPriority = ref<FilterPriority>('All')
const selectedAssignee = ref<string>('All')

const columns: { status: TaskStatus; title: string; color: string }[] = [
  { status: 'To Do', title: 'To Do', color: 'bg-amber-400' },
  { status: 'In Progress', title: 'In Progress', color: 'bg-blue-400' },
  { status: 'Done', title: 'Done', color: 'bg-emerald-400' },
]

const project = computed(() => projectsStore.currentProject)

onMounted(async () => {
  await projectsStore.fetchProjectById(projectId)
  await tasksStore.fetchTasks(projectId)
})

const applyFilters = () => {
  tasksStore.setFilter(selectedStatus.value)
  tasksStore.setPriorityFilter(selectedPriority.value)
  tasksStore.setAssigneeFilter(selectedAssignee.value)
}

const handleSearch = () => {
  tasksStore.setSearch(searchInput.value)
}

const openTaskForm = (task: Task | null = null) => {
  editingTask.value = task
  showTaskForm.value = true
}

const openTaskFormWithStatus = (status: TaskStatus) => {
  editingTask.value = null
  showTaskForm.value = true
}

const handleTaskSubmit = async (data: TaskFormData) => {
  if (editingTask.value) {
    await tasksStore.updateTask(projectId, editingTask.value.id, data)
  } else {
    await tasksStore.addTask(projectId, data)
  }
  showTaskForm.value = false
}

const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
  await tasksStore.updateTask(projectId, taskId, { status: newStatus })
}

const handleDeleteTask = async (id: string) => {
  if (confirm('Are you sure you want to delete this task?')) {
    await tasksStore.deleteTask(projectId, id)
  }
}

const inspectAuditLog = async (task: Task) => {
  const fullTask = await tasksStore.fetchTaskById(projectId, task.id)
  auditTask.value = fullTask || task
  showAuditModal.value = true
}
</script>
