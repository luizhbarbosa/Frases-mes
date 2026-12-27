const path = require('path');
const express = require('express');
const { frases } = require('./frases');

const PORT = process.env.PORT || 3000;
const TIMEZONE = 'America/Sao_Paulo';

function diaEmSaoPaulo(date = new Date()) {
    const dia = new Intl.DateTimeFormat('en-US', {
        timeZone: TIMEZONE,
        day: 'numeric',
    }).format(date);

    return Number(dia);
}

function escolherFrase(lista, diaDoMes) {
    return lista[(diaDoMes - 1) % lista.length];
}

function criarApp(listaFrases = frases) {
    const app = express();

    app.use(express.static(path.join(__dirname, 'public')));

    app.get('/api/frase', (req, res) => {
        if (!Array.isArray(listaFrases) || listaFrases.length === 0) {
            return res.status(500).json({ erro: 'Nenhuma frase cadastrada.' });
        }

        let diaDoMes;

        if (req.query.dia !== undefined) {
            diaDoMes = Number(req.query.dia);

            if (!Number.isInteger(diaDoMes) || diaDoMes < 1 || diaDoMes > 31) {
                return res.status(400).json({
                    erro: 'O parâmetro dia deve ser um inteiro de 1 a 31.',
                });
            }
        } else {
            diaDoMes = diaEmSaoPaulo();
        }

        res.json({
            frase: escolherFrase(listaFrases, diaDoMes),
            diaDoMes,
        });
    });

    return app;
}

const app = criarApp();

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
}

module.exports = { app, criarApp, diaEmSaoPaulo, escolherFrase };
