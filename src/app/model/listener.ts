import { addListener, createListenerMiddleware } from '@reduxjs/toolkit'

import { authApi, logout, setCredentials } from '@/features/auth'
import { apiSlice } from '@/shared/api'

import type { AppDispatch, RootState } from './store'

export const listenerMiddleware = createListenerMiddleware()

export const startAppListening = listenerMiddleware.startListening.withTypes<
  RootState,
  AppDispatch
>()

export const addAppListener = addListener.withTypes<RootState, AppDispatch>()

startAppListening({
  matcher: authApi.endpoints.login.matchFulfilled,
  effect: (action, listenerApi) => {
    listenerApi.dispatch(setCredentials(action.payload))
  },
})

startAppListening({
  matcher: logout.match,
  effect: (_action, listenerApi) => {
    listenerApi.dispatch(apiSlice.util.resetApiState())
  },
})
