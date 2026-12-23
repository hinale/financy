import {
  Arg,
  Ctx,
  Mutation,
  Query,
  Resolver,
  UseMiddleware,
} from 'type-graphql'
import { LoginInput, RegisterInput } from '../dtos/input/auth.input.js'
import { AuthOutput } from '../dtos/output/auth.output.js'
import { UnauthenticatedError } from '../errors/unauthenticated.error.js'
import type { GraphqlContext } from '../graphql/context/index.js'
import { IsAuth } from '../graphql/decorators/is-auth.js'
import { UserModel } from '../models/user.model.js'
import { AuthService } from '../services/auth.service.js'

@Resolver()
export class AuthResolver {
  private readonly authService = new AuthService()

  @Mutation(() => AuthOutput)
  async register(
    @Arg('data', () => RegisterInput) data: RegisterInput,
  ): Promise<AuthOutput> {
    return this.authService.register(data)
  }

  @Mutation(() => AuthOutput)
  async login(@Arg('data', () => LoginInput) data: LoginInput): Promise<AuthOutput> {
    return this.authService.login(data)
  }

  @Query(() => UserModel)
  @UseMiddleware(IsAuth)
  async me(@Ctx() context: GraphqlContext): Promise<UserModel> {
    if (!context.userId) {
      throw new UnauthenticatedError()
    }

    return this.authService.me(context.userId)
  }
}
