import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query'

import runtimeConfig from '@/shared/lib/config'

type AuthSnapshot = {
  token: string | null
  tokenType: string
}

type QueryState = {
  auth: AuthSnapshot
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${runtimeConfig.apiBase}/${runtimeConfig.adminApiPath}`,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as QueryState
    const token = state.auth.token
    const tokenType = state.auth.tokenType || 'Bearer'

    if (token) {
      headers.set('authorization', `${tokenType} ${token}`)
    }

    return headers
  },
})

export const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions)

  if (result.error?.status === 401) {
    // String action avoids shared → features import cycle; matches authSlice.name.
    api.dispatch({ type: 'auth/logout' })
  }

  return result
}
