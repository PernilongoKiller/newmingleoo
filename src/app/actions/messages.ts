'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function sendMessage(recipientId: string, content: string) {
  const supabase = createServerActionClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) throw new Error("Não autorizado");

  const { data: profile } = await supabase
    .from('users')
    .select('id')
    .eq('account_id', session.user.id)
    .single();

  if (!profile) throw new Error("Perfil não encontrado");

  const { error } = await supabase
    .from('user_messages')
    .insert({
      sender_id: profile.id,
      recipient_id: recipientId,
      content: content.trim(),
      is_read: false
    });

  if (error) throw error;

  revalidatePath(`/messages/${recipientId}`);
}
