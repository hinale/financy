import type { ApolloClient } from '@apollo/client'
import type { UserFields } from '@/graphql/fragments/user'
import { type SessionUser, useAuthStore } from '@/stores/auth'

export function toSessionUser({ id, name, email }: UserFields): SessionUser {
  return { id, name, email }
}

export async function signOut(client: ApolloClient): Promise<void> {
  useAuthStore.getState().clearSession()
  await client.clearStore()
}
