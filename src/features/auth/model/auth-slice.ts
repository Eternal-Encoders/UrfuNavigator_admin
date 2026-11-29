import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import {
  AUTH_STORAGE_KEY,
  isAuthExpired,
  type AuthState,
  type AuthUser,
  type LoginResponse,
} from './types'

function readStoredAuth(): Pick<AuthState, 'token' | 'tokenType' | 'expiresAt' | 'user'> {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) {
      return { token: null, tokenType: 'Bearer', expiresAt: null, user: null }
    }

    const parsed = JSON.parse(raw) as Partial<AuthState>
    const expiresAt = parsed.expiresAt ?? null
    if (isAuthExpired(expiresAt)) {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      return { token: null, tokenType: 'Bearer', expiresAt: null, user: null }
    }

    return {
      token: parsed.token ?? null,
      tokenType: parsed.tokenType ?? 'Bearer',
      expiresAt,
      user: parsed.user ?? null,
    }
  } catch {
    return { token: null, tokenType: 'Bearer', expiresAt: null, user: null }
  }
}

function persistAuth(state: AuthState) {
  if (!state.token) {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    return
  }

  localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({
      token: state.token,
      tokenType: state.tokenType,
      expiresAt: state.expiresAt,
      user: state.user,
    }),
  )
}

const storedAuth = readStoredAuth()

const initialState: AuthState = {
  token: storedAuth.token,
  tokenType: storedAuth.tokenType,
  expiresAt: storedAuth.expiresAt,
  user: storedAuth.user,
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<LoginResponse>) => {
      state.token = action.payload.accessToken
      state.tokenType = action.payload.tokenType
      state.expiresAt = action.payload.expiresAt ?? null
      state.user = action.payload.user
      persistAuth(state)
    },
    setUser: (state, action: PayloadAction<AuthUser | null>) => {
      state.user = action.payload
      persistAuth(state)
    },
    logout: (state) => {
      state.token = null
      state.tokenType = 'Bearer'
      state.expiresAt = null
      state.user = null
      persistAuth(state)
    },
  },
  selectors: {
    selectToken: (state) => state.token,
    selectTokenType: (state) => state.tokenType,
    selectCurrentUser: (state) => state.user,
    selectIsAuthenticated: (state) =>
      Boolean(state.token) && !isAuthExpired(state.expiresAt),
  },
})

export const { setCredentials, setUser, logout } = authSlice.actions
export const {
  selectToken,
  selectTokenType,
  selectCurrentUser,
  selectIsAuthenticated,
} = authSlice.selectors
