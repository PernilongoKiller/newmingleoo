import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default async function Home() {
  // Fetch users from Supabase
  const { data: users, count, error } = await supabase
    .from('users')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(12);

  if (error) {
    console.error("Error fetching users:", error);
  }

  const totalUsers = count || 0;
  const displayUsers = users || [];

  return (
    <div className="container text-center py-12">
      <div className="mb-12">
        <h1 className="text-5xl font-black mb-6" style={{ fontFamily: 'MuseoModerno, sans-serif', color: 'var(--primary-color)' }}>
          Mingleoo.com
        </h1>
        <p className="text-2xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Dê um <strong>Hi5! 👋</strong> e faça amigos novos. 
          A rede social onde os seus interesses te conectam com as pessoas certas.
        </p>

        <div className="mt-10 flex justify-center gap-4">
          <Link href="/login" className="btn px-10 py-5 text-xl shadow-xl hover:scale-105 transition-transform">
            🚀 Junte-se ao Mingleoo!
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-3xl font-bold mb-2">Conheça a nossa galera!</h2>
        <p className="text-gray-400 mb-8">Já somos {totalUsers} pessoas espalhando Hi5s por aí!</p>

        <div className="user-cards-grid">
          {displayUsers.map((user: any) => (
            <div key={user.id} className="user-card hover:shadow-2xl transition-all">
              <div className="flex flex-col items-center">
                <img
                  src={user.avatar_url || "/images/1.png"}
                  alt={`Avatar de ${user.name}`}
                  className="user-avatar mb-4"
                  style={{ width: '120px', height: '120px', borderColor: user.profile_color }}
                />
                <h3 className="text-xl font-bold mb-2">{user.name}</h3>
                <p className="text-sm text-gray-500 mb-6 line-clamp-2">{user.bio || "Explorando o Hi5oo... ✨"}</p>
              </div>
              <Link href={`/profile/${user.id}`} className="btn w-full py-3" style={{ backgroundColor: user.profile_color }}>
                Dê um Hi5!
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
        <div className="p-6 bg-red-50 rounded-2xl">
          <h3 className="font-bold text-red-600 mb-2">👋 Hi5 Direto</h3>
          <p className="text-sm text-gray-600">Nada de convites chatos. Gostou? Dá um Hi5 e começa a seguir!</p>
        </div>
        <div className="p-6 bg-blue-50 rounded-2xl">
          <h3 className="font-bold text-blue-600 mb-2">#️⃣ Tags Inteligentes</h3>
          <p className="text-sm text-gray-600">Encontre pessoas que amam as mesmas hashtags que você.</p>
        </div>
        <div className="p-6 bg-green-50 rounded-2xl">
          <h3 className="font-bold text-green-600 mb-2">🛡️ Seguro & Rápido</h3>
          <p className="text-sm text-gray-600">Login com Google e banco de dados moderno para sua paz de espírito.</p>
        </div>
      </div>

      <style jsx>{`
        .user-card {
           background: white;
           border: 1px solid #f0f0f0;
           border-radius: 24px;
           padding: 24px;
        }
      `}</style>
    </div>
  );
}
