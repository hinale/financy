import { MissingEnvironmentVariableError } from '@/errors/missing-environment-variable.error'

const BACKEND_URL_VARIABLE = 'VITE_BACKEND_URL'

function readRequiredVariable(name: string, value: string | undefined): string {
  const normalizedValue = value?.trim()

  if (!normalizedValue) {
    throw new MissingEnvironmentVariableError(name)
  }

  return normalizedValue
}

export const env = {
  backendUrl: readRequiredVariable(
    BACKEND_URL_VARIABLE,
    import.meta.env.VITE_BACKEND_URL,
  ),
} as const
