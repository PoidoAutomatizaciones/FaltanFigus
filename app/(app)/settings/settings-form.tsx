// app/(app)/settings/settings-form.tsx
'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { updateUsername, updateDisplayName, togglePublic } from './actions'

type Props = {
  email: string
  username: string
  displayName: string | null
  isPublic: boolean
}

export function SettingsForm({ email, username, displayName, isPublic }: Props) {
  const [isPending, startTransition] = useTransition()

  const [usernameMsg, setUsernameMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [displayMsg, setDisplayMsg]   = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [publicState, setPublicState] = useState(isPublic)
  const [currentUsername, setCurrentUsername] = useState(username)

  function handleUsername(formData: FormData) {
    setUsernameMsg(null)
    const newUsername = String(formData.get('username') ?? '').trim().toLowerCase()
    startTransition(async () => {
      const result = await updateUsername(formData)
      if (result.ok) {
        setCurrentUsername(newUsername)
        setUsernameMsg({ type: 'ok', text: 'Username actualizado' })
      } else {
        setUsernameMsg({ type: 'err', text: result.error })
      }
    })
  }

  function handleDisplay(formData: FormData) {
    setDisplayMsg(null)
    startTransition(async () => {
      const result = await updateDisplayName(formData)
      setDisplayMsg(result.ok
        ? { type: 'ok', text: 'Nombre actualizado' }
        : { type: 'err', text: result.error }
      )
    })
  }

  function handleToggle() {
    const newValue = !publicState
    setPublicState(newValue)
    startTransition(async () => {
      const result = await togglePublic(newValue)
      if (!result.ok) setPublicState(!newValue)
    })
  }

  return (
    <div className="space-y-4">
      {/* Email (read-only) */}
      <SettingsCard
        title="Email"
        description="Tu cuenta está asociada a este correo."
      >
        <div className="flex items-center gap-3 p-3 rounded-xl bg-black/5 dark:bg-white/5">
          <span className="text-base">📧</span>
          <span className="text-sm font-medium truncate">{email}</span>
        </div>
      </SettingsCard>

      {/* Username */}
      <SettingsCard
        title="Username"
        description={
          <>
            Aparece en tu link público:{' '}
            <Link
              href={`/u/${currentUsername}`}
              target="_blank"
              className="text-[var(--argentina-celeste)] hover:underline font-medium"
            >
              /u/{currentUsername} ↗
            </Link>
          </>
        }
      >
        <form action={handleUsername} className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                @
              </span>
              <input
                id="username"
                name="username"
                type="text"
                defaultValue={username}
                minLength={3}
                maxLength={20}
                pattern="[a-z0-9_]+"
                required
                className="w-full pl-7 pr-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-[var(--argentina-celeste)] focus:bg-transparent outline-none text-sm transition"
              />
            </div>
            <SubmitButton isPending={isPending}>Guardar</SubmitButton>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Entre 3 y 20 caracteres. Solo letras minúsculas, números y guion bajo.
          </p>
          <FieldMessage msg={usernameMsg} />
        </form>
      </SettingsCard>

      {/* Display name */}
      <SettingsCard
        title="Nombre para mostrar"
        description="Es opcional. Lo que ven tus amigos cuando abren tu link."
      >
        <form action={handleDisplay} className="space-y-3">
          <div className="flex gap-2">
            <input
              id="display_name"
              name="display_name"
              type="text"
              defaultValue={displayName ?? ''}
              maxLength={50}
              placeholder="Ej: Santiago"
              className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-[var(--argentina-celeste)] focus:bg-transparent outline-none text-sm transition"
            />
            <SubmitButton isPending={isPending}>Guardar</SubmitButton>
          </div>
          <FieldMessage msg={displayMsg} />
        </form>
      </SettingsCard>

      {/* Toggle público */}
      <SettingsCard
        title="Perfil público"
        description={
          publicState
            ? 'Cualquiera con el link puede ver tus faltantes y repes.'
            : 'Tu perfil está oculto. El link público no funciona.'
        }
        accent={publicState ? 'celeste' : undefined}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={`text-2xl transition ${publicState ? '' : 'grayscale opacity-50'}`}>
              {publicState ? '🌐' : '🔒'}
            </span>
            <div>
              <p className="text-sm font-semibold">
                {publicState ? 'Visible' : 'Privado'}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {publicState ? 'Activado' : 'Desactivado'}
              </p>
            </div>
          </div>

          <Toggle on={publicState} onClick={handleToggle} disabled={isPending} />
        </div>
      </SettingsCard>
    </div>
  )
}

// ============================================
// SUB-COMPONENTS
// ============================================

function SettingsCard({
  title,
  description,
  children,
  accent,
}: {
  title: string
  description: React.ReactNode
  children: React.ReactNode
  accent?: 'celeste'
}) {
  return (
    <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
      {accent === 'celeste' && (
        <div
          className="absolute top-0 left-0 right-0 h-0.5 opacity-60"
          style={{ background: 'var(--argentina-celeste)' }}
        />
      )}
      <div className="mb-4">
        <h2 className="text-base font-semibold mb-0.5">{title}</h2>
        <p className="text-[12px] text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  )
}

function SubmitButton({
  children,
  isPending,
}: {
  children: React.ReactNode
  isPending: boolean
}) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className="px-4 py-2 rounded-xl text-sm font-semibold transition bg-[var(--argentina-celeste)] text-white shadow-md shadow-[var(--argentina-celeste)]/30 hover:shadow-lg hover:shadow-[var(--argentina-celeste)]/40 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isPending ? '...' : children}
    </button>
  )
}

function FieldMessage({
  msg,
}: {
  msg: { type: 'ok' | 'err'; text: string } | null
}) {
  if (!msg) return null
  return (
    <p
      className={`text-xs flex items-center gap-1.5 ${
        msg.type === 'ok' ? 'text-[var(--success)]' : 'text-[var(--danger)]'
      }`}
    >
      <span>{msg.type === 'ok' ? '✓' : '✕'}</span>
      {msg.text}
    </p>
  )
}

function Toggle({
  on,
  onClick,
  disabled,
}: {
  on: boolean
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition disabled:opacity-50 ${
        on
          ? 'bg-[var(--argentina-celeste)] shadow-md shadow-[var(--argentina-celeste)]/40'
          : 'bg-black/10 dark:bg-white/10'
      }`}
      aria-pressed={on}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition ${
          on ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}