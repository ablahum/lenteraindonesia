/// <reference types="astro/client" />

// Type definitions untuk environment variables jika diperlukan
interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
