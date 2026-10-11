import { readRuntimeValue } from '@/shared/lib'

export interface Argon2Config {
  /** Go: timeCost */
  iterations: number
  /** Go: memoryCost (KiB) */
  memorySizeKiB: number
  /** Go: parallelism */
  parallelism: number
  /** Go: hashLen (bytes) */
  hashLength: number
  /** Go: saltLen (bytes) */
  saltLength: number
}

const appConfig = window.__APP_CONFIG__
const envArgon2Iterations = readRuntimeValue(
  appConfig?.ARGON2_ITERATIONS,
  import.meta.env.ARGON2_ITERATIONS,
)
const envArgon2MemoryKiB = readRuntimeValue(
  appConfig?.ARGON2_MEMORY_KIB,
  import.meta.env.ARGON2_MEMORY_KIB,
)
const envArgon2Parallelism = readRuntimeValue(
  appConfig?.ARGON2_PARALLELISM,
  import.meta.env.ARGON2_PARALLELISM,
)
const envArgon2HashLength = readRuntimeValue(
  appConfig?.ARGON2_HASH_LENGTH,
  import.meta.env.ARGON2_HASH_LENGTH,
)
const envArgon2SaltLength = readRuntimeValue(
  appConfig?.ARGON2_SALT_LENGTH,
  import.meta.env.ARGON2_SALT_LENGTH,
)

function readNumber(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

/** Matches UrfuNavigator-api/auth/argon2.go constants. */
export const argon2Config: Argon2Config = {
  iterations: readNumber(envArgon2Iterations, 2),
  memorySizeKiB: readNumber(envArgon2MemoryKiB, 64 * 1024),
  parallelism: readNumber(envArgon2Parallelism, 4),
  hashLength: readNumber(envArgon2HashLength, 32),
  saltLength: readNumber(envArgon2SaltLength, 16),
}
