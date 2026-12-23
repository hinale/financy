import type { ExpressContextFunctionArgument } from '@as-integrations/express5'
import { verifyJwt } from '../../utils/jwt.js'

const BEARER_PREFIX = 'Bearer '

export type GraphqlContext = {
  userId?: string
}

function readAuthorizationHeader(
  authorizationHeader: string | string[] | undefined,
): string | undefined {
  if (typeof authorizationHeader === 'string') {
    return authorizationHeader
  }

  return undefined
}

function readBearerToken(
  authorizationHeader: string | undefined,
): string | undefined {
  if (!authorizationHeader?.startsWith(BEARER_PREFIX)) {
    return undefined
  }

  const token = authorizationHeader.slice(BEARER_PREFIX.length).trim()

  if (!token) {
    return undefined
  }

  return token
}

export async function buildContext({
  req,
}: ExpressContextFunctionArgument): Promise<GraphqlContext> {
  const authorizationHeader = readAuthorizationHeader(req.headers.authorization)
  const token = readBearerToken(authorizationHeader)

  if (!token) {
    return {}
  }

  const payload = verifyJwt(token)

  if (!payload) {
    return {}
  }

  return { userId: payload.userId }
}
