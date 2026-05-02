// app/(app)/settings/actions.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string }

export async function updateUsername(formData: FormData): Promise<ActionResult> {
  const username = String(formData.get('username') ?? '').trim().toLowerCase()

  // Validación que coincide con el CHECK de la base: ^[a-z0-9_]{3,20}$
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return {
      ok: false,
      error: 'El username debe tener entre 3 y 20 caracteres, solo letras minúsculas, números y guion bajo.',
    }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'No autenticado' }

  const { error } = await supabase
    .from('profiles')
    .update({ username })
    .eq('id', user.id)

  if (error) {
    // 23505 = unique_violation: alguien más ya tiene ese username
    if (error.code === '23505') {
      return { ok: false, error: 'Ese username ya está en uso. Probá otro.' }
    }
    return { ok: false, error: error.message }
  }

  revalidatePath('/settings')
  return { ok: true }
}

export async function updateDisplayName(formData: FormData): Promise<ActionResult> {
  const displayName = String(formData.get('display_name') ?? '').trim() || null

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'No autenticado' }

  const { error } = await supabase
    .from('profiles')
    .update({ display_name: displayName })
    .eq('id', user.id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/settings')
  return { ok: true }
}

export async function togglePublic(isPublic: boolean): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'No autenticado' }

  const { error } = await supabase
    .from('profiles')
    .update({ is_public: isPublic })
    .eq('id', user.id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/settings')
  return { ok: true }
}