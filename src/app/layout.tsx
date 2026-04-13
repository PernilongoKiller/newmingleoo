import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mingleoo.com (BETA)",
  description: "Mingleoo.com é a sua rede social para fazer amigos, conhecer pessoas novas e se conectar com perfis que combinam com você. Encontre sua comunidade hoje!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
          integrity="sha512-SnH5WK+bZxgPHs44uWIX+LLJAJ9/2PkPKZ5QiAj6Ta86w+fsb2TkcmfRyVX3pBnMFcV7oQPJkl9QevSCWr3W6A=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=MuseoModerno:wght@700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="beta-warning">
          🚧 BETA 0.35. Bugs podem acontecer!
        </div>

        <nav className="top-nav-desktop">
          <div className="nav-left">
            <img src="/images/2.png" alt="Logo" className="logo" />
            <Link href="/" className="site-link">mingleoo.com</Link>
          </div>
          <div className="nav-right">
            <Link href="/login">Conecte-se</Link>
          </div>
        </nav>

        <main className="main-content">
          {children}
        </main>

        <footer>
          <p>
            <Link href="/how-it-works">Como funciona?</Link> |{" "}
            <Link href="/ai-info">Mingleoo Usa IA!</Link>
          </p>
          <p>Made with ❤️ by PKXD 🇧🇷</p>
        </footer>
      </body>
    </html>
  );
}
