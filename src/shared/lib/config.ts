import { readRuntimeValue } from './runtime-env'

interface RuntimeConfig {
  apiBase: string
  adminApiPath: string
}

const envApiBase = readRuntimeValue(window.__APP_CONFIG__?.API_BASE, import.meta.env.API_BASE)
const envAdminApiPath = readRuntimeValue(
  window.__APP_CONFIG__?.DEFAULT_API_PATH,
  import.meta.env.DEFAULT_API_PATH,
)

const runtimeConfig: RuntimeConfig = {
  apiBase: envApiBase ?? 'http://127.0.0.1:5000',
  adminApiPath: envAdminApiPath ?? 'admin_api',
}

export function getAdminApiUrl(path = ''): string {
  const base = `${runtimeConfig.apiBase}/${runtimeConfig.adminApiPath}`
  return path ? `${base}/${path.replace(/^\//, '')}` : base
}

/** Public auth route. Admin data uses `getAdminApiUrl`. */
export function getLoginApiUrl(): string {
  return `${runtimeConfig.apiBase}/api/login`
}

export default runtimeConfig
