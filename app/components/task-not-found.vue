<template>
  <div class="flex flex-col items-center justify-center gap-4 py-24 text-center">
    <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
      <SvgoDocumentSearch filled class="h-8 w-8 text-slate-400 dark:text-slate-500" />
    </div>
    <p class="font-semibold text-slate-700 dark:text-slate-300">{{ $t('Task not found') }}</p>
    <NuxtLink
      to="/"
      class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-700 transition"
    >
      {{ $t('Go back') }}
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import SvgoDocumentSearch from '~/assets/icons/document-search.svg'
</script>
