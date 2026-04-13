import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { sendMessage } from '@/app/actions/messages';

export default async function Conversation({ params }: { params: { id: string } }) {
  const supabase = createServerComponentClient({ cookies });
  const otherUserId = params.id;

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');

  // 1. Get current user profile
  const { data: profile } = await supabase
    .from('users')
    .select('id, avatar_url')
    .eq('account_id', session.user.id)
    .single();

  if (!profile) redirect('/dashboard');

  // 2. Get other user profile
  const { data: otherUser } = await supabase
    .from('users')
    .select('id, name, avatar_url')
    .eq('id', otherUserId)
    .single();

  if (!otherUser) redirect('/messages');

  // 3. Fetch messages between them
  const { data: messages } = await supabase
    .from('user_messages')
    .select('*')
    .or(`and(sender_id.eq.${profile.id},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${profile.id})`)
    .order('timestamp', { ascending: true });

  // 4. Mark received messages as read
  await supabase
    .from('user_messages')
    .update({ is_read: true })
    .eq('recipient_id', profile.id)
    .eq('sender_id', otherUserId)
    .eq('is_read', false);

  return (
    <div className="container">
      <h1 className="text-2xl font-bold mb-6">
        Conversa com <Link href={`/profile/${otherUser.id}`} className="text-red-500 hover:underline">{otherUser.name}</Link>
      </h1>

      <div className="bg-gray-50 rounded-2xl p-4 h-[60vh] overflow-y-auto flex flex-col gap-4 border border-gray-100 shadow-inner">
        {messages?.map((msg: any) => {
          const isMine = msg.sender_id === profile.id;
          return (
            <div key={msg.id} className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
              {!isMine && (
                <img 
                  src={otherUser.avatar_url || "/images/1.png"} 
                  className="w-8 h-8 rounded-full border border-gray-200" 
                  alt={otherUser.name}
                />
              )}
              <div 
                className={`max-w-[75%] p-3 rounded-2xl shadow-sm ${
                  isMine 
                    ? 'bg-red-500 text-white rounded-br-none' 
                    : 'bg-white text-gray-800 rounded-bl-none border border-gray-100'
                }`}
              >
                <p className="text-sm">{msg.content}</p>
                <span className={`text-[10px] block mt-1 ${isMine ? 'text-red-100' : 'text-gray-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {isMine && (
                 <img 
                    src={profile.avatar_url || "/images/1.png"} 
                    className="w-8 h-8 rounded-full border border-gray-200" 
                    alt="Eu"
                 />
              )}
            </div>
          );
        })}
      </div>

      <form 
        action={async (formData: FormData) => {
          'use server';
          const content = formData.get('content') as string;
          if (content?.trim()) {
            await sendMessage(otherUserId, content);
          }
        }}
        className="mt-6 flex gap-2"
      >
        <textarea 
          name="content"
          placeholder="Escreva sua mensagem..."
          className="flex-1 p-3 border rounded-xl resize-none focus:ring-2 focus:ring-red-400 outline-none h-12"
          required
        ></textarea>
        <button type="submit" className="btn px-6 py-2 h-12">Enviar</button>
      </form>

      <Link href="/messages" className="back-link block mt-8">⬅ Voltar às Mensagens</Link>
    </div>
  );
}
