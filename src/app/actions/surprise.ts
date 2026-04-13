'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function surpriseMe() {
  const supabase = await createClient();

  const { data: users } = await supabase
    .from('users')
    .select('id')
    .limit(100);

  if (!users || users.length === 0) {
    redirect('/dashboard');
  }

  const randomUser = users[Math.floor(Math.random() * users.length)];
  
  redirect(`/profile/${randomUser.id}`);
}
