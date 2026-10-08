import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'

import '@/entities/building'
import '@/entities/color-schema'
import '@/entities/floor'
import '@/entities/graph-point'
import '@/entities/icon'
import '@/entities/room'
import '@/entities/service'
import '@/entities/user'
import { authApi, authSlice } from '@/features/auth'
import { apiSlice } from '@/shared/api'

import { listenerMiddleware } from './listener'

const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(listenerMiddleware.middleware)
      .concat(authApi.middleware, apiSlice.middleware),
})

setupListeners(store.dispatch)

export default store

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store
