import { useApolloClient } from '@apollo/client/react'
import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { signOut } from '@/lib/session'
import { ROUTE_PATH } from '@/routes/paths'

export function useSignOut(): () => Promise<void> {
  const client = useApolloClient()
  const navigate = useNavigate()

  return useCallback(async () => {
    await signOut(client)
    navigate(ROUTE_PATH.ROOT, { replace: true })
  }, [client, navigate])
}
