import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import {
  AUTH_STORAGE_KEY,
  type AuthState,
  type AuthUser,
  type LoginResponse,
} from './types'

function readStoredAuth(): Pick<AuthState, 'token' | 'tokenType' | 'user'> {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) {
      return { token: null, tokenType: 'Bearer', user: null }
    }

    const parsed = JSON.parse(raw) as Partial<AuthState>
    return {
      token: parsed.token ?? null,
      tokenType: parsed.tokenType ?? 'Bearer',
      user: parsed.user ?? null,
    }
  } catch {
    return { token: null, tokenType: 'Bearer', user: null }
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
      user: state.user,
    }),
  )
}

const storedAuth = readStoredAuth()

const initialState: AuthState = {
  token: storedAuth.token,
  tokenType: storedAuth.tokenType,
  user: storedAuth.user,
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<LoginResponse>) => {
      state.token = action.payload.accessToken
      state.tokenType = action.payload.tokenType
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
      state.user = null
      persistAuth(state)
    },
  },
  selectors: {
    selectToken: (state) => state.token,
    selectTokenType: (state) => state.tokenType,
    selectCurrentUser: (state) => state.user,
    selectIsAuthenticated: (state) => Boolean(state.token),
  },
})

export const { setCredentials, setUser, logout } = authSlice.actions
export const {
  selectToken,
  selectTokenType,
  selectCurrentUser,
  selectIsAuthenticated,
} = authSlice.selectors
