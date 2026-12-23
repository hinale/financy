import { IsNotEmpty, IsOptional } from 'class-validator'
import { Field, InputType } from 'type-graphql'
import { IsCategoryColor } from '../../validators/category-color.js'

@InputType()
export class CreateCategoryInput {
  @Field(() => String)
  @IsNotEmpty()
  name!: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  description?: string

  @Field(() => String)
  @IsNotEmpty()
  icon!: string

  @Field(() => String)
  @IsCategoryColor()
  color!: string
}

@InputType()
export class UpdateCategoryInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  name?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  description?: string | null

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty()
  icon?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsCategoryColor()
  color?: string
}
