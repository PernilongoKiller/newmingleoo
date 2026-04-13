import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { toggleHi5 } from '@/app/actions/follows';

export default async function ViewProfile({ params }: { params: { id: string } }) {
  const supabase = createServerComponentClient({ cookies });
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
      <div className="profile-container" style={{ margin: '0 auto', maxWidth: '800px', backgroundColor: '#fff', borderRadius: 'var(--default-border-radius)', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        
        {user.banner_url && (
          <div 
            className="profile-banner" 
            style={{ 
              backgroundImage: `url(${user.banner_url})`,
              height: '250px',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          ></div>
        )}

        <div style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{ marginTop: user.banner_url ? '-100px' : '0' }}>
            <img 
              src={user.avatar_url || "/images/1.png"} 
              alt={user.name} 
              style={{ 
                width: '150px', 
                height: '150px', 
                borderRadius: '50%', 
                border: `5px solid ${profileColor}`,
                objectFit: 'cover',
                backgroundColor: '#fff',
                margin: '0 auto'
              }}
            />
            <h1 style={{ color: profileColor, marginTop: '15px' }}>{user.name}</h1>
            <p style={{ fontSize: '1.2em', color: 'var(--light-text-color)', marginBottom: '20px' }}>{user.bio}</p>
          </div>

          <div className="card" style={{ textAlign: 'left', padding: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--default-border-radius)', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.5em', marginBottom: '15px' }}>Detalhes Pessoais</h2>
            {user.age && <p><strong>Idade:</strong> {user.age}</p>}
            {user.nationality && <p><strong>Nacionalidade:</strong> {user.nationality}</p>}
            {user.gender && <p><strong>Gênero:</strong> {user.gender}</p>}
            {user.sexuality && <p><strong>Sexualidade:</strong> {user.sexuality}</p>}
          </div>

          {sections && sections.map((s: any) => (
            <div key={s.id} className="section" style={{ textAlign: 'left', padding: '20px', backgroundColor: 'var(--highlight-color)', borderRadius: 'var(--default-border-radius)', marginBottom: '20px' }}>
              <h3 style={{ color: profileColor }}>{s.title}</h3>
              <p>{s.content}</p>
            </div>
          ))}

          <h3 style={{ textAlign: 'left' }}>Hashtags:</h3>
          <div className="tags" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '30px' }}>
            {tags.map((tag: string) => (
              <span key={tag} style={{ backgroundColor: profileColor, color: '#fff', padding: '5px 15px', borderRadius: '20px', fontWeight: 'bold' }}>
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
                <button type="submit" className="btn" style={{ backgroundColor: profileColor, width: '100%', padding: '15px', fontSize: '1.2em' }}>
                  {isFollowing ? 'Desfazer Hi5' : 'Hi5! 👋'}
                </button>
              </form>
              
              <Link href={`/messages/${user.id}`} className="btn" style={{ backgroundColor: '#333', width: '100%', padding: '15px' }}>
                Enviar Mensagem
              </Link>
            </div>
          )}

          <div className="contact-links" style={{ textAlign: 'left', marginTop: '40px' }}>
            <h3>Fale comigo!</h3>
            <ul>
              {links?.map((l: any) => (
                <li key={l.id}>
                  <strong>{l.platform}:</strong> <a href={l.url} target="_blank" style={{ color: profileColor }}>{l.url}</a>
                </li>
              ))}
            </ul>
          </div>

          <Link href="/dashboard" className="back-link block mt-8">⬅ Voltar ao dashboard</Link>
        </div>
      </div>
    </div>
  );
}
