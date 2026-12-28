import type { ApolloClient } from '@apollo/client'
import { toast } from 'sonner'
import type { UserFields } from '@/graphql/fragments/user'
import { type SessionUser, useAuthStore } from '@/stores/auth'

const SESSION_EXPIRED_MESSAGE = 'Sua sessão expirou. Faça login novamente.'
const SESSION_EXPIRED_TOAST_ID = 'session-expired'

export function toSessionUser({ id, name, email }: UserFields): SessionUser {
  return { id, name, email }
}

export async function signOut(client: ApolloClient): Promise<void> {
  useAuthStore.getState().clearSession()
  await client.clearStore()
}

export function notifySessionExpired(): void {
  toast.error(SESSION_EXPIRED_MESSAGE, { id: SESSION_EXPIRED_TOAST_ID })
}
