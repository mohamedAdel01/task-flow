<template>
  <header class="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
    <div class="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
      <NuxtLink
        to="/"
        class="flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition"
      >
        <SvgoChevronLeft filled :class="['h-4 w-4 transition-transform', locale === 'ar' ? 'rotate-180' : '']" />
        {{ $t('Back to Tasks') }}
      </NuxtLink>
      <span class="text-slate-300 dark:text-slate-600">/</span>
      <span class="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{{ title || $t('Task Detail') }}</span>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import SvgoChevronLeft from '~/assets/icons/chevron-left.svg'

defineProps<{ title?: string }>()
const { locale } = useI18n()
</script>
