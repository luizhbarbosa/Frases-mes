const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { criarApp, diaEmSaoPaulo, escolherFrase } = require('../app');
const { frases } = require('../frases');

function pedir(app, caminho) {
    return new Promise((resolve, reject) => {
        const server = app.listen(0, async () => {
            const { port } = server.address();

            try {
                const resposta = await fetch(`http://127.0.0.1:${port}${caminho}`);
                const corpo = await resposta.json();
                resolve({ status: resposta.status, corpo });
            } catch (erro) {
                reject(erro);
            } finally {
                server.close();
            }
        });
    });
}

describe('escolherFrase', () => {
    it('usa a primeira frase no dia 1', () => {
        assert.equal(escolherFrase(frases, 1), frases[0]);
    });

    it('volta ao início quando o dia passa do tamanho da lista', () => {
        assert.equal(escolherFrase(frases, 31), frases[0]);
    });
});

describe('diaEmSaoPaulo', () => {
    it('mantém o dia anterior no Brasil antes das 21h UTC', () => {
        const instante = new Date('2026-01-01T02:30:00.000Z');
        assert.equal(diaEmSaoPaulo(instante), 31);
    });

    it('vira o dia no Brasil à meia-noite de São Paulo', () => {
        const instante = new Date('2026-01-01T03:00:00.000Z');
        assert.equal(diaEmSaoPaulo(instante), 1);
    });
});

describe('GET /api/frase', () => {
    it('devolve a frase do dia pedido', async () => {
        const { status, corpo } = await pedir(criarApp(), '/api/frase?dia=2');

        assert.equal(status, 200);
        assert.deepEqual(corpo, { frase: frases[1], diaDoMes: 2 });
    });

    it('devolve a frase de hoje em São Paulo quando o dia não vem na URL', async () => {
        const { status, corpo } = await pedir(criarApp(), '/api/frase');

        assert.equal(status, 200);
        assert.equal(corpo.diaDoMes, diaEmSaoPaulo());
        assert.equal(corpo.frase, escolherFrase(frases, corpo.diaDoMes));
    });

    it('rejeita dia fora de 1 a 31', async () => {
        const { status, corpo } = await pedir(criarApp(), '/api/frase?dia=0');

        assert.equal(status, 400);
        assert.equal(corpo.erro, 'O parâmetro dia deve ser um inteiro de 1 a 31.');
    });

    it('informa quando não há frases cadastradas', async () => {
        const { status, corpo } = await pedir(criarApp([]), '/api/frase');

        assert.equal(status, 500);
        assert.equal(corpo.erro, 'Nenhuma frase cadastrada.');
    });
});

describe('GET /', () => {
    it('entrega a página da frase do dia', async () => {
        const app = criarApp();

        const resultado = await new Promise((resolve, reject) => {
            const server = app.listen(0, async () => {
                const { port } = server.address();

                try {
                    const resposta = await fetch(`http://127.0.0.1:${port}/`);
                    resolve({
                        status: resposta.status,
                        tipo: resposta.headers.get('content-type'),
                        html: await resposta.text(),
                    });
                } catch (erro) {
                    reject(erro);
                } finally {
                    server.close();
                }
            });
        });

        assert.equal(resultado.status, 200);
        assert.match(resultado.tipo, /text\/html/);
        assert.match(resultado.html, /Frase do dia/);
    });
});
