import { createApi } from '@reduxjs/toolkit/query/react'

import { baseQueryWithAuth } from './base-query'

export const apiTagTypes = [
  'Building',
  'ColorSchema',
  'Floor',
  'GraphPoint',
  'Icon',
  'Room',
  'Service',
  'User',
] as const

export type ApiTagType = (typeof apiTagTypes)[number]

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: [...apiTagTypes],
  endpoints: () => ({}),
})
