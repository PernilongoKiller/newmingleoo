import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function Dashboard() {
  const supabase = await createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect('/login');
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('account_id', session.user.id)
    .single();

  const username = profile?.name || session.user.user_metadata.full_name || "Mingleoo User";
  const isUncustomized = !profile?.bio || profile?.avatar_url === '/images/1.png';

  // Get user's tags
  const { data: userTags } = await supabase
    .from('user_tags')
    .select('tag_id')
    .eq('user_id', profile?.id);

  const tagIds = userTags?.map(t => t.tag_id) || [];

  // Find users with same tags
  let compatibleUsers: any[] = [];
  if (tagIds.length > 0) {
    const { data: matches } = await supabase
        .from('users')
        .select(`
            id, name, bio, avatar_url,
            user_tags!inner(tag_id)
        `)
        .in('user_tags.tag_id', tagIds)
        .neq('id', profile?.id)
        .limit(10);
    
    compatibleUsers = matches || [];
  }

  return (
    <div className="container">
      <h1>Olá, {username}! ;D</h1>

      {isUncustomized && (
        <div className="card text-center bg-red-50 border border-red-100 p-6 rounded-xl mb-8">
          <p>🎉 Bem-vindo ao Mingleoo! Seu perfil ainda está básico. Personalize-o para começar a conectar!</p>
          <Link href="/profile/edit" className="btn mt-4">
            Personalizar Perfil
          </Link>
        </div>
      )}

      <div className="dashboard-search-section">
        <form action="/search" method="GET" className="main-search-form">
          <input type="text" name="tag" placeholder="Pesquisar perfis por #hashtag..." required />
          <button type="submit" className="btn search-btn">
            <i className="fa-solid fa-magnifying-glass"></i>
          </button>
        </form>
        <div className="flex gap-4 mt-6 justify-center">
          <Link href="/surprise" className="btn">
            Surpreenda-me!
          </Link>
          <Link href="/discover" className="btn">
            Descobrir Mais
          </Link>
        </div>
      </div>

      <hr className="my-8 border-gray-100" />

      <h2>Perfis que combinam com você:</h2>

      <div className="flex flex-col gap-6 mt-6">
        {compatibleUsers.length > 0 ? (
          compatibleUsers.map((u) => (
            <div key={u.id} className="user-card hover:shadow-lg transition-all">
              <div className="flex items-center mb-4">
                <img
                  src={u.avatar_url || "/images/1.png"}
                  alt={u.name}
                  className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-red-100"
                />
                <div>
                  <h3 className="m-0 text-xl font-bold">
                    <Link href={`/profile/${u.id}`} className="text-red-500">{u.name}</Link>
                  </h3>
                  <p className="text-xs text-gray-400">Conectado recentemente</p>
                </div>
              </div>
              <p className="text-gray-600 mb-4">{u.bio}</p>
              <Link href={`/profile/${u.id}`} className="btn">
                Ver perfil
              </Link>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400 italic py-8">Nenhum perfil encontrado com hashtags em comum 😎</p>
        )}
      </div>
    </div>
  );
}
