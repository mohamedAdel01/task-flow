<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
      >
        <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" @click="$emit('cancel')"></div>

        <div class="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-800 shadow-2xl ring-1 ring-slate-200 dark:ring-slate-700 overflow-hidden">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
            <h2 class="text-base font-bold text-slate-900 dark:text-white">
              {{ isEditing ? 'Edit Project' : 'Create New Project' }}
            </h2>
            <button
              @click="$emit('cancel')"
              class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            >
              <SvgoXMark filled class="h-5 w-5" />
            </button>
          </div>

          <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Project Name <span class="text-rose-500">*</span></label>
              <input
                v-model="form.name"
                type="text"
                required
                placeholder="Mobile App Redesign"
                class="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>

            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Description</label>
              <textarea
                v-model="form.description"
                rows="3"
                placeholder="Brief summary of project scope..."
                class="mt-1 w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              ></textarea>
            </div>

            <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                @click="$emit('cancel')"
                class="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02]"
              >
                {{ isEditing ? 'Save Changes' : 'Create Project' }}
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
import type { Project, ProjectFormData } from '~/types/project'
import SvgoXMark from '~/assets/icons/x-mark.svg'

const props = defineProps<{
  isOpen: boolean
  editProject?: Project | null
}>()

const emit = defineEmits<{
  cancel: []
  submit: [data: ProjectFormData]
}>()

const isEditing = computed(() => !!props.editProject)

const form = ref<ProjectFormData>({
  name: '',
  description: '',
})

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      if (props.editProject) {
        form.value = {
          name: props.editProject.name,
          description: props.editProject.description || '',
        }
      } else {
        form.value = { name: '', description: '' }
      }
    }
  }
)

const handleSubmit = () => {
  if (!form.value.name.trim()) return
  emit('submit', { ...form.value })
}
</script>
