<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
    <AppHeader />

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <!-- Header banner -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Projects Dashboard
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your team projects and track progress across workspaces.
          </p>
        </div>

        <!-- Admin Action: Create Project -->
        <button
          v-if="authStore.isAdmin"
          @click="showCreateModal = true"
          class="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-200 dark:shadow-none transition hover:scale-[1.02] active:scale-[0.98]"
        >
          <SvgoPlus filled class="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      <!-- Loading skeleton -->
      <div v-if="projectsStore.isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="i in 3" :key="i" class="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
      </div>

      <!-- Empty state -->
      <div
        v-else-if="projectsStore.projects.length === 0"
        class="rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 p-12 text-center"
      >
        <div class="h-16 w-16 mx-auto rounded-full bg-violet-50 dark:bg-violet-950/40 text-violet-600 flex items-center justify-center mb-4">
          <SvgoClipboard filled class="h-8 w-8" />
        </div>
        <h3 class="text-lg font-bold text-slate-900 dark:text-white">No Projects Available</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-6">
          {{ authStore.isAdmin ? 'Get started by creating your first project for the team.' : 'You have not been added to any projects yet. Contact an Admin.' }}
        </p>
        <button
          v-if="authStore.isAdmin"
          @click="showCreateModal = true"
          class="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition"
        >
          <SvgoPlus filled class="h-4 w-4" />
          Create First Project
        </button>
      </div>

      <!-- Projects Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="project in projectsStore.projects"
          :key="project.id"
          @click="navigateTo(`/projects/${project.id}`)"
          class="group cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 p-6 shadow-sm hover:shadow-xl hover:border-violet-300 dark:hover:border-violet-500/40 transition duration-200 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between mb-3">
              <span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-800/50">
                <span class="h-1.5 w-1.5 rounded-full bg-violet-500"></span>
                Active Project
              </span>

              <!-- Admin controls dropdown/delete -->
              <button
                v-if="authStore.isAdmin"
                @click.stop="handleDelete(project.id)"
                class="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition p-1"
                title="Delete Project"
              >
                <SvgoTrash filled class="h-4 w-4" />
              </button>
            </div>

            <h3 class="text-lg font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition">
              {{ project.name }}
            </h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
              {{ project.description || 'No description provided.' }}
            </p>
          </div>

          <div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
            <div class="flex items-center gap-1.5">
              <span>👥</span>
              <span><strong>{{ project.member_count || 1 }}</strong> members</span>
            </div>
            <div class="text-violet-600 dark:text-violet-400 font-semibold group-hover:translate-x-1 transition duration-200">
              View Tasks &rarr;
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Create Project Modal -->
    <ProjectsProjectForm
      :is-open="showCreateModal"
      @cancel="showCreateModal = false"
      @submit="handleCreateSubmit"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useProjectsStore } from '~/stores/projects'
import type { ProjectFormData } from '~/types/project'
import SvgoPlus from '~/assets/icons/plus.svg'
import SvgoTrash from '~/assets/icons/trash.svg'
import SvgoClipboard from '~/assets/icons/clipboard.svg'

const authStore = useAuthStore()
const projectsStore = useProjectsStore()

const showCreateModal = ref(false)

onMounted(() => {
  projectsStore.fetchProjects()
})

const handleCreateSubmit = async (data: ProjectFormData) => {
  const proj = await projectsStore.createProject(data)
  if (proj) {
    showCreateModal.value = false
  }
}

const handleDelete = async (id: string) => {
  if (confirm('Are you sure you want to delete this project? All associated tasks will be removed.')) {
    await projectsStore.deleteProject(id)
  }
}
</script>
