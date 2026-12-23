import { Query, Resolver } from 'type-graphql'

const HEALTH_STATUS = 'ok'

@Resolver()
export class HealthResolver {
  @Query(() => String)
  health(): string {
    return HEALTH_STATUS
  }
}
