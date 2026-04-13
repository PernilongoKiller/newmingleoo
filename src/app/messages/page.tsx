import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function Messages() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');

  const { data: profile } = await supabase.from('users').select('id').eq('account_id', session.user.id).single();
  if (!profile) redirect('/dashboard');

  const { data: messages } = await supabase
    .from('user_messages')
    .select('content, timestamp, sender:users!sender_id(id, name, avatar_url), recipient:users!recipient_id(id, name, avatar_url)')
    .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
    .order('timestamp', { ascending: false });

  const conversationsMap = new Map();
  messages?.forEach((msg: any) => {
    const otherUser = msg.sender.id === profile.id ? msg.recipient : msg.sender;
    if (!conversationsMap.has(otherUser.id)) conversationsMap.set(otherUser.id, { user: otherUser, lastMessage: msg });
  });
  const conversations = Array.from(conversationsMap.values());

  return (
    <div className="container">
      <h1>Mensagens</h1>
      <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {conversations.length > 0 ? conversations.map((conv: any) => (
          <Link key={conv.user.id} href={`/messages/${conv.user.id}`} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-none">
            <img src={conv.user.avatar_url || "/images/1.png"} className="w-14 h-14 rounded-full object-cover" alt={conv.user.name} />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-red-500 truncate">{conv.user.name}</h3>
              <p className="text-gray-500 text-sm truncate">{conv.lastMessage.content}</p>
            </div>
            <span className="text-xs text-gray-400">{new Date(conv.lastMessage.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
          </Link>
        )) : <p className="text-center py-12 text-gray-400 italic">Você não tem nenhuma conversa ainda.</p>}
      </div>
      <Link href="/dashboard" className="back-link block mt-12 text-center font-bold">⬅ Voltar ao dashboard</Link>
    </div>
  );
}
