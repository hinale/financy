import { useQuery } from '@apollo/client/react'
import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react'
import { env } from '@/env'
import { HEALTH_QUERY } from '@/graphql/queries/health'

const HEALTHY_RESPONSE = 'ok'

export function ApiStatus() {
  const { data, loading, error } = useQuery(HEALTH_QUERY)
  const isHealthy = data?.health === HEALTHY_RESPONSE

  return (
    <section
      aria-labelledby="api-status-title"
      className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-6"
    >
      <h2 id="api-status-title" className="text-xs font-medium tracking-wide text-gray-500 uppercase">
        Conexão com a API
      </h2>

      {loading && (
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          Consultando a query <code>health</code>…
        </p>
      )}

      {!loading && isHealthy && (
        <p className="flex items-center gap-2 text-sm font-medium text-success">
          <CircleCheck aria-hidden="true" className="size-4" />
          API conectada: <code>health</code> respondeu “{data?.health}”.
        </p>
      )}

      {!loading && error && (
        <p className="flex items-center gap-2 text-sm font-medium text-danger">
          <CircleX aria-hidden="true" className="size-4" />
          Não foi possível alcançar a API: {error.message}
        </p>
      )}

      {!loading && !error && !isHealthy && (
        <p className="flex items-center gap-2 text-sm font-medium text-danger">
          <CircleX aria-hidden="true" className="size-4" />
          A API respondeu de forma inesperada.
        </p>
      )}

      <p className="text-xs break-all text-gray-500">
        <code>VITE_BACKEND_URL</code> = {env.backendUrl}
      </p>
    </section>
  )
}
