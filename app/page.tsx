// app/page.tsx
import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl md:text-5xl font-bold">
        Panini Mundial 2026 Tracker
      </h1>
      <p className="text-muted-foreground max-w-md">
        Trackeá tu álbum, marcá tus figuritas y compartí tus faltantes con amigos.
      </p>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/login">Ingresar</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/sign-up">Crear cuenta</Link>
        </Button>
      </div>

      {/* Componente invisible que solo se encarga del redirect si hay sesión */}
      <Suspense fallback={null}>
        <RedirectIfLoggedIn />
      </Suspense>
    </main>
  )
}

async function RedirectIfLoggedIn() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/dashboard')
  return null
}