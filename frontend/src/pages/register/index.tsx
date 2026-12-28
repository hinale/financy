import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@apollo/client/react'
import { LoaderCircle, LogIn, Mail, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { AuthDivider, AuthLayout } from '@/components/layout/auth-layout'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { REGISTER_MUTATION } from '@/graphql/mutations/auth'
import { cn } from '@/lib/cn'
import {
  GRAPHQL_ERROR_CODE,
  hasGraphqlErrorCode,
  REQUEST_FAILED_MESSAGE,
} from '@/lib/graphql-error'
import { toSessionUser } from '@/lib/session'
import { EMAIL_FIELD_SCHEMA } from '@/lib/validation'
import { ROUTE_PATH } from '@/routes/paths'
import { useAuthStore } from '@/stores/auth'

const MINIMUM_PASSWORD_LENGTH = 8
const PASSWORD_LENGTH_MESSAGE = `A senha deve ter no mínimo ${MINIMUM_PASSWORD_LENGTH} caracteres`
const EMAIL_ALREADY_REGISTERED_MESSAGE = 'Este e-mail já está cadastrado.'

const REGISTER_SCHEMA = z.object({
  name: z.string().trim().min(1, 'Informe seu nome completo'),
  email: EMAIL_FIELD_SCHEMA,
  password: z.string().min(MINIMUM_PASSWORD_LENGTH, PASSWORD_LENGTH_MESSAGE),
})

type RegisterFormValues = z.infer<typeof REGISTER_SCHEMA>

export function RegisterPage() {
  const navigate = useNavigate()
  const startSession = useAuthStore((state) => state.startSession)
  const [registerAccount] = useMutation(REGISTER_MUTATION)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(REGISTER_SCHEMA),
    defaultValues: { name: '', email: '', password: '' },
  })

  async function handleRegister(values: RegisterFormValues) {
    try {
      const { data } = await registerAccount({ variables: { data: values } })

      if (!data) {
        toast.error(REQUEST_FAILED_MESSAGE)
        return
      }

      startSession({
        token: data.register.token,
        user: toSessionUser(data.register.user),
        rememberMe: false,
      })
      navigate(ROUTE_PATH.ROOT, { replace: true })
    } catch (error) {
      if (hasGraphqlErrorCode(error, GRAPHQL_ERROR_CODE.CONFLICT)) {
        setError('email', { message: EMAIL_ALREADY_REGISTERED_MESSAGE })
        return
      }

      toast.error(REQUEST_FAILED_MESSAGE)
    }
  }

  return (
    <AuthLayout title="Criar conta" description="Comece a controlar suas finanças ainda hoje">
      <form noValidate onSubmit={handleSubmit(handleRegister)} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <Input
            label="Nome completo"
            icon={UserRound}
            autoComplete="name"
            placeholder="Seu nome completo"
            errorMessage={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="E-mail"
            icon={Mail}
            type="email"
            autoComplete="email"
            placeholder="mail@exemplo.com"
            errorMessage={errors.email?.message}
            {...register('email')}
          />
          <PasswordInput
            label="Senha"
            autoComplete="new-password"
            placeholder="Digite sua senha"
            helperText={PASSWORD_LENGTH_MESSAGE}
            errorMessage={errors.password?.message}
            {...register('password')}
          />
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin" />}
          Cadastrar
        </Button>
      </form>

      <div className="flex flex-col gap-4">
        <AuthDivider />
        <p className="text-center text-sm text-gray-600">Já tem uma conta?</p>
        <Link to={ROUTE_PATH.ROOT} className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}>
          <LogIn aria-hidden="true" />
          Fazer login
        </Link>
      </div>
    </AuthLayout>
  )
}
