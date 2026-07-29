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
              <h2 class="text-base font-bold text-slate-900 dark:text-white">Task Activity Audit Log</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ task?.title }}</p>
            </div>
            <button
              @click="$emit('close')"
              class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            >
              <SvgoXMark filled class="h-5 w-5" />
            </button>
          </div>

          <div class="p-6">
            <div v-if="!task?.auditLogs || task.auditLogs.length === 0" class="text-center py-8 text-sm text-slate-400">
              No status changes recorded for this task yet.
            </div>

            <div v-else class="space-y-4 max-h-80 overflow-y-auto pr-1">
              <div
                v-for="log in task.auditLogs"
                :key="log.id"
                class="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/60 text-xs"
              >
                <div class="h-7 w-7 rounded-full bg-violet-100 text-violet-700 font-bold flex items-center justify-center flex-shrink-0">
                  {{ (log.user_name || 'U').charAt(0).toUpperCase() }}
                </div>
                <div class="flex-1">
                  <p class="font-semibold text-slate-800 dark:text-slate-200">
                    {{ log.user_name || 'System User' }} changed status
                  </p>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">
                      {{ log.old_status }}
                    </span>
                    <span>&rarr;</span>
                    <span class="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-bold">
                      {{ log.new_status }}
                    </span>
                  </div>
                  <p class="text-[10px] text-slate-400 mt-1">
                    {{ new Date(log.changed_at).toLocaleString() }}
                  </p>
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
import type { Task } from '~/types/task'
import SvgoXMark from '~/assets/icons/x-mark.svg'

defineProps<{
  isOpen: boolean
  task: Task | null
}>()

defineEmits<{ close: [] }>()
</script>
