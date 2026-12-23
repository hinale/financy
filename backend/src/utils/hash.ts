import { compare, genSalt, hash } from 'bcryptjs'

const BCRYPT_SALT_ROUNDS = 10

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
