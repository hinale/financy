import type { Prisma } from '@prisma/client'
import type {
  CreateTransactionInput,
  ListTransactionsFilters,
  TransactionPeriodInput,
  UpdateTransactionInput,
} from '../dtos/input/transaction.input.js'
import { BadUserInputError } from '../errors/bad-user-input.error.js'
import { InternalServerError } from '../errors/internal-server.error.js'
import { NotFoundError } from '../errors/not-found.error.js'
import { prisma } from '../lib/prisma.js'
import type { CategoryModel } from '../models/category.model.js'
import type {
  CategorySummary,
  DashboardSummary,
} from '../models/dashboard.model.js'
import type {
  TransactionModel,
  TransactionPage,
} from '../models/transaction.model.js'
import { TransactionType } from '../models/transaction-type.js'
import {
  getApplicationYearMonth,
  startOfApplicationMonth,
  startOfNextApplicationMonth,
} from '../utils/application-calendar.js'

const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 100
const RECENT_TRANSACTIONS_LIMIT = 5
const TRANSACTION_NOT_FOUND_MESSAGE = 'Transaction not found'
const CATEGORY_NOT_FOUND_MESSAGE = 'Category not found'
const DESCRIPTION_REQUIRED_MESSAGE = 'Description is required'
const AMOUNT_MUST_BE_POSITIVE_MESSAGE = 'Amount must be greater than zero'
const INVALID_PAGE_SIZE_MESSAGE = 'Limit must be between 1 and 100'
const INVALID_PAGE_OFFSET_MESSAGE = 'Offset must be zero or greater'
const PERIOD_MONTH_YEAR_REQUIRED_MESSAGE =
  'Period month and year must be provided together'
const PERIOD_MODES_CONFLICT_MESSAGE =
  'Period cannot mix month/year with a date range'
const PERIOD_RANGE_REQUIRED_MESSAGE =
  'Period must include month/year or a date range'
const PERIOD_RANGE_ORDER_MESSAGE = 'Period startDate must be before endDate'
const INVALID_STORED_TRANSACTION_TYPE_MESSAGE =
  'Stored transaction type is invalid'
const SEARCH_LOCALE = 'pt-BR'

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

type TransactionWithCategory = {
  id: string
  description: string
  amount: number
  type: string
  date: Date
  createdAt: Date
  updatedAt: Date
  category: CategoryWithTransactionCount
}

type DateRange = {
  startDate?: Date
  endDateExclusive?: Date
  endDateInclusive?: Date
}

type ListTransactionsParams = {
  userId: string
  filters?: ListTransactionsFilters
  limit?: number
  offset?: number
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

function parseStoredTransactionType(value: string): TransactionType {
  if (value === TransactionType.INCOME) {
    return TransactionType.INCOME
  }

  if (value === TransactionType.EXPENSE) {
    return TransactionType.EXPENSE
  }

  throw new InternalServerError(INVALID_STORED_TRANSACTION_TYPE_MESSAGE)
}

function toSignedCategoryAmount(type: string, amount: number): number {
  const transactionType = parseStoredTransactionType(type)

  if (transactionType === TransactionType.EXPENSE) {
    return -amount
  }

  return amount
}

function toTransactionModel(
  transaction: TransactionWithCategory,
): TransactionModel {
  return {
    id: transaction.id,
    description: transaction.description,
    amount: transaction.amount,
    type: parseStoredTransactionType(transaction.type),
    date: transaction.date,
    category: toCategoryModel(transaction.category),
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
  }
}

function normalizeRequiredText(value: string, errorMessage: string): string {
  const normalizedValue = value.trim()

  if (!normalizedValue) {
    throw new BadUserInputError(errorMessage)
  }

  return normalizedValue
}

function ensurePositiveAmount(amount: number): number {
  if (!Number.isInteger(amount) || amount < 1) {
    throw new BadUserInputError(AMOUNT_MUST_BE_POSITIVE_MESSAGE)
  }

  return amount
}

function categoryCountInclude(userId: string) {
  return {
    category: {
      include: {
        _count: {
          select: {
            transactions: {
              where: { userId },
            },
          },
        },
      },
    },
  } as const
}

function currentApplicationMonthRange(): DateRange {
  const currentYearMonth = getApplicationYearMonth(new Date())

  return {
    startDate: startOfApplicationMonth(
      currentYearMonth.year,
      currentYearMonth.month,
    ),
    endDateExclusive: startOfNextApplicationMonth(
      currentYearMonth.year,
      currentYearMonth.month,
    ),
  }
}

function matchesSearch(description: string, search: string): boolean {
  const normalizedDescription = description.toLocaleLowerCase(SEARCH_LOCALE)
  const normalizedSearch = search.toLocaleLowerCase(SEARCH_LOCALE)

  return normalizedDescription.includes(normalizedSearch)
}

function resolvePeriodRange(
  period: TransactionPeriodInput | undefined,
): DateRange {
  if (!period) {
    return {}
  }

  const hasMonth = period.month !== undefined
  const hasYear = period.year !== undefined
  const hasStartDate = period.startDate !== undefined
  const hasEndDate = period.endDate !== undefined
  const hasMonthYear = hasMonth || hasYear
  const hasDateRange = hasStartDate || hasEndDate

  if (hasMonthYear && hasDateRange) {
    throw new BadUserInputError(PERIOD_MODES_CONFLICT_MESSAGE)
  }

  if (hasMonth !== hasYear) {
    throw new BadUserInputError(PERIOD_MONTH_YEAR_REQUIRED_MESSAGE)
  }

  if (
    hasMonth &&
    hasYear &&
    period.month !== undefined &&
    period.year !== undefined
  ) {
    return {
      startDate: startOfApplicationMonth(period.year, period.month),
      endDateExclusive: startOfNextApplicationMonth(period.year, period.month),
    }
  }

  if (!hasDateRange) {
    throw new BadUserInputError(PERIOD_RANGE_REQUIRED_MESSAGE)
  }

  if (
    period.startDate &&
    period.endDate &&
    period.startDate.getTime() > period.endDate.getTime()
  ) {
    throw new BadUserInputError(PERIOD_RANGE_ORDER_MESSAGE)
  }

  return {
    startDate: period.startDate,
    endDateInclusive: period.endDate,
  }
}

function buildDateFilter(range: DateRange): Prisma.DateTimeFilter | undefined {
  if (!range.startDate && !range.endDateExclusive && !range.endDateInclusive) {
    return undefined
  }

  const dateFilter: Prisma.DateTimeFilter = {}

  if (range.startDate) {
    dateFilter.gte = range.startDate
  }

  if (range.endDateExclusive) {
    dateFilter.lt = range.endDateExclusive
  }

  if (range.endDateInclusive) {
    dateFilter.lte = range.endDateInclusive
  }

  return dateFilter
}

function normalizePagination(limit?: number, offset?: number): {
  limit: number
  offset: number
} {
  const normalizedLimit = limit ?? DEFAULT_PAGE_SIZE
  const normalizedOffset = offset ?? 0

  if (
    !Number.isInteger(normalizedLimit) ||
    normalizedLimit < 1 ||
    normalizedLimit > MAX_PAGE_SIZE
  ) {
    throw new BadUserInputError(INVALID_PAGE_SIZE_MESSAGE)
  }

  if (!Number.isInteger(normalizedOffset) || normalizedOffset < 0) {
    throw new BadUserInputError(INVALID_PAGE_OFFSET_MESSAGE)
  }

  return {
    limit: normalizedLimit,
    offset: normalizedOffset,
  }
}

export class TransactionService {
  async list(params: ListTransactionsParams): Promise<TransactionPage> {
    const pagination = normalizePagination(params.limit, params.offset)
    const search = params.filters?.search?.trim()
    const where = this.buildListWhere(params.userId, params.filters)

    if (search) {
      return this.listWithSearch({
        userId: params.userId,
        where,
        search,
        limit: pagination.limit,
        offset: pagination.offset,
      })
    }

    const [transactions, total] = await prisma.$transaction([
      prisma.transaction.findMany({
        where,
        include: categoryCountInclude(params.userId),
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        skip: pagination.offset,
        take: pagination.limit,
      }),
      prisma.transaction.count({ where }),
    ])

    return {
      items: transactions.map(toTransactionModel),
      total,
    }
  }

  async findById(
    userId: string,
    transactionId: string,
  ): Promise<TransactionModel> {
    const transaction = await this.findOwnedTransaction(userId, transactionId)
    return toTransactionModel(transaction)
  }

  async create(
    userId: string,
    data: CreateTransactionInput,
  ): Promise<TransactionModel> {
    const description = normalizeRequiredText(
      data.description,
      DESCRIPTION_REQUIRED_MESSAGE,
    )
    const amount = ensurePositiveAmount(data.amount)

    await this.ensureOwnedCategory(userId, data.categoryId)

    const transaction = await prisma.transaction.create({
      data: {
        description,
        amount,
        type: data.type,
        date: data.date,
        categoryId: data.categoryId,
        userId,
      },
      include: categoryCountInclude(userId),
    })

    return toTransactionModel(transaction)
  }

  async update(
    userId: string,
    transactionId: string,
    data: UpdateTransactionInput,
  ): Promise<TransactionModel> {
    await this.findOwnedTransaction(userId, transactionId)

    const updateData: Prisma.TransactionUncheckedUpdateInput = {}

    if (data.description !== undefined) {
      updateData.description = normalizeRequiredText(
        data.description,
        DESCRIPTION_REQUIRED_MESSAGE,
      )
    }

    if (data.amount !== undefined) {
      updateData.amount = ensurePositiveAmount(data.amount)
    }

    if (data.type !== undefined) {
      updateData.type = data.type
    }

    if (data.date !== undefined) {
      updateData.date = data.date
    }

    if (data.categoryId !== undefined) {
      await this.ensureOwnedCategory(userId, data.categoryId)
      updateData.categoryId = data.categoryId
    }

    const updateResult = await prisma.transaction.updateMany({
      where: {
        id: transactionId,
        userId,
      },
      data: updateData,
    })

    if (updateResult.count === 0) {
      throw new NotFoundError(TRANSACTION_NOT_FOUND_MESSAGE)
    }

    return this.findById(userId, transactionId)
  }

  async delete(userId: string, transactionId: string): Promise<boolean> {
    await this.findOwnedTransaction(userId, transactionId)

    const deleteResult = await prisma.transaction.deleteMany({
      where: {
        id: transactionId,
        userId,
      },
    })

    if (deleteResult.count === 0) {
      throw new NotFoundError(TRANSACTION_NOT_FOUND_MESSAGE)
    }

    return true
  }

  async getDashboard(userId: string): Promise<DashboardSummary> {
    const monthRange = currentApplicationMonthRange()
    const monthDateFilter = buildDateFilter(monthRange)

    const [
      incomeAggregate,
      expenseAggregate,
      monthIncomeAggregate,
      monthExpenseAggregate,
      recentTransactions,
      categories,
      categoryTotals,
    ] = await Promise.all([
      prisma.transaction.aggregate({
        where: { userId, type: TransactionType.INCOME },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId, type: TransactionType.EXPENSE },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          userId,
          type: TransactionType.INCOME,
          date: monthDateFilter,
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          userId,
          type: TransactionType.EXPENSE,
          date: monthDateFilter,
        },
        _sum: { amount: true },
      }),
      prisma.transaction.findMany({
        where: { userId },
        include: categoryCountInclude(userId),
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        take: RECENT_TRANSACTIONS_LIMIT,
      }),
      prisma.category.findMany({
        where: { userId },
        include: {
          _count: {
            select: {
              transactions: {
                where: { userId },
              },
            },
          },
        },
        orderBy: { name: 'asc' },
      }),
      prisma.transaction.groupBy({
        by: ['categoryId', 'type'],
        where: { userId },
        _sum: { amount: true },
      }),
    ])

    const totalsByCategoryId = categoryTotals.reduce((totals, entry) => {
      const signedAmount = toSignedCategoryAmount(
        entry.type,
        entry._sum.amount ?? 0,
      )
      const currentTotal = totals.get(entry.categoryId) ?? 0
      totals.set(entry.categoryId, currentTotal + signedAmount)

      return totals
    }, new Map<string, number>())

    const totalIncome = incomeAggregate._sum.amount ?? 0
    const totalExpense = expenseAggregate._sum.amount ?? 0

    return {
      balance: totalIncome - totalExpense,
      monthIncome: monthIncomeAggregate._sum.amount ?? 0,
      monthExpense: monthExpenseAggregate._sum.amount ?? 0,
      recentTransactions: recentTransactions.map(toTransactionModel),
      categorySummaries: categories.map((category) =>
        this.toCategorySummary(category, totalsByCategoryId),
      ),
    }
  }

  private toCategorySummary(
    category: CategoryWithTransactionCount,
    totalsByCategoryId: Map<string, number>,
  ): CategorySummary {
    return {
      category: toCategoryModel(category),
      itemsCount: category._count.transactions,
      total: totalsByCategoryId.get(category.id) ?? 0,
    }
  }

  private buildListWhere(
    userId: string,
    filters: ListTransactionsFilters | undefined,
  ): Prisma.TransactionWhereInput {
    const where: Prisma.TransactionWhereInput = { userId }

    if (!filters) {
      return where
    }

    if (filters.type) {
      where.type = filters.type
    }

    if (filters.categoryId) {
      where.categoryId = filters.categoryId
    }

    const dateFilter = buildDateFilter(resolvePeriodRange(filters.period))

    if (dateFilter) {
      where.date = dateFilter
    }

    return where
  }

  private async listWithSearch(params: {
    userId: string
    where: Prisma.TransactionWhereInput
    search: string
    limit: number
    offset: number
  }): Promise<TransactionPage> {
    const transactions = await prisma.transaction.findMany({
      where: params.where,
      include: categoryCountInclude(params.userId),
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    })

    const matchingTransactions = transactions.filter((transaction) =>
      matchesSearch(transaction.description, params.search),
    )
    const paginatedTransactions = matchingTransactions.slice(
      params.offset,
      params.offset + params.limit,
    )

    return {
      items: paginatedTransactions.map(toTransactionModel),
      total: matchingTransactions.length,
    }
  }

  private async findOwnedTransaction(
    userId: string,
    transactionId: string,
  ): Promise<TransactionWithCategory> {
    const transaction = await prisma.transaction.findFirst({
      where: {
        id: transactionId,
        userId,
      },
      include: categoryCountInclude(userId),
    })

    if (!transaction) {
      throw new NotFoundError(TRANSACTION_NOT_FOUND_MESSAGE)
    }

    return transaction
  }

  private async ensureOwnedCategory(
    userId: string,
    categoryId: string,
  ): Promise<void> {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
    })

    if (!category) {
      throw new NotFoundError(CATEGORY_NOT_FOUND_MESSAGE)
    }
  }
}
