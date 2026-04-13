import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function Messages() {
  const supabase = createServerComponentClient({ cookies });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect('/login');
  }

  // 1. Get current user's profile ID
  const { data: profile } = await supabase
    .from('users')
    .select('id')
    .eq('account_id', session.user.id)
    .single();

  if (!profile) return <div className="container">Perfil não encontrado.</div>;

  // 2. Complex Query to get conversations (last message per user)
  // Since Supabase/PostgREST doesn't have a simple "GROUP BY" for this,
  // we'll fetch recent messages and unique them in JS for simplicity
  const { data: messages, error } = await supabase
    .from('user_messages')
    .select(`
      content,
      timestamp,
      sender:users!sender_id(id, name, avatar_url),
      recipient:users!recipient_id(id, name, avatar_url)
    `)
    .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
    .order('timestamp', { ascending: false });

  if (error) {
    console.error("Error fetching messages:", error);
  }

  // 3. Process messages into unique conversations
  const conversationsMap = new Map();
  messages?.forEach((msg: any) => {
    const otherUser = msg.sender.id === profile.id ? msg.recipient : msg.sender;
    if (!conversationsMap.has(otherUser.id)) {
      conversationsMap.set(otherUser.id, {
        user: otherUser,
        lastMessage: msg
      });
    }
  });

  const conversations = Array.from(conversationsMap.values());

  return (
    <div className="container">
      <div className="beta-warning">
        🚧 Estamos em beta. Bugs podem acontecer!
      </div>

      <h1>Mensagens</h1>

      <div className="mt-8">
        {conversations.length > 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {conversations.map((conv: any) => (
              <Link 
                key={conv.user.id} 
                href={`/messages/${conv.user.id}`}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-none"
              >
                <img 
                  src={conv.user.avatar_url || "/images/1.png"} 
                  alt={conv.user.name} 
                  className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-red-500 truncate">{conv.user.name}</h3>
                  <p className="text-gray-500 text-sm truncate">{conv.lastMessage.content}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-400">
                    {new Date(conv.lastMessage.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-12 italic bg-gray-50 rounded-xl border border-dashed border-gray-200">
            Você não tem nenhuma conversa ainda.
          </p>
        )}
      </div>

      <Link href="/dashboard" className="back-link block mt-12">
        ⬅ Voltar ao dashboard
      </Link>
    </div>
  );
}
