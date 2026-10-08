export function isQueryPending(
  isLoading: boolean,
  isFetching: boolean,
  data: unknown,
): boolean {
  return isLoading || (isFetching && data === undefined)
}
