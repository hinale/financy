import { Prisma } from '@prisma/client'
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../dtos/input/category.input.js'
import { BadUserInputError } from '../errors/bad-user-input.error.js'
import { ConflictError } from '../errors/conflict.error.js'
import { NotFoundError } from '../errors/not-found.error.js'
import { prisma } from '../lib/prisma.js'
import type { CategoryModel } from '../models/category.model.js'
import { normalizeCategoryColor } from '../validators/category-color.js'

const UNIQUE_CONSTRAINT_ERROR_CODE = 'P2002'
const FOREIGN_KEY_CONSTRAINT_ERROR_CODE = 'P2003'
const CATEGORY_NOT_FOUND_MESSAGE = 'Category not found'
const CATEGORY_NAME_ALREADY_EXISTS_MESSAGE =
  'Category name already exists for this user'
const CATEGORY_HAS_TRANSACTIONS_MESSAGE =
  'Cannot delete a category that has transactions'
const NAME_REQUIRED_MESSAGE = 'Name is required'
const ICON_REQUIRED_MESSAGE = 'Icon is required'

type CategoryWithTransactionCount = {
  id: string
  name: string
  description: string | null
  icon: string
  color: string
  createdAt: Date
  updatedAt: Date
  _count: {
    transactions: number
  }
}

function toCategoryModel(
  category: CategoryWithTransactionCount,
): CategoryModel {
  return {
    id: category.id,
    name: category.name,
    description: category.description,
    icon: category.icon,
    color: category.color,
    itemsCount: category._count.transactions,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  }
}

function normalizeRequiredText(value: string, errorMessage: string): string {
  const normalizedValue = value.trim()

  if (!normalizedValue) {
    throw new BadUserInputError(errorMessage)
  }

  return normalizedValue
}

function normalizeOptionalDescription(
  description: string | null | undefined,
): string | null | undefined {
  if (description === undefined) {
    return undefined
  }

  if (description === null) {
    return null
  }

  const normalizedDescription = description.trim()

  if (!normalizedDescription) {
    return null
  }

  return normalizedDescription
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_ERROR_CODE
  )
}

function isForeignKeyConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === FOREIGN_KEY_CONSTRAINT_ERROR_CODE
  )
}

function categoryCountInclude(userId: string) {
  return {
    _count: {
      select: {
        transactions: {
          where: { userId },
        },
      },
    },
  } as const
}

export class CategoryService {
  async list(userId: string): Promise<CategoryModel[]> {
    const categories = await prisma.category.findMany({
      where: { userId },
      include: categoryCountInclude(userId),
      orderBy: { name: 'asc' },
    })

    return categories.map(toCategoryModel)
  }

  async findById(userId: string, categoryId: string): Promise<CategoryModel> {
    const category = await this.findOwnedCategory(userId, categoryId)
    return toCategoryModel(category)
  }

  async create(
    userId: string,
    data: CreateCategoryInput,
  ): Promise<CategoryModel> {
    const name = normalizeRequiredText(data.name, NAME_REQUIRED_MESSAGE)
    const icon = normalizeRequiredText(data.icon, ICON_REQUIRED_MESSAGE)
    const description = normalizeOptionalDescription(data.description) ?? null

    await this.ensureNameIsAvailable(userId, name)

    try {
      const category = await prisma.category.create({
        data: {
          name,
          description,
          icon,
          color: normalizeCategoryColor(data.color),
          userId,
        },
        include: categoryCountInclude(userId),
      })

      return toCategoryModel(category)
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictError(CATEGORY_NAME_ALREADY_EXISTS_MESSAGE)
      }

      throw error
    }
  }

  async update(
    userId: string,
    categoryId: string,
    data: UpdateCategoryInput,
  ): Promise<CategoryModel> {
    await this.findOwnedCategory(userId, categoryId)

    const updateData: Prisma.CategoryUpdateInput = {}

    if (data.name !== undefined) {
      const name = normalizeRequiredText(data.name, NAME_REQUIRED_MESSAGE)
      updateData.name = name
      await this.ensureNameIsAvailable(userId, name, categoryId)
    }

    if (data.description !== undefined) {
      updateData.description = normalizeOptionalDescription(data.description)
    }

    if (data.icon !== undefined) {
      updateData.icon = normalizeRequiredText(data.icon, ICON_REQUIRED_MESSAGE)
    }

    if (data.color !== undefined) {
      updateData.color = normalizeCategoryColor(data.color)
    }

    try {
      const updateResult = await prisma.category.updateMany({
        where: {
          id: categoryId,
          userId,
        },
        data: updateData,
      })

      if (updateResult.count === 0) {
        throw new NotFoundError(CATEGORY_NOT_FOUND_MESSAGE)
      }
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictError(CATEGORY_NAME_ALREADY_EXISTS_MESSAGE)
      }

      throw error
    }

    return this.findById(userId, categoryId)
  }

  async delete(userId: string, categoryId: string): Promise<boolean> {
    await this.findOwnedCategory(userId, categoryId)

    const linkedTransactionsCount = await prisma.transaction.count({
      where: {
        categoryId,
        userId,
      },
    })

    if (linkedTransactionsCount > 0) {
      throw new ConflictError(CATEGORY_HAS_TRANSACTIONS_MESSAGE)
    }

    try {
      const deleteResult = await prisma.category.deleteMany({
        where: {
          id: categoryId,
          userId,
        },
      })

      if (deleteResult.count === 0) {
        throw new NotFoundError(CATEGORY_NOT_FOUND_MESSAGE)
      }
    } catch (error: unknown) {
      if (isForeignKeyConstraintError(error)) {
        throw new ConflictError(CATEGORY_HAS_TRANSACTIONS_MESSAGE)
      }

      throw error
    }

    return true
  }

  private async findOwnedCategory(
    userId: string,
    categoryId: string,
  ): Promise<CategoryWithTransactionCount> {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
      include: categoryCountInclude(userId),
    })

    if (!category) {
      throw new NotFoundError(CATEGORY_NOT_FOUND_MESSAGE)
    }

    return category
  }

  private async ensureNameIsAvailable(
    userId: string,
    name: string,
    categoryIdToIgnore?: string,
  ): Promise<void> {
    const existingCategory = await prisma.category.findFirst({
      where: {
        userId,
        name,
        ...(categoryIdToIgnore ? { id: { not: categoryIdToIgnore } } : {}),
      },
    })

    if (existingCategory) {
      throw new ConflictError(CATEGORY_NAME_ALREADY_EXISTS_MESSAGE)
    }
  }
}
