
import './style.css'

const API_URL = `http://${window.location.hostname}:3000`;

document.querySelector('#app').innerHTML = `
  <header class="navbar">
    <a href="/" class="logo">Sua<span>ONG</span></a>

    <a href="/" class="btn-secundario">Voltar ao início</a>
  </header>

  <main>
    <section class="cadastro">
      <span class="subtitulo">FAÇA PARTE DA MUDANÇA</span>

      <h2>Cadastre-se como voluntário</h2>

      <p>
        Preencha seus dados e venha fazer parte da nossa rede
        de pessoas que transformam vidas.
      </p>

      <form id="form-candidato">
        <div class="campo">
          <label for="nome">Nome completo</label>
          <input type="text" id="nome" name="nome" required>
        </div>

        <div class="campo">
          <label for="cpf">CPF</label>
          <input type="text" id="cpf" name="cpf" maxlength="11" required>
        </div>

        <div class="campo">
          <label for="email">E-mail</label>
          <input type="email" id="email" name="email" required>
        </div>

        <div class="campo">
          <label for="telefone">Telefone</label>
          <input type="tel" id="telefone" name="telefone" required>
        </div>

        <div class="campo">
          <label for="data_nascimento">Data de nascimento</label>
          <input type="date" id="data_nascimento" name="data_nascimento" required>
        </div>

        <div class="campo">
          <label for="formacao">Formação</label>
          <input type="text" id="formacao" name="formacao" required>
        </div>

        <div class="campo">
          <label for="experiencia_profissional">Experiência profissional</label>
          <textarea id="experiencia_profissional" name="experiencia_profissional" rows="4"></textarea>
        </div>

        <div class="campo campo-vaga">
          <label for="id_vaga">Vaga de interesse</label>
          <select id="id_vaga" name="id_vaga" required>
            <option value="" selected disabled>Carregando oportunidades...</option>
          </select>
        </div>

        <button type="submit" class="btn-principal" id="btn-cadastrar">
          Cadastrar como voluntário
        </button>
      </form>
    </section>
  </main>
`

const formulario = document.querySelector('#form-candidato');
const selecaoVaga = document.querySelector('#id_vaga');
const botaoCadastro = document.querySelector('#btn-cadastrar');

const mensagem = document.createElement('div');
mensagem.id = 'mensagem-sucesso';
mensagem.style.display = 'none';

formulario.before(mensagem);

botaoCadastro.disabled = true;

async function carregarVagas() {
    try {
        const resposta = await fetch(`${API_URL}/vagas`);

        if (!resposta.ok) {
            throw new Error('Não foi possível carregar as oportunidades.');
        }

        const vagas = await resposta.json();

        selecaoVaga.innerHTML = '';

        if (vagas.length === 0) {
            const opcao = document.createElement('option');
            opcao.value = '';
            opcao.textContent = 'Nenhuma oportunidade disponível';
            opcao.disabled = true;
            opcao.selected = true;

            selecaoVaga.appendChild(opcao);
            selecaoVaga.disabled = true;
            return;
        }

        const opcaoInicial = document.createElement('option');
        opcaoInicial.value = '';
        opcaoInicial.textContent = 'Selecione uma oportunidade';
        opcaoInicial.disabled = true;
        opcaoInicial.selected = true;
        opcaoInicial.defaultSelected = true;

        selecaoVaga.appendChild(opcaoInicial);

        vagas.forEach(vaga => {
            const opcao = document.createElement('option');

            opcao.value = vaga.id_vaga;
            opcao.textContent = vaga.cargo;

            selecaoVaga.appendChild(opcao);
        });

        selecaoVaga.disabled = false;
        botaoCadastro.disabled = false;

    } catch (erro) {
        selecaoVaga.innerHTML = '';

        const opcao = document.createElement('option');
        opcao.textContent = 'Erro ao carregar oportunidades';
        opcao.disabled = true;
        opcao.selected = true;

        selecaoVaga.appendChild(opcao);
        selecaoVaga.disabled = true;

        console.error(erro);
    }
}

carregarVagas();

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const dados = Object.fromEntries(new FormData(formulario));

    try {
        const resposta = await fetch(`${API_URL}/candidatos`, {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(dados)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.erro);
        }

        mensagem.textContent = 'Cadastro e candidatura realizados com sucesso! Obrigado por fazer parte da SuaONG.';
        mensagem.style.display = 'block';

        requestAnimationFrame(() => {
            mensagem.style.opacity = '1';
            mensagem.style.transform = 'translateY(0)';
        });

        setTimeout(() => {
            mensagem.style.opacity = '0';
            mensagem.style.transform = 'translateY(-10px)';

            setTimeout(() => {
                mensagem.style.display = 'none';
            }, 400);

        }, 5000);

        formulario.reset();

    } catch (erro) {
        alert('Erro ao cadastrar: ' + erro.message);
    }
});
