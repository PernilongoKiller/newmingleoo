import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function Notifications() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');

  const { data: profile } = await supabase.from('users').select('id').eq('account_id', session.user.id).single();
  if (!profile) return <div className="container">Perfil não encontrado.</div>;

  const { data: notifications } = await supabase
    .from('follows')
    .select('timestamp, is_read, follower:users!follower_id(id, name, avatar_url)')
    .eq('followed_id', profile.id)
    .order('timestamp', { ascending: false });

  await supabase.from('follows').update({ is_read: true }).eq('followed_id', profile.id).eq('is_read', false);

  return (
    <div className="container">
      <h1>Notificações</h1>
      <div className="mt-8 space-y-4">
        {notifications && notifications.length > 0 ? notifications.map((n: any, i) => (
          <div key={i} className="flex items-center gap-4 p-4 rounded-xl border bg-white border-gray-100">
            <img src={n.follower.avatar_url || "/images/1.png"} className="w-12 h-12 rounded-full object-cover" alt={n.follower.name} />
            <div className="flex-1">
              <p><Link href={`/profile/${n.follower.id}`} className="font-bold text-red-500"> {n.follower.name} </Link> te enviou um <strong>Hi5! 👋</strong></p>
              <span className="text-xs text-gray-400">{new Date(n.timestamp).toLocaleString('pt-BR')}</span>
            </div>
          </div>
        )) : <p className="text-center text-gray-500 py-12 italic bg-gray-50 rounded-xl border border-dashed">Sem notificações ainda ^_^</p>}
      </div>
      <Link href="/dashboard" className="back-link block mt-12 text-center font-bold">⬅ Voltar ao dashboard</Link>
    </div>
  );
}
