/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly API_BASE?: string
  readonly DEFAULT_API_PATH?: string
  readonly ARGON2_ITERATIONS?: string
  readonly ARGON2_MEMORY_KIB?: string
  readonly ARGON2_PARALLELISM?: string
  readonly ARGON2_HASH_LENGTH?: string
  readonly ARGON2_SALT_LENGTH?: string
}

interface AppRuntimeConfig {
  API_BASE?: string
  DEFAULT_API_PATH?: string
  ARGON2_ITERATIONS?: string
  ARGON2_MEMORY_KIB?: string
  ARGON2_PARALLELISM?: string
  ARGON2_HASH_LENGTH?: string
  ARGON2_SALT_LENGTH?: string
}

interface Window {
  __APP_CONFIG__?: AppRuntimeConfig
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
