'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function surpriseMe() {
  const supabase = createServerActionClient({ cookies });

  // Use raw SQL to get a random user ID because Supabase JS client doesn't support RANDOM() natively
  // Alternatively, fetch a few and pick one in JS for simplicity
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
