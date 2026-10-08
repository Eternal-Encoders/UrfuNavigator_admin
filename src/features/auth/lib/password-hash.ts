import { argon2id } from 'hash-wasm'

import { argon2Config } from './argon2-config'

/**
 * Argon2id hash for admin user creation. Login sends the plain password to
 * POST /api/login; the API hashes it with the salt stored on the user.
 */
export async function hashPassword(
  plainPassword: string,
  salt: Uint8Array,
): Promise<string> {
  if (salt.length !== argon2Config.saltLength) {
    throw new Error(
      `Salt must be exactly ${argon2Config.saltLength} bytes, got ${salt.length}`,
    )
  }

  const passwordHash = await argon2id({
    password: plainPassword,
    salt,
    iterations: argon2Config.iterations,
    memorySize: argon2Config.memorySizeKiB,
    parallelism: argon2Config.parallelism,
    hashLength: argon2Config.hashLength,
    outputType: 'encoded',
  })

  if (typeof passwordHash !== 'string') {
    throw new Error('Failed to encode argon2 password hash')
  }

  return passwordHash
}

export function createRandomSalt(): Uint8Array {
  const salt = new Uint8Array(argon2Config.saltLength)
  crypto.getRandomValues(salt)
  return salt
}
