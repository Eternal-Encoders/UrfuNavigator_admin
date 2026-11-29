import type { UserRole } from '@/entities/user'

export interface LoginCredentials {
  login: string
  password: string
}

export interface AuthUser {
  login: string
  role: UserRole
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresAt?: string
  user: AuthUser | null
}

export interface AuthState {
  token: string | null
  tokenType: string
  expiresAt: string | null
  user: AuthUser | null
}

export const AUTH_STORAGE_KEY = 'urfunavigator_admin_auth'

export function isAuthExpired(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) {
    return false
  }

  const expiresMs = Date.parse(expiresAt)
  if (!Number.isFinite(expiresMs)) {
    return false
  }

  return expiresMs <= Date.now()
}
