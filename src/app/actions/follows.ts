'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function toggleHi5(targetUserId: string) {
  const supabase = createServerActionClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) throw new Error("Você precisa estar logado para dar um Hi5!");

  // 1. Get current user's profile ID
  const { data: profile } = await supabase
    .from('users')
    .select('id')
    .eq('account_id', session.user.id)
    .single();

  if (!profile) throw new Error("Perfil não encontrado.");

  // 2. Check if already following (Hi5'd)
  const { data: existingFollow } = await supabase
    .from('follows')
    .select('*')
    .eq('follower_id', profile.id)
    .eq('followed_id', targetUserId)
    .single();

  if (existingFollow) {
    // Unfollow (Remove Hi5)
    await supabase
      .from('follows')
      .delete()
      .eq('follower_id', profile.id)
      .eq('followed_id', targetUserId);
  } else {
    // Follow (Give Hi5)
    await supabase
      .from('follows')
      .insert({
        follower_id: profile.id,
        followed_id: targetUserId,
        is_read: false
      });
  }

  // 3. Refresh the profile page to show the updated button state
  revalidatePath(`/profile/${targetUserId}`);
}
