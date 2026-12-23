import { Prisma } from '@prisma/client'
import type {
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from '../dtos/input/auth.input.js'
import type { AuthOutput } from '../dtos/output/auth.output.js'
import { BadUserInputError } from '../errors/bad-user-input.error.js'
import { ConflictError } from '../errors/conflict.error.js'
import { UnauthenticatedError } from '../errors/unauthenticated.error.js'
import { prisma } from '../lib/prisma.js'
import type { UserModel } from '../models/user.model.js'
import {
  comparePassword,
  comparePasswordAgainstDummy,
  hashPassword,
} from '../utils/hash.js'
import { signJwt } from '../utils/jwt.js'

const UNIQUE_CONSTRAINT_ERROR_CODE = 'P2002'
const INVALID_CREDENTIALS_MESSAGE = 'Invalid credentials'
const EMAIL_ALREADY_REGISTERED_MESSAGE = 'Email already registered'
const NAME_REQUIRED_MESSAGE = 'Name is required'

type PersistedUser = {
  id: string
  name: string
  email: string
  createdAt: Date
  updatedAt: Date
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function toUserModel(user: PersistedUser): UserModel {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_ERROR_CODE
  )
}

export class AuthService {
  async register(data: RegisterInput): Promise<AuthOutput> {
    const name = data.name.trim()
    const email = normalizeEmail(data.email)

    if (!name) {
      throw new BadUserInputError(NAME_REQUIRED_MESSAGE)
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      throw new ConflictError(EMAIL_ALREADY_REGISTERED_MESSAGE)
    }

    const passwordHash = await hashPassword(data.password)

    try {
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: passwordHash,
        },
      })

      return this.buildAuthOutput(user)
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictError(EMAIL_ALREADY_REGISTERED_MESSAGE)
      }

      throw error
    }
  }

  async login(data: LoginInput): Promise<AuthOutput> {
    const email = normalizeEmail(data.email)
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (!existingUser) {
      await comparePasswordAgainstDummy(data.password)
      throw new BadUserInputError(INVALID_CREDENTIALS_MESSAGE)
    }

    const passwordMatches = await comparePassword(
      data.password,
      existingUser.password,
    )

    if (!passwordMatches) {
      throw new BadUserInputError(INVALID_CREDENTIALS_MESSAGE)
    }

    return this.buildAuthOutput(existingUser)
  }

  async me(userId: string): Promise<UserModel> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      throw new UnauthenticatedError()
    }

    return toUserModel(user)
  }

  async updateProfile(
    userId: string,
    data: UpdateProfileInput,
  ): Promise<UserModel> {
    const name = data.name.trim()

    if (!name) {
      throw new BadUserInputError(NAME_REQUIRED_MESSAGE)
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      throw new UnauthenticatedError()
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { name },
    })

    return toUserModel(updatedUser)
  }

  private buildAuthOutput(user: PersistedUser): AuthOutput {
    return {
      token: signJwt({ userId: user.id }),
      user: toUserModel(user),
    }
  }
}
