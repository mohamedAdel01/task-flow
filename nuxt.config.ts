// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/color-mode',
    '@nuxtjs/i18n',
    'nuxt-svgo'
  ],
  colorMode: {
    classSuffix: ''
  },
  tailwindcss: {
    config: {
      darkMode: 'class',
      content: [
        'app/components/**/*.{vue,js,ts}',
        'app/layouts/**/*.vue',
        'app/pages/**/*.vue',
        'app/plugins/**/*.{js,ts}',
        'app/app.{js,ts,vue}',
        'app/types/**/*.ts'
      ]
    }
  },
  i18n: {
    locales: [
      { code: 'en', language: 'en-US', dir: 'ltr', file: 'en.json' },
      { code: 'ar', language: 'ar-EG', dir: 'rtl', file: 'ar.json' }
    ],
    defaultLocale: 'en',
    strategy: 'no_prefix',
    langDir: 'lang'
  },
  nitro: {
    routeRules: {
      '/api/**': { proxy: 'http://localhost:3001/api/**' }
    }
  }
})
