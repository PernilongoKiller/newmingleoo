import Link from "next/link";

export default function AiInfo() {
  return (
    <div className="container text-content-container hacker-theme p-8 rounded-lg shadow-xl" style={{ backgroundColor: 'rgba(0, 10, 0, 0.85)', border: '1px solid #005500' }}>
      <div
        className="profile-banner"
        style={{
          backgroundImage: "url('/images/MINGLEOO USES AI!.png')",
          height: "200px",
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: "var(--default-border-radius)",
          marginBottom: "25px",
        }}
      ></div>

      <h1>Sim, o Mingleoo usa IA.</h1>

      <p>Eu quero ser transparente: eu não sou um programador experiente.</p>

      <p>
        O Mingleoo nasceu de uma ideia antiga que eu sempre quis tirar do papel —
        criar um espaço onde as pessoas pudessem fazer amigos. Mas eu não tinha
        anos de estudo técnico nem uma equipe para desenvolver isso sozinho.
      </p>

      <p>Então eu usei as ferramentas que existem hoje.</p>

      <p>
        A Inteligência Artificial me ajudou a estruturar o projeto, gerar código
        base, entender erros e acelerar o desenvolvimento. Sem ela, provavelmente
        o Mingleoo ainda estaria apenas na minha cabeça.
      </p>

      <p>
        Isso não significa que o projeto se construiu sozinho. Cada parte precisou
        ser testada, ajustada e melhorada. E eu continuo aprendendo todos os dias
        enquanto ele evolui.
      </p>

      <p>
        O Mingleoo é um projeto em crescimento. Ele vai melhorar com o tempo,
        ganhar mais segurança, mais estabilidade e mais recursos.
      </p>

      <p>
        Eu poderia ter esperado anos até “saber o suficiente”. Mas preferi começar
        agora.
      </p>

      <p>Porque ideias só mudam o mundo quando saem do papel.</p>

      <p>
        Se você também quer criar algo e acha que ainda “não sabe o bastante”,
        comece mesmo assim.
      </p>

      <p>Aprender construindo é melhor do que nunca começar.</p>

      <Link href="/" className="back-link">
        ⬅ Voltar ao Início
      </Link>

      <style jsx global>{`
        .hacker-theme {
          background-color: #000 !important;
          color: #0f0 !important;
          font-family: "Fira Code", "Consolas", "Monaco", "Lucida Console",
            monospace !important;
          background-image: linear-gradient(rgba(0, 255, 0, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 0, 0.05) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        .hacker-theme h1,
        .hacker-theme h2,
        .hacker-theme h3 {
          color: #00ff00;
          text-shadow: 0 0 8px rgba(0, 255, 0, 0.8);
        }
        .hacker-theme p {
          color: #0f0;
        }
        .hacker-theme a {
          color: #00f000;
        }
        .hacker-theme a:hover {
          color: #00cc00;
        }
      `}</style>
    </div>
  );
}
