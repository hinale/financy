import { useMutation } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, LogOut, Mail, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { UPDATE_PROFILE_MUTATION } from '@/graphql/mutations/auth'
import { useSignOut } from '@/hooks/use-sign-out'
import { REQUEST_FAILED_MESSAGE } from '@/lib/graphql-error'
import { getInitials } from '@/lib/initials'
import { toSessionUser } from '@/lib/session'
import { useAuthStore } from '@/stores/auth'

const NAME_REQUIRED_MESSAGE = 'Informe seu nome completo'
const EMAIL_LOCKED_MESSAGE = 'O e-mail não pode ser alterado'
const PROFILE_UPDATED_MESSAGE = 'Nome atualizado com sucesso.'
const NAME_PLACEHOLDER = 'Seu nome completo'

const PROFILE_FORM_SCHEMA = z.object({
  name: z.string().trim().min(1, NAME_REQUIRED_MESSAGE),
})

type ProfileFormValues = z.infer<typeof PROFILE_FORM_SCHEMA>

export function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const updateUser = useAuthStore((state) => state.updateUser)
  const signOut = useSignOut()
  const [updateProfile] = useMutation(UPDATE_PROFILE_MUTATION)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(PROFILE_FORM_SCHEMA),
    defaultValues: { name: user?.name ?? '' },
  })

  useEffect(() => {
    if (!user) {
      return
    }

    reset({ name: user.name })
  }, [reset, user?.id, user?.name])

  async function handleUpdateProfile({ name }: ProfileFormValues) {
    try {
      const { data } = await updateProfile({ variables: { data: { name } } })

      if (!data) {
        toast.error(REQUEST_FAILED_MESSAGE)
        return
      }

      updateUser(toSessionUser(data.updateProfile))
      toast.success(PROFILE_UPDATED_MESSAGE)
    } catch {
      toast.error(REQUEST_FAILED_MESSAGE)
    }
  }

  if (!user) {
    return null
  }

  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col items-center gap-2 border-b border-gray-200 pb-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-gray-200 text-xl font-semibold text-gray-800">
          {getInitials(user.name)}
        </span>
        <h1 className="text-lg font-semibold text-gray-800">{user.name}</h1>
        <p className="text-sm text-gray-600">{user.email}</p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit(handleUpdateProfile)}
        className="flex flex-col gap-4"
      >
        <Input
          label="Nome completo"
          icon={UserRound}
          autoComplete="name"
          placeholder={NAME_PLACEHOLDER}
          errorMessage={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="E-mail"
          icon={Mail}
          type="email"
          value={user.email}
          disabled
          helperText={EMAIL_LOCKED_MESSAGE}
          readOnly
        />
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <UserRound aria-hidden="true" />
          )}
          Salvar alterações
        </Button>
      </form>

      <Button
        variant="outline"
        className="w-full text-danger"
        onClick={() => void signOut()}
      >
        <LogOut aria-hidden="true" />
        Sair da conta
      </Button>
    </section>
  )
}
