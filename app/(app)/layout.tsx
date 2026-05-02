// app/(app)/layout.tsx
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/navbar'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<NavbarSkeleton />}>
        <NavbarWithData />
      </Suspense>
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}

async function NavbarWithData() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, display_name')
    .eq('id', user.id)
    .single()

  return (
    <Navbar
      username={profile?.username ?? 'usuario'}
      displayName={profile?.display_name ?? null}
    />
  )
}

function NavbarSkeleton() {
  return (
    <header className="border-b sticky top-0 bg-background z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center">
        <span className="font-bold text-base">📔 Panini 2026</span>
      </div>
    </header>
  )
}