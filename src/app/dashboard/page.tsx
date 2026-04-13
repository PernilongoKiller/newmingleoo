import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function Dashboard() {
  const supabase = createServerComponentClient({ cookies });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect('/login');
  }

  // Get user profile
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('account_id', session.user.id)
    .single();

  // If profile doesn't exist, it means it's a new Google user. 
  // We should create it or redirect to a setup page.
  if (profileError || !profile) {
      // For now, let's assume we need to create a basic profile if it's missing
      // In a real flow, a trigger in Supabase could do this automatically.
      console.log("Profile not found for user:", session.user.id);
  }

  const username = profile?.name || session.user.user_metadata.full_name || "Mingleoo User";
  const isUncustomized = !profile?.bio || profile?.avatar_url === '/images/1.png';

  // Core logic: Compatible users (Mingleoo logic)
  // 1. Get user's tags
  const { data: userTags } = await supabase
    .from('user_tags')
    .select('tag_id')
    .eq('user_id', profile?.id);

  const tagIds = userTags?.map(t => t.tag_id) || [];

  // 2. Find users with same tags (excluding self)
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
    
    // Process matches to count common tags (Supabase doesn't do group by/count easily in a single select)
    compatibleUsers = matches || [];
  }

  return (
    <div className="container">
      <h1>Olá, {username}! ;D</h1>

      {isUncustomized && (
        <div className="card" style={{ textAlign: 'center', backgroundColor: 'var(--highlight-color)', borderColor: 'var(--border-color)', color: 'var(--text-color)', marginBottom: '20px', padding: '20px', borderRadius: 'var(--default-border-radius)', border: '1px solid' }}>
          <p>🎉 Bem-vindo ao Mingleoo! Seu perfil ainda está básico. Personalize-o para começar a conectar!</p>
          <Link href="/profile/edit" className="btn" style={{ marginTop: '10px' }}>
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
        <div className="dashboard-action-buttons" style={{ display: 'flex', gap: '15px', marginTop: '20px', justifyContent: 'center' }}>
          <Link href="/surprise" className="btn">
            Surpreenda-me!
          </Link>
          <Link href="/discover" className="btn">
            Descobrir Mais
          </Link>
        </div>
      </div>

      <hr style={{ margin: '30px 0', border: '0', borderTop: '1px solid var(--border-color)' }} />

      <h2>Perfis que combinam com você:</h2>

      <div className="feed-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
        {compatibleUsers.length > 0 ? (
          compatibleUsers.map((u) => (
            <div key={u.id} className="profile-card feed-item" style={{ padding: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--default-border-radius)', backgroundColor: '#fff' }}>
              <div className="profile-card-header" style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                <img
                  src={u.avatar_url || "/images/1.png"}
                  alt={`Avatar de ${u.name}`}
                  className="dashboard-avatar"
                  style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', marginRight: '15px' }}
                />
                <div>
                  <h3 style={{ margin: '0' }}>
                    <Link href={`/profile/${u.id}`}>{u.name}</Link>
                  </h3>
                  <p className="post-time" style={{ fontSize: '0.85em', color: 'var(--light-text-color)', margin: '0' }}>
                    Conectado recentemente
                  </p>
                </div>
              </div>
              <p style={{ marginBottom: '15px' }}>{u.bio}</p>
              <Link href={`/profile/${u.id}`} className="btn">
                Ver perfil
              </Link>
            </div>
          ))
        ) : (
          <p>Nenhum perfil encontrado com hashtags em comum 😎</p>
        )}
      </div>
    </div>
  );
}
