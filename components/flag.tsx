// components/flag.tsx
import { getFlagClass } from '@/lib/flag-codes'

type FlagProps = {
  code: string | null | undefined
  size?: 'sm' | 'md' | 'lg' | 'xl'
  rounded?: boolean
  className?: string
}

const sizeMap = {
  sm: 'text-base',     // ~16px
  md: 'text-xl',       // ~20px
  lg: 'text-3xl',      // ~30px
  xl: 'text-6xl',      // ~60px
}

export function Flag({ code, size = 'md', rounded = false, className = '' }: FlagProps) {
  const flagClass = getFlagClass(code)
  if (!flagClass) return null

  return (
    <span
      className={`${flagClass} ${rounded ? 'fis' : ''} ${sizeMap[size]} ${className}`}
      aria-label={code ?? undefined}
    />
  )
}