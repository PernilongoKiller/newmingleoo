'use client';

import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useState } from "react";

export default function Login() {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      console.error("Error logging in with Google:", error.message);
      alert("Erro ao conectar com Google. Tente novamente.");
    }
    setLoading(false);
  };

  return (
    <div className="container text-center">
      <div className="beta-warning">
        🚧 Estamos em beta. Bugs podem acontecer!
      </div>

      <h1 className="mt-8">Olá novamente :D</h1>
      
      <p className="mb-8">
        No Mingleoo 2.0, usamos o Google para sua segurança e praticidade.
      </p>

      <div className="flex flex-col items-center gap-4">
        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="btn flex items-center gap-2 px-8 py-4 text-lg"
          style={{ backgroundColor: '#fff', color: '#757575', border: '1px solid #ddd' }}
        >
          <img 
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
            alt="Google logo" 
            className="w-6 h-6"
          />
          {loading ? "Conectando..." : "Entrar com Google"}
        </button>
      </div>

      <p className="mt-8">
        Ao entrar, você concorda com nossos termos de uso.
      </p>

      <p className="mt-4">
        <Link href="/" className="back-link">
          ⬅ Voltar para o início
        </Link>
      </p>

      <style jsx>{`
        .btn:hover {
          background-color: #f8f8f8 !important;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  );
}
