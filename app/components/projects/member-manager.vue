<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
      >
        <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" @click="$emit('close')"></div>

        <div class="relative w-full max-w-lg rounded-2xl bg-white dark:bg-slate-800 shadow-2xl ring-1 ring-slate-200 dark:ring-slate-700 overflow-hidden">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
            <div>
              <h2 class="text-base font-bold text-slate-900 dark:text-white">Manage Project Members</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ project?.name }}</p>
            </div>
            <button
              @click="$emit('close')"
              class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            >
              <SvgoXMark filled class="h-5 w-5" />
            </button>
          </div>

          <div class="p-6 space-y-6">
            <!-- Add Member Dropdown -->
            <div class="space-y-2">
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Add Team Member</label>
              <div class="flex gap-2">
                <select
                  v-model="selectedUserId"
                  class="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-violet-500"
                >
                  <option value="" disabled>Select a user to add...</option>
                  <option
                    v-for="user in availableUsers"
                    :key="user.id"
                    :value="user.id"
                  >
                    {{ user.name }} ({{ user.email }}) - {{ user.role }}
                  </option>
                </select>
                <button
                  @click="handleAdd"
                  :disabled="!selectedUserId"
                  class="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 hover:bg-violet-700 transition"
                >
                  Add
                </button>
              </div>
            </div>

            <!-- Current Members List -->
            <div>
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
                Current Members ({{ currentMembers.length }})
              </h3>
              <div class="divide-y divide-slate-100 dark:divide-slate-700/60 max-h-60 overflow-y-auto border border-slate-100 dark:border-slate-700 rounded-xl">
                <div
                  v-for="member in currentMembers"
                  :key="member.id"
                  class="flex items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/40"
                >
                  <div class="flex items-center gap-3">
                    <div class="h-8 w-8 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 flex items-center justify-center font-bold text-xs">
                      {{ member.name.charAt(0).toUpperCase() }}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-tight">{{ member.name }}</p>
                      <p class="text-xs text-slate-400 leading-tight">{{ member.email }}</p>
                    </div>
                  </div>

                  <div class="flex items-center gap-2">
                    <span
                      :class="[
                        'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border',
                        member.role === 'admin'
                          ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/60'
                          : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                      ]"
                    >
                      {{ member.role }}
                    </span>
                    <button
                      v-if="member.id !== project?.owner_id"
                      @click="handleRemove(member.id)"
                      class="text-rose-500 hover:text-rose-700 p-1 transition"
                      title="Remove Member"
                    >
                      <SvgoTrash filled class="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Project } from '~/types/project'
import type { User } from '~/types/auth'
import { useProjectsStore } from '~/stores/projects'
import SvgoXMark from '~/assets/icons/x-mark.svg'
import SvgoTrash from '~/assets/icons/trash.svg'

const props = defineProps<{
  isOpen: boolean
  project: Project | null
}>()

const emit = defineEmits<{ close: [] }>()

const projectsStore = useProjectsStore()
const selectedUserId = ref('')

onMounted(() => {
  projectsStore.fetchUsers()
})

const currentMembers = computed<User[]>(() => props.project?.members || [])

const availableUsers = computed(() => {
  const memberIds = currentMembers.value.map(m => m.id)
  return projectsStore.allUsers.filter(u => !memberIds.includes(u.id))
})

const handleAdd = async () => {
  if (!props.project || !selectedUserId.value) return
  await projectsStore.addMember(props.project.id, selectedUserId.value)
  selectedUserId.value = ''
}

const handleRemove = async (userId: string) => {
  if (!props.project) return
  await projectsStore.removeMember(props.project.id, userId)
}
</script>
