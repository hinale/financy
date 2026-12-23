import { IsEmail, IsNotEmpty, MinLength } from 'class-validator'
import { Field, InputType } from 'type-graphql'

const MINIMUM_PASSWORD_LENGTH = 8

@InputType()
export class RegisterInput {
  @Field(() => String)
  @IsNotEmpty()
  name!: string

  @Field(() => String)
  @IsEmail()
  email!: string

  @Field(() => String)
  @MinLength(MINIMUM_PASSWORD_LENGTH)
  password!: string
}

@InputType()
export class LoginInput {
  @Field(() => String)
  @IsEmail()
  email!: string

  @Field(() => String)
  @IsNotEmpty()
  password!: string
}

@InputType()
export class UpdateProfileInput {
  @Field(() => String)
  @IsNotEmpty()
  name!: string
}
