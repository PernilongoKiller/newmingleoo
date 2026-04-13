'use client';
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

const COUNTRIES = ["Brasil", "Estados Unidos", "Canadá", "México", "Argentina", "Chile", "Colômbia", "Portugal", "Espanha", "França", "Alemanha", "Itália", "Reino Unido", "Irlanda", "Suíça", "Bélgica", "Holanda", "Suécia", "Noruega", "Dinamarca"];

export default function EditProfile() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data: userData } = await supabase.from('users').select('*').eq('account_id', session.user.id).single();
      if (userData) {
        setProfile(userData);
        const { data: tagData } = await supabase.from('user_tags').select('tags(name)').eq('user_id', userData.id);
        setTags(tagData?.map((t: any) => t.tags.name) || []);
      }
      setLoading(false);
    }
    loadProfile();
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    const { error: updateError } = await supabase.from('users').update({ bio: profile.bio, age: profile.age, nationality: profile.nationality, gender: profile.gender, sexuality: profile.sexuality, profile_color: profile.profile_color, background_color: profile.background_color, avatar_url: profile.avatar_url, banner_url: profile.banner_url }).eq('id', profile.id);
    if (!updateError) router.push(`/profile/${profile.id}`);
    setSaving(false);
  };

  if (loading) return <div className="container">Carregando...</div>;

  return (
    <div className="container">
      <h1>Editar Perfil</h1>
      <form onSubmit={handleSave}>
        <div className="card p-6 mb-6 bg-white border rounded-xl shadow-sm">
          <h2 className="text-xl font-bold mb-4">Sobre Mim</h2>
          <textarea className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-400 outline-none" rows={4} value={profile.bio || ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="Escreva algo sobre você..." />
        </div>
        <div className="card p-6 mb-6 bg-white border rounded-xl shadow-sm">
          <h2 className="text-xl font-bold mb-4">Avatar & Banner</h2>
          <input type="text" className="w-full p-3 border rounded-lg mb-3" value={profile.avatar_url || ''} onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })} placeholder="URL do Avatar" />
          <input type="text" className="w-full p-3 border rounded-lg" value={profile.banner_url || ''} onChange={(e) => setProfile({ ...profile, banner_url: e.target.value })} placeholder="URL do Banner" />
        </div>
        <div className="card p-6 mb-6 bg-white border rounded-xl shadow-sm">
          <h2 className="text-xl font-bold mb-4">Cores</h2>
          <div className="flex gap-8">
            <div><p className="mb-2">Perfil:</p><input type="color" className="h-12 w-20 rounded cursor-pointer" value={profile.profile_color} onChange={(e) => setProfile({...profile, profile_color: e.target.value})} /></div>
            <div><p className="mb-2">Fundo:</p><input type="color" className="h-12 w-20 rounded cursor-pointer" value={profile.background_color} onChange={(e) => setProfile({...profile, background_color: e.target.value})} /></div>
          </div>
        </div>
        <button type="submit" className="btn w-full py-4 text-xl shadow-lg" disabled={saving}>{saving ? 'Salvando...' : '💾 Salvar Perfil'}</button>
      </form>
      <Link href="/dashboard" className="back-link block mt-8 text-center font-bold">⬅ Voltar ao Painel</Link>
    </div>
  );
}
