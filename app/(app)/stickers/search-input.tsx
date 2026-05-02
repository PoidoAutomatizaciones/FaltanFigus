// app/(app)/stickers/search-input.tsx
'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useState, useTransition, useEffect } from 'react'

export function SearchInput() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [value, setValue] = useState(searchParams.get('q') ?? '')
  const [isPending, startTransition] = useTransition()

  // Debounce: esperamos a que pare de tipear antes de updatear la URL
  useEffect(() => {
    const handle = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (value.trim()) {
        params.set('q', value.trim())
      } else {
        params.delete('q')
      }
      const qs = params.toString()
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname)
      })
    }, 250) // 250ms de debounce: rápido pero evita updatear en cada tecla

    return () => clearTimeout(handle)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Buscar: messi, mbappe, arg17..."
        className="w-full bg-transparent border-0 outline-0 px-1 py-1 text-sm placeholder:text-muted-foreground"
      />
      {value && (
        <button
          onClick={() => setValue('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-lg leading-none"
          aria-label="Limpiar"
        >
          ×
        </button>
      )}
      {isPending && (
        <div className="absolute right-9 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
          ...
        </div>
      )}
    </div>
  )
}