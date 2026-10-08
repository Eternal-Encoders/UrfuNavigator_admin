import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import type { UserRole } from '@/entities/user'
import runtimeConfig from '@/shared/lib/config'

import type { AuthUser, LoginCredentials, LoginResponse } from '../model/types'

function normalizeLoginResponse(data: unknown): LoginResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid login response')
  }

  const record = data as Record<string, unknown>
  const accessToken = typeof record.token === 'string' ? record.token : ''

  if (!accessToken) {
    throw new Error('Login response did not include a token')
  }

  const user: AuthUser | null =
    typeof record.login === 'string' && typeof record.role === 'string'
      ? {
          login: record.login,
          role: record.role as UserRole,
        }
      : null

  return {
    accessToken,
    tokenType: 'Bearer',
    expiresAt: typeof record.expiresAt === 'string' ? record.expiresAt : undefined,
    user,
  }
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${runtimeConfig.apiBase}/api`,
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginCredentials>({
      query: (credentials) => ({
        url: 'login',
        method: 'POST',
        body: {
          login: credentials.login,
          password: credentials.password,
        },
      }),
      transformResponse: normalizeLoginResponse,
    }),
  }),
})

export const { useLoginMutation } = authApi
