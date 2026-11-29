import type {
  FetchArgs,
  FetchBaseQueryError,
  QueryReturnValue,
} from '@reduxjs/toolkit/query'

type IdQueryResult = QueryReturnValue<unknown, FetchBaseQueryError, {}>
type IdQuery = (arg: string | FetchArgs) => IdQueryResult | PromiseLike<IdQueryResult>

function isNotFound(error: FetchBaseQueryError): boolean {
  return error.status === 404
}

export async function fetchDocumentsByIds<T>(
  ids: string[],
  resourcePath: string,
  baseQuery: IdQuery,
): Promise<{ data: T[] } | { error: FetchBaseQueryError }> {
  if (ids.length === 0) {
    return { data: [] }
  }

  const responses = await Promise.all(
    ids.map(async (id) => {
      const response = await baseQuery({ url: `${resourcePath}/${id}` })
      return { id, response }
    }),
  )

  const data: T[] = []
  for (const { response } of responses) {
    if (response.error) {
      if (isNotFound(response.error)) {
        continue
      }
      return { error: response.error }
    }

    data.push(response.data as T)
  }

  return { data }
}
