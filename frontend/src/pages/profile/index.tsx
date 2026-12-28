import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSignOut } from '@/hooks/use-sign-out'
import { getInitials } from '@/lib/initials'
import { useAuthStore } from '@/stores/auth'

export function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const signOut = useSignOut()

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

      <Button variant="outline" className="w-full text-danger" onClick={() => void signOut()}>
        <LogOut aria-hidden="true" />
        Sair da conta
      </Button>
    </section>
  )
}
