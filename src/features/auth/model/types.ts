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
  user: AuthUser | null
}

export const AUTH_STORAGE_KEY = 'urfunavigator_admin_auth'
