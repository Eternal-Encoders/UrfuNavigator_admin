import { apiSlice } from '@/shared/api'

import type { IconUrl } from '../model/types'

export const iconApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getIcon: builder.query<IconUrl, string>({
      query: (icon) => `icons/${encodeURIComponent(icon)}`,
      providesTags: (_result, _error, icon) => [{ type: 'Icon', id: icon }],
      keepUnusedDataFor: 300,
    }),
  }),
})

export const { useGetIconQuery } = iconApi
