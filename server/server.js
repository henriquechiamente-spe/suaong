
import cors from 'cors';
import express from 'express';
import conexao from './config/database.js';

const app = express();
const PORTA = 3000;

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
    res.json({
        mensagem: 'API SuaONG funcionando!'
    });
});

app.get('/teste-banco', async (req, res) => {
    try {
        await conexao.query('SELECT 1');

        res.json({
            mensagem: 'Conexão com MySQL realizada com sucesso!'
        });

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.post('/candidatos', async (req, res) => {
    const {
        nome,
        cpf,
        email,
        telefone,
        data_nascimento,
        formacao,
        experiencia_profissional,
        id_vaga
    } = req.body;

    if (!nome || !cpf || !email || !telefone || !data_nascimento || !formacao || !id_vaga) {
        return res.status(400).json({
            erro: 'Preencha todos os campos obrigatórios e selecione uma vaga!'
        });
    }

    const vagaSelecionada = Number(id_vaga);

    if (!Number.isInteger(vagaSelecionada) || vagaSelecionada <= 0) {
        return res.status(400).json({
            erro: 'Selecione uma vaga válida!'
        });
    }

    let conexaoTransacao;
    let transacaoIniciada = false;

    try {
        conexaoTransacao = await conexao.getConnection();

        await conexaoTransacao.beginTransaction();
        transacaoIniciada = true;

        const [vagas] = await conexaoTransacao.query(
            "SELECT id_vaga FROM vaga WHERE id_vaga = ? AND status = 'aberta'",
            [vagaSelecionada]
        );

        if (vagas.length === 0) {
            await conexaoTransacao.rollback();
            transacaoIniciada = false;

            return res.status(404).json({
                erro: 'Essa oportunidade não está disponível!'
            });
        }

        const sql = `
            INSERT INTO candidato
            (nome, cpf, email, telefone, data_nascimento, formacao, experiencia_profissional)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const valores = [
            nome,
            cpf,
            email,
            telefone,
            data_nascimento,
            formacao,
            experiencia_profissional || null
        ];

        const [resultado] = await conexaoTransacao.query(sql, valores);

        await conexaoTransacao.query(
            'INSERT INTO candidatura (id_candidato, id_vaga) VALUES (?, ?)',
            [resultado.insertId, vagaSelecionada]
        );

        await conexaoTransacao.commit();
        transacaoIniciada = false;

        res.status(201).json({
            mensagem: 'Candidato cadastrado e candidatura registrada com sucesso!',
            id_candidato: resultado.insertId,
            id_vaga: vagaSelecionada
        });

    } catch (erro) {
        if (conexaoTransacao && transacaoIniciada) {
            await conexaoTransacao.rollback();
        }

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                erro: 'CPF ou e-mail já cadastrado!'
            });
        }

        res.status(500).json({
            erro: erro.message
        });

    } finally {
        if (conexaoTransacao) {
            conexaoTransacao.release();
        }
    }
});

app.get('/candidatos', async (req, res) => {
    try {
        const [candidatos] = await conexao.query(
            `SELECT id_candidato, nome, email, telefone,
                    data_nascimento, formacao, experiencia_profissional
             FROM candidato`
        );

        res.json(candidatos);

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.get('/candidatos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [candidatos] = await conexao.query(
            `SELECT id_candidato, nome, email, telefone,
                    data_nascimento, formacao, experiencia_profissional
             FROM candidato
             WHERE id_candidato = ?`,
            [id]
        );

        if (candidatos.length === 0) {
            return res.status(404).json({
                mensagem: 'Candidato não encontrado!'
            });
        }

        res.json(candidatos[0]);

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.put('/candidatos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nome,
            cpf,
            email,
            telefone,
            data_nascimento,
            formacao,
            experiencia_profissional
        } = req.body;

        if (!nome || !cpf || !email || !telefone || !data_nascimento || !formacao) {
            return res.status(400).json({
                erro: 'Preencha todos os campos obrigatórios!'
            });
        }

        const sql = `
            UPDATE candidato
            SET nome = ?,
                cpf = ?,
                email = ?,
                telefone = ?,
                data_nascimento = ?,
                formacao = ?,
                experiencia_profissional = ?
            WHERE id_candidato = ?
        `;

        const valores = [
            nome,
            cpf,
            email,
            telefone,
            data_nascimento,
            formacao,
            experiencia_profissional || null,
            id
        ];

        const [resultado] = await conexao.query(sql, valores);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Candidato não encontrado!'
            });
        }

        res.json({
            mensagem: 'Candidato atualizado com sucesso!'
        });

    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                erro: 'CPF ou e-mail já cadastrado!'
            });
        }

        res.status(500).json({
            erro: erro.message
        });
    }
});

app.delete('/candidatos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexao.query(
            'DELETE FROM candidato WHERE id_candidato = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Candidato não encontrado!'
            });
        }

        res.json({
            mensagem: 'Candidato excluído com sucesso!'
        });

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.get('/vagas/total', async (req, res) => {
    try {
        const [resultado] = await conexao.query(
            'SELECT COUNT(*) AS total FROM vaga'
        );

        res.json({
            total: resultado[0].total
        });

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.get('/vagas', async (req, res) => {
    try {
        const [vagas] = await conexao.query(
            `SELECT id_vaga, cargo, descricao, requisitos,
                    salario, quantidade_vagas, data_publicacao, status
             FROM vaga
             WHERE status = 'aberta'
             ORDER BY data_publicacao DESC`
        );

        res.json(vagas);

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.get('/candidaturas', async (req, res) => {
    try {
        const [candidaturas] = await conexao.query(`
            SELECT
                ca.id_candidato,
                ca.id_vaga,
                ca.data_candidatura,
                ca.status,
                c.nome,
                c.email,
                c.telefone,
                v.cargo
            FROM candidatura ca
            INNER JOIN candidato c
                ON ca.id_candidato = c.id_candidato
            INNER JOIN vaga v
                ON ca.id_vaga = v.id_vaga
            ORDER BY ca.data_candidatura DESC
        `);

        res.json(candidaturas);

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.put('/candidaturas/:id_candidato/:id_vaga', async (req, res) => {
    try {
        const { id_candidato, id_vaga } = req.params;
        const { status } = req.body;

        const statusPermitidos = [
            'pendente',
            'em_analise',
            'aprovada',
            'rejeitada'
        ];

        if (!statusPermitidos.includes(status)) {
            return res.status(400).json({
                erro: 'Status inválido.'
            });
        }

        const [candidaturas] = await conexao.query(
            `SELECT id_candidato
             FROM candidatura
             WHERE id_candidato = ? AND id_vaga = ?`,
            [id_candidato, id_vaga]
        );

        if (candidaturas.length === 0) {
            return res.status(404).json({
                erro: 'Candidatura não encontrada.'
            });
        }

        await conexao.query(
            `UPDATE candidatura
             SET status = ?
             WHERE id_candidato = ? AND id_vaga = ?`,
            [status, id_candidato, id_vaga]
        );

        res.json({
            mensagem: 'Status da candidatura atualizado com sucesso!',
            status
        });

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    }
});

app.listen(PORTA, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORTA}`);
});
