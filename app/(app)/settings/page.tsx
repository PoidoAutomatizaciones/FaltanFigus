// app/(app)/settings/page.tsx
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SettingsForm } from './settings-form'

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Hero header (estático, se renderiza al toque) */}
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">
          Tu cuenta
        </p>
        <h1 className="text-4xl font-bold">
          <span className="shimmer-gold">Ajustes</span>
        </h1>
      </div>

      {/* La parte dinámica (datos del usuario) en su propio Suspense */}
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  )
}

async function SettingsContent() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, display_name, is_public')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return (
      <div className="glass-card rounded-2xl p-6 text-[var(--danger)]">
        Error: no se encontró tu perfil.
      </div>
    )
  }

  return (
    <SettingsForm
      email={user.email ?? ''}
      username={profile.username}
      displayName={profile.display_name}
      isPublic={profile.is_public}
    />
  )
}

function SettingsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="glass-card rounded-2xl h-32 animate-pulse"
        />
      ))}
    </div>
  )
}