'use client';

import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function Discover() {
  const [users, setUsers] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadData() {
      const { data: usersData } = await supabase.from('users').select('id, name').order('name');
      const { data: tagsData } = await supabase.from('tags').select('id, name').order('name');
      
      setUsers(usersData || []);
      setTags(tagsData || []);
      setLoading(false);
    }
    loadData();
  }, []);

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()));
  const filteredTags = tags.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="container">Carregando...</div>;

  return (
    <div className="container">
      <h1>Descobrir Usuários e Hashtags</h1>
      <p>Total de usuários no Mingleoo: {users.length}</p>

      <div className="search-bar my-8">
        <input 
          type="text" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full p-4 border rounded-full shadow-sm focus:ring-2 focus:ring-red-400 outline-none"
          placeholder="Procurar por usuários ou hashtags..." 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12">
        <div className="discover-section bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <i className="fa-solid fa-users text-red-500"></i> Usuários
          </h2>
          <ul className="space-y-3">
            {filteredUsers.length > 0 ? filteredUsers.map(user => (
              <li key={user.id} className="border-b border-gray-50 pb-2">
                <Link href={`/profile/${user.id}`} className="hover:text-red-500 transition-colors flex items-center gap-2">
                   <i className="fa-solid fa-circle-user text-gray-400"></i> {user.name}
                </Link>
              </li>
            )) : (
              <p className="text-gray-400 italic">Nenhum usuário encontrado.</p>
            )}
          </ul>
        </div>

        <div className="discover-section bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <i className="fa-solid fa-hashtag text-red-500"></i> Hashtags
          </h2>
          <div className="flex flex-wrap gap-2">
            {filteredTags.length > 0 ? filteredTags.map(tag => (
              <Link 
                key={tag.id} 
                href={`/search?tag=${tag.name}`}
                className="bg-gray-100 px-3 py-1 rounded-full text-sm hover:bg-red-500 hover:text-white transition-all"
              >
                #{tag.name}
              </Link>
            )) : (
              <p className="text-gray-400 italic">Nenhuma hashtag encontrada.</p>
            )}
          </div>
        </div>
      </div>
      
      <Link href="/dashboard" className="back-link mt-12 block">⬅ Voltar ao Painel</Link>
    </div>
  );
}
