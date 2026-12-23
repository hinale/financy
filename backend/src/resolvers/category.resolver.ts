import {
  Arg,
  Ctx,
  Mutation,
  Query,
  Resolver,
  UseMiddleware,
} from 'type-graphql'
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../dtos/input/category.input.js'
import { UnauthenticatedError } from '../errors/unauthenticated.error.js'
import type { GraphqlContext } from '../graphql/context/index.js'
import { IsAuth } from '../graphql/decorators/is-auth.js'
import { CategoryModel } from '../models/category.model.js'
import { CategoryService } from '../services/category.service.js'

function requireUserId(context: GraphqlContext): string {
  if (!context.userId) {
    throw new UnauthenticatedError()
  }

  return context.userId
}

@Resolver(() => CategoryModel)
@UseMiddleware(IsAuth)
export class CategoryResolver {
  private readonly categoryService = new CategoryService()

  @Query(() => [CategoryModel])
  async listCategories(
    @Ctx() context: GraphqlContext,
  ): Promise<CategoryModel[]> {
    return this.categoryService.list(requireUserId(context))
  }

  @Query(() => CategoryModel)
  async category(
    @Arg('id', () => String) id: string,
    @Ctx() context: GraphqlContext,
  ): Promise<CategoryModel> {
    return this.categoryService.findById(requireUserId(context), id)
  }

  @Mutation(() => CategoryModel)
  async createCategory(
    @Arg('data', () => CreateCategoryInput) data: CreateCategoryInput,
    @Ctx() context: GraphqlContext,
  ): Promise<CategoryModel> {
    return this.categoryService.create(requireUserId(context), data)
  }

  @Mutation(() => CategoryModel)
  async updateCategory(
    @Arg('id', () => String) id: string,
    @Arg('data', () => UpdateCategoryInput) data: UpdateCategoryInput,
    @Ctx() context: GraphqlContext,
  ): Promise<CategoryModel> {
    return this.categoryService.update(requireUserId(context), id, data)
  }

  @Mutation(() => Boolean)
  async deleteCategory(
    @Arg('id', () => String) id: string,
    @Ctx() context: GraphqlContext,
  ): Promise<boolean> {
    return this.categoryService.delete(requireUserId(context), id)
  }
}
