import {
  Field,
  GraphQLISODateTime,
  ID,
  Int,
  ObjectType,
} from 'type-graphql'
import { CategoryModel } from './category.model.js'
import { TransactionType } from './transaction-type.js'

@ObjectType()
export class TransactionModel {
  @Field(() => ID)
  id!: string

  @Field(() => String)
  description!: string

  @Field(() => Int)
  amount!: number

  @Field(() => TransactionType)
  type!: TransactionType

  @Field(() => GraphQLISODateTime)
  date!: Date

  @Field(() => CategoryModel)
  category!: CategoryModel

  @Field(() => GraphQLISODateTime)
  createdAt!: Date

  @Field(() => GraphQLISODateTime)
  updatedAt!: Date
}

@ObjectType()
export class TransactionPage {
  @Field(() => [TransactionModel])
  items!: TransactionModel[]

  @Field(() => Int)
  total!: number
}
