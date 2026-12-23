import { Type } from 'class-transformer'
import {
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator'
import { Field, GraphQLISODateTime, InputType, Int } from 'type-graphql'
import { TransactionType } from '../../models/transaction-type.js'

const MINIMUM_TRANSACTION_AMOUNT = 1
const MINIMUM_PERIOD_MONTH = 1
const MAXIMUM_PERIOD_MONTH = 12
const MINIMUM_PERIOD_YEAR = 1970
const MAXIMUM_PERIOD_YEAR = 9999

@InputType()
export class CreateTransactionInput {
  @Field(() => String)
  @IsNotEmpty()
  description!: string

  @Field(() => Int)
  @IsInt()
  @Min(MINIMUM_TRANSACTION_AMOUNT)
  amount!: number

  @Field(() => TransactionType)
  @IsEnum(TransactionType)
  type!: TransactionType

  @Field(() => GraphQLISODateTime)
  @IsDate()
  date!: Date

  @Field(() => String)
  @IsNotEmpty()
  categoryId!: string
}

@InputType()
export class UpdateTransactionInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  description?: string

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(MINIMUM_TRANSACTION_AMOUNT)
  amount?: number

  @Field(() => TransactionType, { nullable: true })
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType

  @Field(() => GraphQLISODateTime, { nullable: true })
  @IsOptional()
  @IsDate()
  date?: Date

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  categoryId?: string
}

@InputType()
export class TransactionPeriodInput {
  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(MINIMUM_PERIOD_MONTH)
  @Max(MAXIMUM_PERIOD_MONTH)
  month?: number

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(MINIMUM_PERIOD_YEAR)
  @Max(MAXIMUM_PERIOD_YEAR)
  year?: number

  @Field(() => GraphQLISODateTime, { nullable: true })
  @IsOptional()
  @IsDate()
  startDate?: Date

  @Field(() => GraphQLISODateTime, { nullable: true })
  @IsOptional()
  @IsDate()
  endDate?: Date
}

@InputType()
export class ListTransactionsFilters {
  @Field(() => String, { nullable: true })
  @IsOptional()
  search?: string

  @Field(() => TransactionType, { nullable: true })
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType

  @Field(() => String, { nullable: true })
  @IsOptional()
  categoryId?: string

  @Field(() => TransactionPeriodInput, { nullable: true })
  @IsOptional()
  @ValidateNested()
  @Type(() => TransactionPeriodInput)
  period?: TransactionPeriodInput
}
