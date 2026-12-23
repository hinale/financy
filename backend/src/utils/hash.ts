import { compare, genSalt, hash } from 'bcryptjs'

const BCRYPT_SALT_ROUNDS = 10
const DUMMY_PASSWORD_HASH =
  '$2b$10$T6PFCKWy35DgrybcdQ0vNukVop02xtxPJVUMoyWPNffzuQUJu1J.W'

export async function hashPassword(plainPassword: string): Promise<string> {
  const salt = await genSalt(BCRYPT_SALT_ROUNDS)
  return hash(plainPassword, salt)
}

export async function comparePassword(
  plainPassword: string,
  passwordHash: string,
): Promise<boolean> {
  return compare(plainPassword, passwordHash)
}

export async function comparePasswordAgainstDummy(
  plainPassword: string,
): Promise<void> {
  await compare(plainPassword, DUMMY_PASSWORD_HASH)
}
