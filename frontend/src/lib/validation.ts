import { z } from 'zod'

const INVALID_EMAIL_MESSAGE = 'Informe um e-mail válido'

export const EMAIL_FIELD_SCHEMA = z.string().trim().pipe(z.email(INVALID_EMAIL_MESSAGE))
