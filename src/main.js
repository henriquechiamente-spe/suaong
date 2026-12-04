
import './style.css'

const API_URL = `http://${window.location.hostname}:3000`;

document.querySelector('#app').innerHTML = `
  <header class="navbar">
    <a href="#inicio" class="logo">Sua<span>ONG</span></a>

    <nav class="menu">
      <a href="#inicio">Início</a>
      <a href="#sobre">Sobre nós</a>
      <a href="#oportunidades">Oportunidades</a>
      <a href="#contato">Contato</a>
    </nav>

    <a href="#oportunidades" class="btn-menu">Participe</a>
  </header>

  <main>
    <section class="hero" id="inicio">
      <div class="hero-conteudo">
        <span class="subtitulo">JUNTOS PODEMOS TRANSFORMAR</span>

        <h1>Pequenas atitudes podem <span>transformar vidas.</span></h1>

        <p>
          Conectamos pessoas, oportunidades e iniciativas sociais
          para construir um futuro melhor. Faça parte dessa transformação.
        </p>

        <div class="hero-botoes">
          <a href="#oportunidades" class="btn-principal">
            Quero participar
          </a>

          <a href="#sobre" class="btn-secundario">
            Conheça nossa missão
          </a>
        </div>
      </div>
    </section>

    <section class="sobre" id="sobre">
      <span class="subtitulo">QUEM SOMOS</span>

      <h2>Transformando solidariedade em oportunidades.</h2>

      <p>
        O SuaONG busca aproximar pessoas que desejam ajudar
        de iniciativas que precisam de apoio. Acreditamos que
        cada pessoa pode fazer a diferença na sociedade.
      </p>
    </section>

    <section class="oportunidades" id="oportunidades">
      <span class="subtitulo">FAÇA PARTE</span>

      <h2>Encontre sua oportunidade.</h2>

      <p>
        Descubra maneiras de contribuir, compartilhar seus conhecimentos
        e participar de ações que transformam comunidades.
      </p>

      <div id="lista-vagas">
        Carregando oportunidades...
      </div>

      <a href="/cadastro.html" class="btn-principal">
        Quero ser voluntário
      </a>
    </section>

    <section class="contato" id="contato">
      <h2>Vamos transformar o futuro juntos?</h2>

      <p>Entre em contato e descubra como participar.</p>
    </section>
  </main>

  <footer>
    <p>© 2026 SuaONG. Todos os direitos reservados.</p>
  </footer>
`

async function carregarVagas() {
    const lista = document.querySelector('#lista-vagas');

    try {
        const resposta = await fetch(`${API_URL}/vagas`);

        if (!resposta.ok) {
            throw new Error('Não foi possível carregar as oportunidades.');
        }

        const vagas = await resposta.json();

        lista.innerHTML = '';

        if (vagas.length === 0) {
            lista.classList.add('lista-vagas-vazia');
            lista.textContent = 'Ainda não temos oportunidades disponíveis. Volte em breve!';
            return;
        }

        lista.classList.remove('lista-vagas-vazia');

        vagas.forEach(vaga => {
            const cartao = document.createElement('article');
            cartao.className = 'vaga-card';

            const cargo = document.createElement('h3');
            cargo.textContent = vaga.cargo;

            const descricao = document.createElement('p');
            descricao.textContent = vaga.descricao;

            const requisitos = document.createElement('p');
            requisitos.textContent = `Requisitos: ${vaga.requisitos || 'Não informados'}`;

            const salario = document.createElement('p');
            salario.textContent = `Salário: ${vaga.salario ?? 'Não informado'}`;

            const quantidade = document.createElement('p');
            quantidade.textContent = `Quantidade de vagas: ${vaga.quantidade_vagas ?? 'Não informada'}`;

            cartao.appendChild(cargo);
            cartao.appendChild(descricao);
            cartao.appendChild(requisitos);
            cartao.appendChild(salario);
            cartao.appendChild(quantidade);

            lista.appendChild(cartao);
        });

    } catch (erro) {
        lista.textContent = erro.message;
        console.error(erro);
    }
}

carregarVagas();
