import { useApolloClient, useQuery } from '@apollo/client/react'
import { Suspense, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from '@/components/layout/header'
import { PageLoader } from '@/components/layout/page-loader'
import { ME_QUERY } from '@/graphql/queries/me'
import { GRAPHQL_ERROR_CODE, hasGraphqlErrorCode } from '@/lib/graphql-error'
import { notifySessionExpired, signOut, toSessionUser } from '@/lib/session'
import { useAuthStore } from '@/stores/auth'

/**
 * Revalida a sessão persistida com a query `me`. Token expirado cai no link de
 * sessão do Apollo; usuário inexistente encerra a sessão aqui.
 */
function useSessionRefresh(): void {
  const client = useApolloClient()
  const updateUser = useAuthStore((state) => state.updateUser)
  const { data, error } = useQuery(ME_QUERY)

  useEffect(() => {
    if (data) {
      updateUser(toSessionUser(data.me))
    }
  }, [data, updateUser])

  useEffect(() => {
    if (hasGraphqlErrorCode(error, GRAPHQL_ERROR_CODE.NOT_FOUND)) {
      void signOut(client)
      notifySessionExpired()
    }
  }, [error, client])
}

export function AppLayout() {
  const userName = useAuthStore((state) => state.user?.name ?? '')

  useSessionRefresh()

  return (
    <div className="min-h-screen">
      <Header userName={userName} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
