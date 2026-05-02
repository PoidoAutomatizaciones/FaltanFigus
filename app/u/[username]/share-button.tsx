// app/u/[username]/share-button.tsx
'use client'

import { useState } from 'react'

type Item = {
  sticker_code: string
  country_code: string | null
  owned: boolean
  duplicates: number
}

type Props = {
  username: string
  displayName: string
  missing: Item[]
  dupes: Item[]
}

export function ShareButton({ username, displayName, missing, dupes }: Props) {
  const [copied, setCopied] = useState(false)

  function buildText() {
    const lines: string[] = []
    lines.push(`📔 Álbum de ${displayName} (@${username})`)
    lines.push('')

    if (missing.length > 0) {
      // Agrupamos por país
      const byCountry = missing.reduce((acc, item) => {
        const key = item.country_code ?? 'OTROS'
        if (!acc[key]) acc[key] = []
        acc[key].push(item.sticker_code)
        return acc
      }, {} as Record<string, string[]>)

      lines.push(`❌ Faltan (${missing.length}):`)
      Object.entries(byCountry)
        .sort(([a], [b]) => a.localeCompare(b))
        .forEach(([country, codes]) => {
          lines.push(`${country}: ${codes.join(', ')}`)
        })
      lines.push('')
    }

    if (dupes.length > 0) {
      lines.push(`🔁 Repes (${dupes.length}):`)
      lines.push(dupes.map(d => `${d.sticker_code} (×${d.duplicates})`).join(', '))
      lines.push('')
    }

    if (typeof window !== 'undefined') {
      lines.push(`👉 ${window.location.origin}/u/${username}`)
    }

    return lines.join('\n')
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildText())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert('No se pudo copiar. Probá copiar el link manualmente.')
    }
  }

  function handleWhatsApp() {
    const text = encodeURIComponent(buildText())
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  return (
    <div className="flex gap-2 flex-wrap">
      <button
        onClick={handleCopy}
        className="px-4 py-2 rounded bg-foreground text-background text-sm font-medium hover:opacity-90"
      >
        {copied ? '✓ Copiado' : '📋 Copiar texto'}
      </button>
      <button
        onClick={handleWhatsApp}
        className="px-4 py-2 rounded bg-green-600 text-white text-sm font-medium hover:bg-green-700"
      >
        💬 Enviar por WhatsApp
      </button>
    </div>
  )
}