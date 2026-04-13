import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default async function Search({ searchParams }: { searchParams: { tag?: string } }) {
  const tag = searchParams.tag || "";

  let users: any[] = [];
  if (tag) {
    const { data } = await supabase
      .from('users')
      .select(`
        id, name, bio, avatar_url,
        user_tags!inner(tags!inner(name))
      `)
      .eq('user_tags.tags.name', tag);
    
    users = data || [];
  }

  return (
    <div className="container">
      <h1>Perfis com #{tag}</h1>

      {users.length > 0 ? (
        <div className="user-cards-grid">
          {users.map((user) => (
            <div key={user.id} className="user-card">
              <img
                src={user.avatar_url || "/images/1.png"}
                alt={user.name}
                className="user-avatar"
              />
              <h3>{user.name}</h3>
              <p>{user.bio}</p>
              <Link href={`/profile/${user.id}`} className="btn w-full">
                Ver perfil
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 italic my-8">Nenhum perfil encontrado para #{tag}</p>
      )}

      <Link href="/dashboard" className="back-link block mt-8">
        ⬅ Voltar ao dashboard
      </Link>
    </div>
  );
}
