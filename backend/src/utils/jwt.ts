import jwt, {
  type JwtPayload as JsonWebTokenPayload,
  type SignOptions,
} from 'jsonwebtoken'
import { env } from '../env.js'

const JWT_EXPIRES_IN: SignOptions['expiresIn'] = '1d'

export type AuthTokenPayload = {
  userId: string
}

function isAuthTokenPayload(
  payload: string | JsonWebTokenPayload,
): payload is JsonWebTokenPayload & AuthTokenPayload {
  return (
    typeof payload !== 'string' &&
    typeof payload.userId === 'string' &&
    payload.userId.length > 0
  )
}

export function signJwt(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: JWT_EXPIRES_IN })
}

export function verifyJwt(token: string): AuthTokenPayload | undefined {
  try {
    const payload = jwt.verify(token, env.jwtSecret)

    if (!isAuthTokenPayload(payload)) {
      return undefined
    }

    return { userId: payload.userId }
  } catch (error: unknown) {
    return undefined
  }
}
