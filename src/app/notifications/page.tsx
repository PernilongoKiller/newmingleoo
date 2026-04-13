import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function Notifications() {
  const supabase = createServerComponentClient({ cookies });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect('/login');
  }

  // 1. Get user profile ID
  const { data: profile } = await supabase
    .from('users')
    .select('id')
    .eq('account_id', session.user.id)
    .single();

  if (!profile) return <div className="container">Perfil não encontrado.</div>;

  // 2. Fetch follows where this user is the followed one (notifications of who Hi5'd them)
  const { data: notifications, error } = await supabase
    .from('follows')
    .select(`
      timestamp,
      is_read,
      follower:users!follower_id(id, name, avatar_url)
    `)
    .eq('followed_id', profile.id)
    .order('timestamp', { ascending: false });

  if (error) {
    console.error("Error fetching notifications:", error);
  }

  // 3. Mark as read (optional logic - can be done in a separate action or here)
  await supabase
    .from('follows')
    .update({ is_read: true })
    .eq('followed_id', profile.id)
    .eq('is_read', false);

  return (
    <div className="container">
      <div className="beta-warning">
        🚧 Estamos em beta. Bugs podem acontecer!
      </div>

      <h1>Notificações</h1>

      <div className="mt-8 space-y-4">
        {notifications && notifications.length > 0 ? (
          notifications.map((n: any, i) => (
            <div 
              key={i} 
              className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                n.is_read ? 'bg-white border-gray-100' : 'bg-red-50 border-red-100'
              }`}
            >
              <img 
                src={n.follower.avatar_url || "/images/1.png"} 
                alt={n.follower.name} 
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
              />
              <div className="flex-1">
                <p className="text-gray-800">
                  <Link href={`/profile/${n.follower.id}`} className="font-bold text-red-500 hover:underline">
                    {n.follower.name}
                  </Link>
                  {' '}te enviou um <strong>Hi5! 👋</strong>
                </p>
                <span className="text-xs text-gray-400">
                  {new Date(n.timestamp).toLocaleString('pt-BR')}
                </span>
              </div>
              {!n.is_read && <div className="w-2 h-2 bg-red-500 rounded-full"></div>}
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 py-12 italic bg-gray-50 rounded-xl border border-dashed border-gray-200">
            Sem notificações ainda ^_^
          </p>
        )}
      </div>

      <Link href="/dashboard" className="back-link block mt-12">
        ⬅ Voltar ao dashboard
      </Link>
    </div>
  );
}
