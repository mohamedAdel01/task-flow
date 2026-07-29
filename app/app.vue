<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
// ==========================================
// Setup
// ==========================================
import { useI18n } from 'vue-i18n'
import { useHead } from '#imports'
import { computed } from 'vue'

const { locale } = useI18n()

// ==========================================
// Data
// ==========================================
const documentDirection = computed(() => locale.value === 'ar' ? 'rtl' : 'ltr')

// ==========================================
// Hooks
// ==========================================
useHead(() => ({
  htmlAttrs: {
    lang: locale.value,
    dir: documentDirection.value
  }
}))
</script>
