// app/(app)/stickers/actions.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function toggleOwned(stickerId: number, owned: boolean) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const { error } = await supabase
    .from('user_stickers')
    .upsert({
      user_id: user.id,
      sticker_id: stickerId,
      owned,
    })

  if (error) throw error

  revalidatePath('/stickers')
  revalidatePath('/dashboard')
}

export async function setDuplicates(stickerId: number, duplicates: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const safe = Math.max(0, duplicates)

  const { error } = await supabase
    .from('user_stickers')
    .upsert({
      user_id: user.id,
      sticker_id: stickerId,
      duplicates: safe,
      owned: safe > 0 ? true : undefined, // si tenés repes, seguro la tenés
    })

  if (error) throw error

  revalidatePath('/stickers')
  revalidatePath('/dashboard')
}