import {
  Arg,
  Ctx,
  Int,
  Mutation,
  Query,
  Resolver,
  UseMiddleware,
} from 'type-graphql'
import {
  CreateTransactionInput,
  ListTransactionsFilters,
  UpdateTransactionInput,
} from '../dtos/input/transaction.input.js'
import { UnauthenticatedError } from '../errors/unauthenticated.error.js'
import type { GraphqlContext } from '../graphql/context/index.js'
import { IsAuth } from '../graphql/decorators/is-auth.js'
import { DashboardSummary } from '../models/dashboard.model.js'
import {
  TransactionModel,
  TransactionPage,
} from '../models/transaction.model.js'
import { TransactionService } from '../services/transaction.service.js'

function requireUserId(context: GraphqlContext): string {
  if (!context.userId) {
    throw new UnauthenticatedError()
  }

  return context.userId
}

@Resolver(() => TransactionModel)
@UseMiddleware(IsAuth)
export class TransactionResolver {
  private readonly transactionService = new TransactionService()

  @Query(() => TransactionPage)
  async listTransactions(
    @Ctx() context: GraphqlContext,
    @Arg('filters', () => ListTransactionsFilters, { nullable: true })
    filters?: ListTransactionsFilters,
    @Arg('limit', () => Int, { nullable: true }) limit?: number,
    @Arg('offset', () => Int, { nullable: true }) offset?: number,
  ): Promise<TransactionPage> {
    return this.transactionService.list({
      userId: requireUserId(context),
      filters,
      limit,
      offset,
    })
  }

  @Query(() => TransactionModel)
  async transaction(
    @Arg('id', () => String) id: string,
    @Ctx() context: GraphqlContext,
  ): Promise<TransactionModel> {
    return this.transactionService.findById(requireUserId(context), id)
  }

  @Query(() => DashboardSummary)
  async dashboard(
    @Ctx() context: GraphqlContext,
  ): Promise<DashboardSummary> {
    return this.transactionService.getDashboard(requireUserId(context))
  }

  @Mutation(() => TransactionModel)
  async createTransaction(
    @Arg('data', () => CreateTransactionInput) data: CreateTransactionInput,
    @Ctx() context: GraphqlContext,
  ): Promise<TransactionModel> {
    return this.transactionService.create(requireUserId(context), data)
  }

  @Mutation(() => TransactionModel)
  async updateTransaction(
    @Arg('id', () => String) id: string,
    @Arg('data', () => UpdateTransactionInput) data: UpdateTransactionInput,
    @Ctx() context: GraphqlContext,
  ): Promise<TransactionModel> {
    return this.transactionService.update(requireUserId(context), id, data)
  }

  @Mutation(() => Boolean)
  async deleteTransaction(
    @Arg('id', () => String) id: string,
    @Ctx() context: GraphqlContext,
  ): Promise<boolean> {
    return this.transactionService.delete(requireUserId(context), id)
  }
}
