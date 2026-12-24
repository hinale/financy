import { cn } from '@/lib/cn'

type LogoProps = {
  className?: string
}

export function LogoMark({ className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('size-8 text-brand-base', className)}
    >
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="3" />
      <circle cx="21" cy="21" r="8" stroke="currentColor" strokeWidth="3" />
      <path
        d="M9.5 8.5 11.5 7v8"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({ className }: LogoProps) {
  return (
    <span
      role="img"
      aria-label="Financy"
      className={cn('inline-flex items-center gap-2 text-brand-base', className)}
    >
      <LogoMark />
      <svg
        viewBox="0 0 104 20"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-5 w-auto"
      >
        <text
          x="0"
          y="17"
          fill="currentColor"
          fontFamily="Inter Variable, Inter, sans-serif"
          fontSize="19"
          fontWeight="800"
          letterSpacing="1"
        >
          FINANCY
        </text>
      </svg>
    </span>
  )
}
