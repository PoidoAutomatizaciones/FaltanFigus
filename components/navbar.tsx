// components/navbar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ThemeToggle } from './theme-toggle'

type NavbarProps = {
  username: string
  displayName: string | null
}

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/stickers',  label: 'Figuritas' },
  { href: '/settings',  label: 'Ajustes' },
]

export function Navbar({ username, displayName }: NavbarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="border-b sticky top-0 bg-background z-50">
      <nav className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo / Home */}
        <Link href="/dashboard" className="font-bold text-base">
          📔 Panini 2026
        </Link>

        {/* Links - Desktop */}
        <ul className="hidden md:flex gap-1 items-center">
          {links.map(link => {
            const active = pathname === link.href
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`px-3 py-1.5 rounded text-sm transition ${
                    active
                      ? 'bg-foreground text-background'
                      : 'hover:bg-muted'
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            )
          })}
        </ul>

        {/* Usuario - Desktop */}
        <div className="hidden md:flex items-center gap-3">
        <ThemeToggle />
          <span className="text-sm text-muted-foreground">
            @{username}
          </span>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="text-sm px-3 py-1.5 rounded border hover:bg-muted disabled:opacity-50"
          >
            {loggingOut ? '...' : 'Salir'}
          </button>
        </div>

        {/* Menú hamburguesa - Mobile */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2"
          aria-label="Menú"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </nav>

      {/* Menú desplegable - Mobile */}
      {menuOpen && (
        <div className="md:hidden border-t">
          <ul className="px-4 py-3 space-y-1">
            {links.map(link => {
              const active = pathname === link.href
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block px-3 py-2 rounded text-sm ${
                      active
                        ? 'bg-foreground text-background'
                        : 'hover:bg-muted'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
            <li className="border-t mt-2 pt-2">
              <div className="px-3 py-1 text-xs text-muted-foreground">
                Conectado como @{username}
              </div>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full text-left px-3 py-2 rounded text-sm hover:bg-muted disabled:opacity-50"
              >
                {loggingOut ? 'Cerrando...' : 'Cerrar sesión'}
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}