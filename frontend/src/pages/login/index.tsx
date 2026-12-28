import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@apollo/client/react'
import { LoaderCircle, Mail, UserRoundPlus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { AuthDivider, AuthLayout } from '@/components/layout/auth-layout'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { LOGIN_MUTATION } from '@/graphql/mutations/auth'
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

const INVALID_CREDENTIALS_MESSAGE = 'E-mail ou senha inválidos.'
const PASSWORD_RECOVERY_UNAVAILABLE_MESSAGE = 'A recuperação de senha ainda não está disponível.'

const LOGIN_SCHEMA = z.object({
  email: EMAIL_FIELD_SCHEMA,
  password: z.string().min(1, 'Informe sua senha'),
  rememberMe: z.boolean(),
})

type LoginFormValues = z.infer<typeof LOGIN_SCHEMA>

export function LoginPage() {
  const startSession = useAuthStore((state) => state.startSession)
  const [login] = useMutation(LOGIN_MUTATION)
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LOGIN_SCHEMA),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  function clearCredentialsError() {
    clearErrors('root')
  }

  async function handleLogin({ email, password, rememberMe }: LoginFormValues) {
    try {
      const { data } = await login({ variables: { data: { email, password } } })

      if (!data) {
        toast.error(REQUEST_FAILED_MESSAGE)
        return
      }

      startSession({
        token: data.login.token,
        user: toSessionUser(data.login.user),
        rememberMe,
      })
    } catch (error) {
      if (hasGraphqlErrorCode(error, GRAPHQL_ERROR_CODE.BAD_USER_INPUT)) {
        setError('root', { message: INVALID_CREDENTIALS_MESSAGE })
        return
      }

      toast.error(REQUEST_FAILED_MESSAGE)
    }
  }

  return (
    <AuthLayout title="Fazer login" description="Entre na sua conta para continuar">
      <form noValidate onSubmit={handleSubmit(handleLogin)} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <Input
            label="E-mail"
            icon={Mail}
            type="email"
            autoComplete="email"
            placeholder="mail@exemplo.com"
            errorMessage={errors.email?.message}
            {...register('email', { onChange: clearCredentialsError })}
          />
          <PasswordInput
            label="Senha"
            autoComplete="current-password"
            placeholder="Digite sua senha"
            errorMessage={errors.password?.message}
            {...register('password', { onChange: clearCredentialsError })}
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <Checkbox label="Lembrar-me" {...register('rememberMe')} />
          <Button
            variant="link"
            size="sm"
            onClick={() => toast.info(PASSWORD_RECOVERY_UNAVAILABLE_MESSAGE)}
          >
            Recuperar senha
          </Button>
        </div>

        {errors.root?.message && (
          <p role="alert" className="text-center text-sm font-medium text-danger">
            {errors.root.message}
          </p>
        )}

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin" />}
          Entrar
        </Button>
      </form>

      <div className="flex flex-col gap-4">
        <AuthDivider />
        <p className="text-center text-sm text-gray-600">Ainda não tem uma conta?</p>
        <Link to={ROUTE_PATH.REGISTER} className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}>
          <UserRoundPlus aria-hidden="true" />
          Criar conta
        </Link>
      </div>
    </AuthLayout>
  )
}
