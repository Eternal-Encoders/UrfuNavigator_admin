import type {
  FetchArgs,
  FetchBaseQueryError,
  QueryReturnValue,
} from '@reduxjs/toolkit/query'

type IdQueryResult = QueryReturnValue<unknown, FetchBaseQueryError, {}>
type IdQuery = (arg: string | FetchArgs) => IdQueryResult | PromiseLike<IdQueryResult>

export async function fetchDocumentsByIds<T>(
  ids: string[],
  resourcePath: string,
  baseQuery: IdQuery,
): Promise<{ data: T[] } | { error: FetchBaseQueryError }> {
  if (ids.length === 0) {
    return { data: [] }
  }

  const responses = await Promise.all(
    ids.map((id) => baseQuery({ url: `${resourcePath}/${id}` })),
  )

  const failed = responses.find((response) => response.error)
  if (failed?.error) {
    return { error: failed.error }
  }

  return {
    data: responses.map((response) => response.data as T),
  }
}
