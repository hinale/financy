import { Eye, EyeOff, Lock } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import { Input } from '@/components/ui/input'

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'icon' | 'endAdornment'>

export function PasswordInput({ disabled, ...props }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)
  const VisibilityIcon = isVisible ? EyeOff : Eye

  return (
    <Input
      {...props}
      disabled={disabled}
      icon={Lock}
      type={isVisible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          disabled={disabled}
          aria-label={isVisible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={isVisible}
          onClick={() => setIsVisible((current) => !current)}
          className="shrink-0 rounded text-gray-400 transition-colors outline-none hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-brand-base disabled:pointer-events-none"
        >
          <VisibilityIcon aria-hidden="true" className="size-4" />
        </button>
      }
    />
  )
}
