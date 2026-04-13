'use client';

import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

const COUNTRIES = [
    "Brasil", "Estados Unidos", "Canadá", "México", "Argentina", "Chile", "Colômbia", "Portugal", "Espanha", "França",
    "Alemanha", "Itália", "Reino Unido", "Irlanda", "Suíça", "Bélgica", "Holanda", "Suécia", "Noruega", "Dinamarca",
    "Rússia", "China", "Índia", "Japão", "Coreia do Sul", "Austrália", "Nova Zelândia", "África do Sul", "Egito", "Nigéria",
    "Tailândia", "Vietnã", "Indonésia", "Malásia", "Filipinas", "Turquia", "Grécia", "Polônia", "Ucrânia", "Romênia"
];

export default function EditProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [sections, setSections] = useState<{title: string, content: string}[]>([]);
  const [links, setLinks] = useState<string[]>([]);

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }

      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('account_id', session.user.id)
        .single();

      if (userData) {
        setProfile(userData);
        
        // Load tags
        const { data: tagData } = await supabase
          .from('user_tags')
          .select('tags(name)')
          .eq('user_id', userData.id);
        setTags(tagData?.map((t: any) => t.tags.name) || []);

        // Load sections
        const { data: sectionData } = await supabase
          .from('user_sections')
          .select('title, content')
          .eq('user_id', userData.id);
        setSections(sectionData || []);

        // Load links
        const { data: linkData } = await supabase
            .from('user_links')
            .select('platform, url')
            .eq('user_id', userData.id);
        setLinks(linkData?.map((l: any) => `${l.platform}|${l.url}`) || []);
      }
      setLoading(false);
    }
    loadProfile();
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session || !profile) return;

    // 1. Update Profile
    const { error: updateError } = await supabase
      .from('users')
      .update({
        bio: profile.bio,
        age: profile.age,
        nationality: profile.nationality,
        gender: profile.gender,
        sexuality: profile.sexuality,
        profile_color: profile.profile_color,
        background_color: profile.background_color,
        avatar_url: profile.avatar_url,
        banner_url: profile.banner_url
      })
      .eq('id', profile.id);

    if (updateError) {
        alert("Erro ao salvar perfil: " + updateError.message);
        setSaving(false);
        return;
    }

    // 2. Update Tags (Delete and Re-insert logic)
    await supabase.from('user_tags').delete().eq('user_id', profile.id);
    for (const tagName of tags) {
        if (!tagName.trim()) continue;
        // First ensure tag exists in 'tags' table
        const { data: existingTag } = await supabase.from('tags').select('id').eq('name', tagName.trim()).single();
        let tagId = existingTag?.id;
        if (!tagId) {
            const { data: newTag } = await supabase.from('tags').insert({ name: tagName.trim() }).select().single();
            tagId = newTag?.id;
        }
        if (tagId) {
            await supabase.from('user_tags').insert({ user_id: profile.id, tag_id: tagId });
        }
    }

    // 3. Update Sections
    await supabase.from('user_sections').delete().eq('user_id', profile.id);
    const validSections = sections.filter(s => s.title.trim() || s.content.trim());
    if (validSections.length > 0) {
        await supabase.from('user_sections').insert(validSections.map(s => ({ ...s, user_id: profile.id })));
    }

    // 4. Update Links
    await supabase.from('user_links').delete().eq('user_id', profile.id);
    for (const linkStr of links) {
        if (linkStr.includes('|')) {
            const [platform, url] = linkStr.split('|');
            await supabase.from('user_links').insert({ user_id: profile.id, platform: platform.trim(), url: url.trim() });
        }
    }

    setSaving(false);
    router.push(`/profile/${profile.id}`);
  };

  if (loading) return <div className="container">Carregando...</div>;

  return (
    <div className="container">
      <h1>Editar Perfil</h1>

      <form onSubmit={handleSave}>
        <div className="card" style={{ padding: '20px', marginBottom: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--default-border-radius)', backgroundColor: '#fff' }}>
          <h2>Sobre Mim</h2>
          <textarea
            className="w-full p-2 border rounded"
            rows={4}
            value={profile.bio || ''}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            placeholder="Escreva algo sobre você..."
          ></textarea>
        </div>

        <div className="card" style={{ padding: '20px', marginBottom: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--default-border-radius)', backgroundColor: '#fff' }}>
          <h2>Avatar & Banner</h2>
          <p>URLs das imagens:</p>
          <input
            type="text"
            className="w-full p-2 border rounded mb-2"
            value={profile.avatar_url || ''}
            onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })}
            placeholder="URL do Avatar"
          />
          <input
            type="text"
            className="w-full p-2 border rounded"
            value={profile.banner_url || ''}
            onChange={(e) => setProfile({ ...profile, banner_url: e.target.value })}
            placeholder="URL do Banner"
          />
        </div>

        <div className="card" style={{ padding: '20px', marginBottom: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--default-border-radius)', backgroundColor: '#fff' }}>
          <h2>Cores</h2>
          <div className="flex gap-4">
            <div>
              <p>Perfil:</p>
              <input type="color" value={profile.profile_color} onChange={(e) => setProfile({...profile, profile_color: e.target.value})} />
            </div>
            <div>
              <p>Fundo:</p>
              <input type="color" value={profile.background_color} onChange={(e) => setProfile({...profile, background_color: e.target.value})} />
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '20px', marginBottom: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--default-border-radius)', backgroundColor: '#fff' }}>
          <h2>Informações Pessoais</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="number" placeholder="Idade" value={profile.age || ''} onChange={(e) => setProfile({...profile, age: parseInt(e.target.value)})} />
            <select value={profile.nationality || ''} onChange={(e) => setProfile({...profile, nationality: e.target.value})}>
              <option value="">Selecione País</option>
              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="card" style={{ padding: '20px', marginBottom: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--default-border-radius)', backgroundColor: '#fff' }}>
          <h2>Coloque seus gostos! (#Hashtags)</h2>
          <div id="tags-container" className="flex flex-wrap gap-2 mb-4">
            {tags.map((tag, i) => (
              <div key={i} className="flex items-center gap-1 bg-red-100 p-1 rounded">
                <input value={tag} onChange={(e) => {
                    const newTags = [...tags];
                    newTags[i] = e.target.value;
                    setTags(newTags);
                }} className="p-1 text-sm border-none bg-transparent" />
                <button type="button" onClick={() => setTags(tags.filter((_, idx) => idx !== i))}>&times;</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn" onClick={() => setTags([...tags, ''])}>Adicionar hashtag</button>
        </div>

        <div className="card" style={{ textAlign: 'center', marginTop: '30px' }}>
          <button type="submit" className="btn px-12 py-4 text-xl" disabled={saving}>
            {saving ? 'Salvando...' : '💾 Salvar Perfil'}
          </button>
        </div>
      </form>

      <Link href="/dashboard" className="back-link mt-8 block">⬅ Voltar ao Painel</Link>
    </div>
  );
}
