'use client'

import { useOptimistic, useTransition } from 'react'
import { toggleOwned, setDuplicates } from './action'
import { Flag } from '@/components/flag'

type StickerCardProps = {
  id: number
  code: string
  playerName: string | null
  countryFlag: string | null
  countryCode: string | null
  kind: string
  owned: boolean
  duplicates: number
}

export function StickerCard({
  id, code, playerName, countryCode, kind, owned, duplicates,
}: StickerCardProps) {
  const [isPending, startTransition] = useTransition()

  const [optimisticState, setOptimisticState] = useOptimistic(
    { owned, duplicates },
    (state, update: Partial<{ owned: boolean; duplicates: number }>) => ({
      ...state, ...update,
    })
  )

  function handleToggle() {
    const next = !optimisticState.owned
    startTransition(async () => {
      setOptimisticState({ owned: next })
      await toggleOwned(id, next)
    })
  }

  function handleDupChange(delta: number) {
    const next = Math.max(0, optimisticState.duplicates + delta)
    startTransition(async () => {
      setOptimisticState({
        duplicates: next,
        owned: next > 0 ? true : optimisticState.owned,
      })
      await setDuplicates(id, next)
    })
  }

  const label =
    kind === 'badge' ? 'Escudo' :
    kind === 'team_photo' ? 'Foto grupal' :
    kind === 'special' ? (playerName ?? 'Especial') :
    playerName ?? '—'

  const isOwned = optimisticState.owned
  const dups = optimisticState.duplicates

  return (
    <div
      className={`
        group relative rounded-2xl p-3 sm:p-4 overflow-hidden flex flex-col
        glass-card cursor-pointer
        min-h-[180px] sm:min-h-[200px]
        ${isOwned ? 'ring-2 ring-[var(--argentina-celeste)]' : ''}
        ${isPending ? 'opacity-80' : ''}
      `}
    >
      {/* Halo dorado si tiene la figurita */}
      {isOwned && (
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 50% 30%, var(--argentina-gold) 0%, transparent 60%)',
          }}
        />
      )}

      {/* Bandera grande de fondo */}
      {countryCode && (
        <div
          className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none"
          aria-hidden
        >
          <Flag code={countryCode} size="xl" />
        </div>
      )}

      {/* Header: código + país */}
      <div className="relative flex items-start justify-between mb-2 shrink-0">
        <span className="text-[10px] font-mono font-bold tracking-wider opacity-60">
          {code}
        </span>
        {countryCode && (
          <span className="text-xs flex items-center gap-1.5">
            <Flag code={countryCode} size="sm" rounded />
            <span className="font-medium opacity-70">{countryCode}</span>
          </span>
        )}
      </div>

      {/* Nombre - flex-1 con min-h-0 para que no empuje */}
      <div className="relative flex-1 flex items-center min-h-0 py-2">
        <h3 className="text-xs sm:text-sm font-semibold leading-tight line-clamp-3">
          {label}
        </h3>
      </div>

      {/* Footer: botón + repes - shrink-0 para que NUNCA se corte */}
      <div className="relative space-y-2 shrink-0 mt-2">
        <button
          onClick={handleToggle}
          disabled={isPending}
          className={`
            w-full py-2 rounded-lg text-xs font-semibold transition-all
            ${isOwned
              ? 'bg-[var(--argentina-celeste)] text-white shadow-lg shadow-[var(--argentina-celeste)]/30'
              : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10'}
          `}
        >
          {isOwned ? '✓ La tengo' : 'Marcar'}
        </button>

        {(isOwned || dups > 0) && (
          <div className="flex items-center justify-between text-[10px]">
            <span className="opacity-60 uppercase tracking-wider font-medium">
              Repes
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleDupChange(-1)}
                disabled={dups === 0 || isPending}
                className="w-5 h-5 rounded-md bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 text-xs font-bold flex items-center justify-center"
              >−</button>
              <span className={`w-5 text-center font-bold tabular-nums ${dups > 0 ? 'text-[var(--gold)]' : ''}`}>
                {dups}
              </span>
              <button
                onClick={() => handleDupChange(1)}
                disabled={isPending}
                className="w-5 h-5 rounded-md bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs font-bold flex items-center justify-center"
              >+</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}