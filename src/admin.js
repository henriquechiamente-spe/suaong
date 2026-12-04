
import './style.css'

const API_URL = `http://${window.location.hostname}:3000`;

document.querySelector('#app').innerHTML = `
  <header class="navbar">
    <a href="/" class="logo">Sua<span>ONG</span></a>

    <span class="admin-identificacao">Painel administrativo</span>

    <a href="/" class="btn-secundario">Voltar ao site</a>
  </header>

  <main class="painel-admin">
    <section class="admin-cabecalho">
      <span class="subtitulo">ÁREA RESTRITA</span>

      <h1>Painel administrativo</h1>

      <p>
        Gerencie os candidatos e acompanhe as atividades da SuaONG.
      </p>
    </section>

    <section class="admin-resumo">
      <div class="admin-card">
        <h3>Total de candidatos</h3>
        <span id="total-candidatos">0</span>
      </div>

      <div class="admin-card">
        <h3>Total de vagas</h3>
        <span id="total-vagas">0</span>
      </div>
    </section>

    <section class="admin-candidatos">
      <h2>Candidatos cadastrados</h2>

      <div id="lista-candidatos">
        Carregando candidatos...
      </div>
    </section>

    <section class="admin-candidaturas">
      <h2>Candidaturas recebidas</h2>

      <div id="lista-candidaturas">
        Carregando candidaturas...
      </div>
    </section>
  </main>

  <div id="modal-candidato" class="modal-candidato">
    <div class="modal-conteudo">
      <button id="fechar-modal" type="button">Fechar</button>

      <div id="detalhes-candidato">
        Carregando informações...
      </div>
    </div>
  </div>
`

const modal = document.querySelector('#modal-candidato');
const fecharModal = document.querySelector('#fechar-modal');

fecharModal.addEventListener('click', () => {
    modal.classList.remove('ativo');
});

async function carregarCandidatos() {
    const lista = document.querySelector('#lista-candidatos');
    const total = document.querySelector('#total-candidatos');
    const totalVagas = document.querySelector('#total-vagas');

    try {
        const resposta = await fetch(`${API_URL}/candidatos`);

        if (!resposta.ok) {
            throw new Error('Não foi possível carregar os candidatos.');
        }

        const candidatos = await resposta.json();

        const respostaVagas = await fetch(`${API_URL}/vagas/total`);

        if (!respostaVagas.ok) {
            throw new Error('Não foi possível carregar o total de vagas.');
        }

        const dadosVagas = await respostaVagas.json();

        totalVagas.textContent = dadosVagas.total;
        total.textContent = candidatos.length;

        if (candidatos.length === 0) {
            lista.textContent = 'Nenhum candidato cadastrado.';
            return;
        }

        lista.innerHTML = candidatos.map(candidato => `
            <div class="admin-card">
                <h3>${candidato.nome}</h3>
                <p>${candidato.email}</p>
                <p>${candidato.telefone}</p>
                <button
                    type="button"
                    class="admin-btn-visualizar"
                    data-id="${candidato.id_candidato}"
                >
                    Visualizar
                </button>
            </div>
        `).join('');

        lista.querySelectorAll('.admin-btn-visualizar').forEach(botao => {
            botao.addEventListener('click', async () => {
                const id = botao.dataset.id;

                try {
                    const resposta = await fetch(`${API_URL}/candidatos/${id}`);

                    if (!resposta.ok) {
                        throw new Error('Não foi possível carregar os dados.');
                    }

                    const candidato = await resposta.json();

                    const detalhes = document.querySelector('#detalhes-candidato');

                    const dataNascimento = candidato.data_nascimento
                        ? new Date(candidato.data_nascimento).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
                        : 'Não informada';

                    detalhes.innerHTML = `
                        <h2>${candidato.nome}</h2>
                        <p><strong>E-mail:</strong> ${candidato.email}</p>
                        <p><strong>Telefone:</strong> ${candidato.telefone}</p>
                        <p><strong>Data de nascimento:</strong> ${dataNascimento}</p>
                        <p><strong>Formação:</strong> ${candidato.formacao || 'Não informada'}</p>
                        <p><strong>Experiência profissional:</strong> ${candidato.experiencia_profissional || 'Não informada'}</p>
                    `;

                    modal.classList.add('ativo');

                } catch (erro) {
                    alert(erro.message);
                }
            });
        });

    } catch (erro) {
        lista.textContent = erro.message;
        console.error(erro);
    }
}

async function carregarCandidaturas() {
    const lista = document.querySelector('#lista-candidaturas');

    try {
        const resposta = await fetch(`${API_URL}/candidaturas`);

        if (!resposta.ok) {
            throw new Error('Não foi possível carregar as candidaturas.');
        }

        const candidaturas = await resposta.json();

        lista.innerHTML = '';

        if (candidaturas.length === 0) {
            lista.textContent = 'Nenhuma candidatura recebida.';
            return;
        }

        candidaturas.forEach(candidatura => {
            const cartao = document.createElement('div');
            cartao.className = 'admin-card';

            const nome = document.createElement('h3');
            nome.textContent = candidatura.nome;

            const vaga = document.createElement('p');
            vaga.textContent = `Vaga: ${candidatura.cargo}`;

            const email = document.createElement('p');
            email.textContent = `E-mail: ${candidatura.email}`;

            const telefone = document.createElement('p');
            telefone.textContent = `Telefone: ${candidatura.telefone}`;

            const data = document.createElement('p');
            const dataFormatada = new Date(candidatura.data_candidatura)
                .toLocaleString('pt-BR', { timeZone: 'UTC' });
            data.textContent = `Data da candidatura: ${dataFormatada}`;

            const status = document.createElement('p');

            const nomesStatus = {
                pendente: 'Pendente',
                em_analise: 'Em análise',
                aprovada: 'Aprovada',
                rejeitada: 'Rejeitada'
            };

            status.className = `status-candidatura status-${candidatura.status}`;
            status.textContent = `Status: ${nomesStatus[candidatura.status] || candidatura.status}`;

            cartao.appendChild(nome);
            cartao.appendChild(vaga);
            cartao.appendChild(email);
            cartao.appendChild(telefone);
            cartao.appendChild(data);
            cartao.appendChild(status);

            if (candidatura.status === 'pendente' || candidatura.status === 'em_analise') {
                const botoes = document.createElement('div');
                botoes.className = 'admin-acoes-candidatura';

                const aprovar = document.createElement('button');
                aprovar.type = 'button';
                aprovar.className = 'admin-btn-aprovar';
                aprovar.textContent = 'Aprovar';

                const rejeitar = document.createElement('button');
                rejeitar.type = 'button';
                rejeitar.className = 'admin-btn-rejeitar';
                rejeitar.textContent = 'Rejeitar';

                aprovar.addEventListener('click', () => {
                    atualizarStatus(candidatura, 'aprovada', aprovar);
                });

                rejeitar.addEventListener('click', () => {
                    atualizarStatus(candidatura, 'rejeitada', rejeitar);
                });

                botoes.appendChild(aprovar);
                botoes.appendChild(rejeitar);

                cartao.appendChild(botoes);
            }

            lista.appendChild(cartao);
        });

    } catch (erro) {
        lista.textContent = erro.message;
        console.error(erro);
    }
}

async function atualizarStatus(candidatura, novoStatus, botao) {
    botao.disabled = true;

    try {
        const resposta = await fetch(
            `${API_URL}/candidaturas/${candidatura.id_candidato}/${candidatura.id_vaga}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    status: novoStatus
                })
            }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.erro || 'Não foi possível atualizar o status.');
        }

        alert(`Candidatura ${novoStatus === 'aprovada' ? 'aprovada' : 'rejeitada'} com sucesso!`);

        await carregarCandidaturas();

    } catch (erro) {
        botao.disabled = false;
        alert(erro.message);
    }
}

carregarCandidatos();
carregarCandidaturas();
