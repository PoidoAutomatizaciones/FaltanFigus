// app/u/[username]/page.tsx
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ShareButton } from './share-button'

type PageProps = {
  params: Promise<{ username: string }>
}

// 🔑 La page es 100% sincrónica y estática.
// NO toca params, NO toca cookies, NO toca nada dinámico.
export default function PublicProfile({ params }: PageProps) {
  return (
    <main className="max-w-3xl mx-auto p-6">
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent params={params} />
      </Suspense>

      {/* Footer estático, no depende de datos */}
      <footer className="text-center text-xs text-muted-foreground border-t pt-6 mt-12">
        <Link href="/" className="hover:underline">
          Panini Mundial 2026 Tracker
        </Link>
      </footer>
    </main>
  )
}

// 🔑 Acá adentro sí: leemos params, fetchemos datos, todo lo dinámico.
async function ProfileContent({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const supabase = await createClient()
  const { data, error } = await supabase
    .rpc('public_collection', { p_username: username })

  if (error) throw error
  if (!data || data.length === 0) notFound()

  const displayName = data[0].display_name ?? data[0].username
  const total = data.length
  const owned = data.filter(d => d.owned).length
  const missing = data.filter(d => !d.owned)
  const dupes = data.filter(d => d.duplicates > 0)
  const completionPct = total === 0 ? 0 : Math.round((owned / total) * 1000) / 10

  const missingByCountry = missing.reduce((acc, item) => {
    const key = item.country_code ?? 'OTROS'
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {} as Record<string, typeof data>)

  return (
    <>
      {/* Header */}
      <header className="mb-8">
        <p className="text-sm text-muted-foreground">@{username}</p>
        <h1 className="text-3xl font-bold mt-1">{displayName}</h1>
        <p className="text-muted-foreground mt-2">
          {owned} de {total} figuritas — {completionPct}% completado
        </p>
      </header>

      {/* Botón de compartir */}
      <div className="mb-8">
        <ShareButton
          username={username}
          displayName={displayName}
          missing={missing}
          dupes={dupes}
        />
      </div>

      {/* Faltantes */}
      <section className="mb-12">
        <h2 className="text-xl font-bold mb-4">
          Faltantes ({missing.length})
        </h2>
        {missing.length === 0 ? (
          <p className="text-muted-foreground">¡Tiene el álbum completo! 🎉</p>
        ) : (
          <div className="space-y-4">
            {Object.entries(missingByCountry)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([countryCode, items]) => (
                <div key={countryCode} className="rounded-lg border p-4">
                  <h3 className="font-semibold mb-2">
                    {countryCode}{' '}
                    <span className="text-muted-foreground text-sm font-normal">
                      — {items.length} faltan
                    </span>
                  </h3>
                  <p className="text-sm font-mono text-muted-foreground">
                    {items.map(i => i.sticker_code).join(', ')}
                  </p>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Repes */}
      <section className="mb-12">
        <h2 className="text-xl font-bold mb-4">
          Repetidas ({dupes.length})
        </h2>
        {dupes.length === 0 ? (
          <p className="text-muted-foreground">No tiene repes para cambiar.</p>
        ) : (
          <div className="rounded-lg border p-4">
            <p className="text-sm font-mono">
              {dupes.map(d => `${d.sticker_code} (×${d.duplicates})`).join(', ')}
            </p>
          </div>
        )}
      </section>
    </>
  )
}

function ProfileSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="h-4 w-24 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
        <div className="h-9 w-48 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
        <div className="h-4 w-64 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
      </div>
      <div className="h-10 w-72 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 rounded-lg bg-black/5 dark:bg-white/5 animate-pulse" />
        ))}
      </div>
    </div>
  )
}