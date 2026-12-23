import { Field, Int, ObjectType } from 'type-graphql'
import { CategoryModel } from './category.model.js'
import { TransactionModel } from './transaction.model.js'

@ObjectType()
export class CategorySummary {
  @Field(() => CategoryModel)
  category!: CategoryModel

  @Field(() => Int)
  itemsCount!: number

  @Field(() => Int)
  total!: number
}

@ObjectType()
export class DashboardSummary {
  @Field(() => Int)
  balance!: number

  @Field(() => Int)
  monthIncome!: number

  @Field(() => Int)
  monthExpense!: number

  @Field(() => [TransactionModel])
  recentTransactions!: TransactionModel[]

  @Field(() => [CategorySummary])
  categorySummaries!: CategorySummary[]
}
