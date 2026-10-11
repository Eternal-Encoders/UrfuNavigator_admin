export function readRuntimeValue(
  runtimeValue: string | undefined,
  builtValue: string | undefined,
): string | undefined {
  const runtime = runtimeValue?.trim()
  if (runtime) {
    return runtime
  }

  const built = builtValue?.trim()
  return built || undefined
}
