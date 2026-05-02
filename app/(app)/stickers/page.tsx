// app/(app)/stickers/page.tsx
import { Suspense } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { StickerCard } from './sticker-card'
import { SearchInput } from './search-input'
import { matchesQuery } from '@/lib/normalize'
import { Flag } from '@/components/flag'

type SearchParams = Promise<{
  country?: string
  status?: string
  q?: string
}>

export default function StickersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Hero header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">
            Tu colección
          </p>
          <h1 className="text-4xl font-bold">
            <span className="shimmer-gold">Figuritas</span>
          </h1>
        </div>
      </div>

      {/* Search en glass — envuelto en Suspense */}
      <div className="glass-strong rounded-2xl p-4">
        <Suspense fallback={<SearchSkeleton />}>
          <SearchInput />
        </Suspense>
      </div>

      {/* Filtros + grilla */}
      <Suspense fallback={<GridSkeleton />}>
        <StickersList searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

function SearchSkeleton() {
  return (
    <div className="h-9 rounded animate-pulse bg-black/5 dark:bg-white/5" />
  )
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="aspect-square glass-card rounded-2xl animate-pulse" />
      ))}
    </div>
  )
}

async function StickersList({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: countries } = await supabase
    .from('countries')
    .select('id, code, name, flag_emoji')
    .order('name')

  let query = supabase
    .from('stickers')
    .select(`
      id, code, player_name, kind, sort_order,
      countries ( code, name, flag_emoji ),
      user_stickers ( owned, duplicates )
    `)
    .order('sort_order')

  if (params.country) {
    const countryRow = countries?.find(c => c.code === params.country)
    if (countryRow) query = query.eq('country_id', countryRow.id)
  }

  const { data: stickers, error } = await query
  if (error) throw error

  // Filtros en memoria (status + búsqueda)
  const filtered = (stickers ?? []).filter(s => {
    const us = s.user_stickers?.[0]
    const owned = us?.owned ?? false
    const dups = us?.duplicates ?? 0

    if (params.status === 'owned' && !owned) return false
    if (params.status === 'missing' && owned) return false
    if (params.status === 'dupes' && dups === 0) return false

    if (params.q) {
      const matches = matchesQuery(
        params.q,
        s.code,
        s.player_name,
        s.countries?.name,
        s.countries?.code,
      )
      if (!matches) return false
    }

    return true
  })

  return (
    <>
      <Filters countries={countries ?? []} current={params} />

      {filtered.length === 0 ? (
        <p className="text-muted-foreground mt-8">
          No hay figuritas que coincidan con los filtros.
        </p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground mb-3">
            {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filtered.map(s => {
              const us = s.user_stickers?.[0]
              return (
                <StickerCard
                  key={s.id}
                  id={s.id}
                  code={s.code}
                  playerName={s.player_name}
                  countryFlag={s.countries?.flag_emoji ?? null}
                  countryCode={s.countries?.code ?? null}
                  kind={s.kind}
                  owned={us?.owned ?? false}
                  duplicates={us?.duplicates ?? 0}
                />
              )
            })}
          </div>
        </>
      )}
    </>
  )
}

function Filters({
  countries,
  current,
}: {
  countries: { id: number; code: string; name: string; flag_emoji: string | null }[]
  current: { country?: string; status?: string; q?: string }
}) {
  const buildHref = (key: 'country' | 'status', value: string | undefined) => {
    const params = new URLSearchParams()
    const country = key === 'country' ? value : current.country
    const status  = key === 'status'  ? value : current.status
    const q       = current.q
    if (country) params.set('country', country)
    if (status)  params.set('status', status)
    if (q)       params.set('q', q)
    const qs = params.toString()
    return qs ? `/stickers?${qs}` : '/stickers'
  }

  const statuses = [
    { key: undefined, label: 'Todas' },
    { key: 'missing', label: 'Faltantes' },
    { key: 'owned',   label: 'Obtenidas' },
    { key: 'dupes',   label: 'Con repes' },
  ] as const

  const pillBase = 'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap'
  const pillActive = 'bg-[var(--argentina-celeste)] text-white shadow-md shadow-[var(--argentina-celeste)]/30'
  const pillIdle = 'glass hover:scale-105'

  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap">
        {statuses.map(s => (
          <Link
            key={s.label}
            href={buildHref('status', s.key)}
            className={`${pillBase} ${current.status === s.key ? pillActive : pillIdle}`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        <Link
          href={buildHref('country', undefined)}
          className={`${pillBase} ${!current.country ? pillActive : pillIdle}`}
        >
          🌍 Todos
        </Link>
        {countries.map(c => (
          <Link
            key={c.code}
            href={buildHref('country', c.code)}
            className={`${pillBase} ${current.country === c.code ? pillActive : pillIdle}`}
          >
            <Flag code={c.code} size="sm" /> {c.code}
          </Link>
        ))}
      </div>
    </div>
  )
}