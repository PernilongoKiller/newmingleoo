import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { toggleHi5 } from '@/app/actions/follows';

export default async function ViewProfile({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { id } = params;

  // 1. Get viewed user profile
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single();

  if (userError || !user) {
    redirect('/dashboard');
  }

  // 2. Get current logged in user
  const { data: { session } } = await supabase.auth.getSession();
  let currentUserProfile = null;
  let isFollowing = false;

  if (session) {
    const { data: currProfile } = await supabase
      .from('users')
      .select('id')
      .eq('account_id', session.user.id)
      .single();
    currentUserProfile = currProfile;

    if (currentUserProfile) {
      const { data: follow } = await supabase
        .from('follows')
        .select('*')
        .eq('follower_id', currentUserProfile.id)
        .eq('followed_id', user.id)
        .single();
      isFollowing = !!follow;
    }
  }

  // 3. Get tags
  const { data: tagData } = await supabase
    .from('user_tags')
    .select('tags(name)')
    .eq('user_id', user.id);
  const tags = tagData?.map((t: any) => t.tags.name) || [];

  // 4. Get sections
  const { data: sections } = await supabase
    .from('user_sections')
    .select('*')
    .eq('user_id', user.id);

  // 5. Get links
  const { data: links } = await supabase
    .from('user_links')
    .select('*')
    .eq('user_id', user.id);

  const profileColor = user.profile_color || '#e24040';
  const backgroundColor = user.background_color || '#f4f7f6';

  return (
    <div style={{ backgroundColor: backgroundColor, minHeight: '100vh', width: '100%', paddingTop: '20px' }}>
      <div className="profile-container bg-white rounded-2xl overflow-hidden shadow-xl max-w-3xl mx-auto border border-gray-100">
        
        {user.banner_url && (
          <div 
            className="h-64 bg-cover bg-center" 
            style={{ backgroundImage: `url(${user.banner_url})` }}
          ></div>
        )}

        <div className="px-8 pb-12 text-center">
          <div className={user.banner_url ? '-mt-20' : 'mt-12'}>
            <img 
              src={user.avatar_url || "/images/1.png"} 
              alt={user.name} 
              className="w-40 h-40 rounded-full border-4 border-white shadow-lg mx-auto object-cover"
              style={{ borderColor: profileColor }}
            />
            <h1 className="text-4xl font-bold mt-6" style={{ color: profileColor }}>{user.name}</h1>
            <p className="text-xl text-gray-500 mt-2 italic">{user.bio}</p>
          </div>

          <div className="card text-left mt-12 p-6 border border-gray-100 rounded-2xl bg-gray-50/50">
            <h2 className="text-2xl font-bold mb-6">Detalhes Pessoais</h2>
            <div className="grid grid-cols-2 gap-4">
                {user.age && <p><strong>Idade:</strong> {user.age}</p>}
                {user.nationality && <p><strong>Nacionalidade:</strong> {user.nationality}</p>}
                {user.gender && <p><strong>Gênero:</strong> {user.gender}</p>}
                {user.sexuality && <p><strong>Sexualidade:</strong> {user.sexuality}</p>}
            </div>
          </div>

          {sections?.map((s: any) => (
            <div key={s.id} className="text-left mt-6 p-6 rounded-2xl bg-red-50 border border-red-100">
              <h3 className="text-xl font-bold mb-2" style={{ color: profileColor }}>{s.title}</h3>
              <p className="text-gray-700 leading-relaxed">{s.content}</p>
            </div>
          ))}

          <h3 className="text-left mt-12 mb-4 font-bold">Hashtags:</h3>
          <div className="flex flex-wrap gap-2 mb-12">
            {tags.map((tag: string) => (
              <span key={tag} className="px-4 py-1 rounded-full text-white font-bold" style={{ backgroundColor: profileColor }}>
                #{tag}
              </span>
            ))}
          </div>

          {currentUserProfile && currentUserProfile.id !== user.id && (
            <div className="flex flex-col gap-4">
              <form action={async () => {
                'use server';
                await toggleHi5(user.id);
              }}>
                <button type="submit" className="btn w-full py-4 text-xl shadow-lg hover:scale-[1.02] transition-transform" style={{ backgroundColor: profileColor }}>
                  {isFollowing ? 'Desfazer Hi5' : 'Hi5! 👋'}
                </button>
              </form>
              
              <Link href={`/messages/${user.id}`} className="btn w-full py-4 text-xl bg-gray-800 hover:bg-black transition-colors">
                Enviar Mensagem
              </Link>
            </div>
          )}

          <div className="text-left mt-12 pt-8 border-t border-gray-100">
            <h3 className="font-bold mb-4">Fale comigo!</h3>
            <ul className="space-y-2">
              {links?.map((l: any) => (
                <li key={l.id} className="flex gap-2">
                  <strong className="text-gray-600">{l.platform}:</strong> 
                  <a href={l.url} target="_blank" className="hover:underline font-medium" style={{ color: profileColor }}>{l.url}</a>
                </li>
              ))}
            </ul>
          </div>

          <Link href="/dashboard" className="back-link mt-12 block font-bold">⬅ Voltar ao dashboard</Link>
        </div>
      </div>
    </div>
  );
}
