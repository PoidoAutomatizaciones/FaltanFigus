// app/(app)/dashboard/page.tsx
import { Suspense } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Flag } from '@/components/flag'

export default function Dashboard() {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Hero header */}
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">
          Mundial 2026
        </p>
        <h1 className="text-4xl font-bold">
          Tu <span className="shimmer-gold">álbum</span>
        </h1>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  )
}

async function DashboardContent() {
  const supabase = await createClient()

  // Stats globales (función SQL que ya creamos)
  const { data: stats, error: statsError } = await supabase
    .rpc('dashboard_stats')
    .single()
  if (statsError) throw statsError

  // Stats por país (lo calculamos acá)
  const { data: byCountry, error: bcError } = await supabase
    .from('countries')
    .select(`
      id, code, name,
      stickers ( id, user_stickers ( owned ) )
    `)
    .order('name')
  if (bcError) throw bcError

  // Procesar país por país
  const countryStats = (byCountry ?? [])
    .map(c => {
      const total = c.stickers.length
      const owned = c.stickers.filter(s => s.user_stickers?.[0]?.owned).length
      const pct = total === 0 ? 0 : Math.round((owned / total) * 100)
      return { code: c.code, name: c.name, total, owned, pct }
    })
    .filter(c => c.total > 0)
    .sort((a, b) => b.pct - a.pct) // de más completo a menos

  const completed = countryStats.filter(c => c.pct === 100).length
  const closeToFinish = countryStats.filter(c => c.pct >= 75 && c.pct < 100).length

  return (
    <>
      {/* Progreso global */}
      <ProgressHero
        total={stats.total_stickers}
        owned={stats.owned_count}
        pct={Number(stats.completion_pct)}
      />

      {/* Stats principales en grilla */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Obtenidas"
          value={stats.owned_count}
          accent="celeste"
        />
        <StatCard
          label="Faltantes"
          value={stats.missing_count}
          accent="muted"
        />
        <StatCard
          label="Repes"
          value={stats.duplicates_total}
          accent="gold"
          hint={stats.duplicates_total > 0 ? '¡Hay para cambiar!' : undefined}
        />
        <StatCard
          label="Países completos"
          value={`${completed} / 48`}
          accent={completed > 0 ? 'success' : 'muted'}
        />
      </div>

      {/* Highlights */}
      <div className="grid md:grid-cols-2 gap-4">
        {stats.worst_country_code && (
          <HighlightCard
            label="País con más faltantes"
            countryCode={stats.worst_country_code}
            countryName={stats.worst_country_name}
            value={`${stats.worst_country_missing} faltan`}
            href={`/stickers?country=${stats.worst_country_code}&status=missing`}
          />
        )}
        {closeToFinish > 0 && (
          <div className="glass-card rounded-2xl p-5 flex flex-col gap-1">
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
              Cerca de cerrar
            </p>
            <p className="text-2xl font-bold">
              {closeToFinish}{' '}
              <span className="text-sm font-normal text-muted-foreground">
                {closeToFinish === 1 ? 'país a 75%+' : 'países a 75%+'}
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              ¡Foco! Estos están a una mano de completarse.
            </p>
          </div>
        )}
      </div>

      {/* Progreso por país */}
      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-xl font-bold">Por país</h2>
          <Link
            href="/stickers"
            className="text-xs text-[var(--argentina-celeste)] hover:underline font-medium"
          >
            Ver figuritas →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {countryStats.map(c => (
            <CountryProgressCard key={c.code} country={c} />
          ))}
        </div>
      </section>
    </>
  )
}

// ============================================
// COMPONENTS
// ============================================

function ProgressHero({
  total, owned, pct,
}: { total: number; owned: number; pct: number }) {
  return (
    <div className="glass-strong rounded-3xl p-6 md:p-8 relative overflow-hidden">
      {/* Decoración de fondo */}
      <div
        className="absolute -right-20 -top-20 w-64 h-64 rounded-full opacity-20 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, var(--argentina-gold) 0%, transparent 70%)',
        }}
      />

      <div className="relative">
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">
          Progreso del álbum
        </p>

        <div className="flex items-end gap-3 mb-4">
          <span className="text-6xl md:text-7xl font-bold leading-none tabular-nums shimmer-gold">
            {pct}%
          </span>
          <span className="text-sm text-muted-foreground mb-2">
            {owned} de {total} figuritas
          </span>
        </div>

        {/* Barra de progreso */}
        <div className="h-3 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, var(--argentina-celeste) 0%, var(--argentina-gold) 100%)',
              boxShadow: '0 0 12px var(--argentina-celeste)',
            }}
          />
        </div>
      </div>
    </div>
  )
}

type StatCardProps = {
  label: string
  value: string | number
  accent: 'celeste' | 'gold' | 'success' | 'muted'
  hint?: string
}

function StatCard({ label, value, accent, hint }: StatCardProps) {
  const accentColor = {
    celeste: 'var(--argentina-celeste)',
    gold:    'var(--gold)',
    success: 'var(--success)',
    muted:   'var(--muted-foreground)',
  }[accent]

  return (
    <div className="glass-card rounded-2xl p-4 relative overflow-hidden">
      {/* Línea decorativa arriba */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 opacity-60"
        style={{ background: accentColor }}
      />
      <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">
        {label}
      </p>
      <p
        className="text-3xl font-bold tabular-nums leading-none"
        style={{ color: accentColor }}
      >
        {value}
      </p>
      {hint && (
        <p className="text-[10px] text-muted-foreground mt-1.5">{hint}</p>
      )}
    </div>
  )
}

function HighlightCard({
  label, countryCode, countryName, value, href,
}: {
  label: string
  countryCode: string
  countryName: string
  value: string
  href: string
}) {
  return (
    <Link
      href={href}
      className="glass-card rounded-2xl p-5 flex items-center gap-4 group"
    >
      <Flag code={countryCode} size="xl" rounded />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        <p className="text-lg font-bold truncate">{countryName}</p>
        <p className="text-sm text-[var(--argentina-celeste)]">{value}</p>
      </div>
      <span className="text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition">
        →
      </span>
    </Link>
  )
}

function CountryProgressCard({
  country,
}: {
  country: { code: string; name: string; total: number; owned: number; pct: number }
}) {
  const isComplete = country.pct === 100

  return (
    <Link
      href={`/stickers?country=${country.code}`}
      className="glass-card rounded-xl p-3 flex items-center gap-3 group"
    >
      <Flag code={country.code} size="md" rounded />

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <span className="text-sm font-semibold truncate">{country.name}</span>
          <span
            className="text-xs font-bold tabular-nums shrink-0"
            style={{
              color: isComplete
                ? 'var(--gold)'
                : country.pct > 50
                ? 'var(--argentina-celeste)'
                : 'var(--text-muted)',
            }}
          >
            {country.pct}%
          </span>
        </div>

        {/* Mini barra de progreso */}
        <div className="h-1 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${country.pct}%`,
              background: isComplete
                ? 'linear-gradient(90deg, var(--gold), var(--argentina-gold-light))'
                : 'var(--argentina-celeste)',
            }}
          />
        </div>

        <p className="text-[10px] text-muted-foreground mt-1 tabular-nums">
          {country.owned} / {country.total}
        </p>
      </div>

      {isComplete && (
        <span className="text-base" title="¡Completo!">⭐</span>
      )}
    </Link>
  )
}

// ============================================
// SKELETON
// ============================================

function DashboardSkeleton() {
  return (
    <>
      <div className="glass-strong rounded-3xl p-8 h-40 animate-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card rounded-2xl h-24 animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="glass-card rounded-xl h-16 animate-pulse" />
        ))}
      </div>
    </>
  )
}