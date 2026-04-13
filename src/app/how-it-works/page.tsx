import Link from "next/link";

export default function HowItWorks() {
  return (
    <div className="container text-content-container">
      <h1>Como o Mingleoo Funciona</h1>

      <p>
        Bem-vindo ao Mingleoo! Nossa plataforma foi criada para facilitar a
        conexão entre pessoas com interesses em comum, ajudando você a fazer novos
        amigos e encontrar sua comunidade.
      </p>

      <h2>Principais Recursos:</h2>

      <h3>🚀 Crie Seu Perfil Único</h3>
      <p>
        Personalize seu perfil com uma biografia, avatar e banner. Adicione tags
        (#interesses, #hobbies, #música) para que outros usuários possam te
        encontrar com base no que você gosta. Conte um pouco sobre você em
        seções personalizadas e compartilhe seus links de contato.
      </p>

      <h3>🤝 Conecte-se (Mingle!)</h3>
      <p>
        Encontrou um perfil interessante? Dê um "Mingle" para começar a seguir e
        receber atualizações. Receba notificações quando alguém te "Minglar" de
        volta!
      </p>

      <h3>💬 Mensagens Privadas</h3>
      <p>
        Converse diretamente com seus "Mingles" através de um sistema de
        mensagens privadas seguro. Inicie conversas, troque ideias e aprofunde
        suas amizades.
      </p>

      <h3>✨ Dashboard Personalizado</h3>
      <p>
        Ao logar, seu dashboard mostra perfis compatíveis com base nas suas tags.
        Quanto mais tags em comum, maiores as chances de você encontrar uma nova
        conexão!
      </p>

      <h3>🔎 Pesquise por Interesses</h3>
      <p>
        Use nossa função de busca para encontrar usuários por tags específicas.
        Quer encontrar alguém que goste de #jogos, #arte ou #viagem? É só
        pesquisar!
      </p>

      <h3>🎲 Surpreenda-me!</h3>
      <p>
        Se você está em busca de algo novo, clique em "Surpreenda-me!" para ser
        direcionado ao perfil de um usuário aleatório. Quem sabe você não encontra
        seu próximo melhor amigo?
      </p>

      <h3>🗺️ Descobrir Usuários</h3>
      <p>
        A página "Descobrir" permite que você explore todos os usuários e
        hashtags do Mingleoo em um só lugar. Você pode usar a barra de pesquisa
        para filtrar usuários e tags por nome, facilitando a localização de novas
        pessoas para se conectar ou novos interesses para explorar.
      </p>

      <p>
        O Mingleoo está em constante evolução. Nosso objetivo é proporcionar um
        ambiente seguro e divertido para você construir conexões reais. Junte-se a
        nós!
      </p>

      <Link href="/" className="back-link">
        ⬅ Voltar ao Início
      </Link>
    </div>
  );
}
