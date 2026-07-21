<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" @click="$emit('cancel')"></div>

    <!-- Modal Content -->
    <div class="relative w-full max-w-sm transform overflow-hidden rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-xl transition-all text-center border border-transparent dark:border-slate-700">
      <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-500/20">
        <SvgoTrash filled class="h-7 w-7 text-red-500" />
      </div>
      <h3 class="mb-2 text-lg font-bold text-slate-900 dark:text-white">{{ $t('Delete this task?') }}</h3>
      <p class="mb-6 text-sm text-slate-500 dark:text-slate-400">{{ $t('Are you sure you want to delete this task?') }}</p>
      
      <div class="flex gap-3 justify-center">
        <button
          @click="$emit('cancel')"
          class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition flex-1"
        >
          {{ $t('Cancel') }}
        </button>
        <button
          @click="$emit('confirm')"
          class="rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-red-600 flex-1"
        >
          {{ $t('Delete') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import SvgoTrash from '~/assets/icons/trash.svg'

defineProps<{ isOpen: boolean }>()
defineEmits<{ cancel: []; confirm: [] }>()
</script>
