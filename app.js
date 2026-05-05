const express = require('express');
const frasesModule = require('./frases'); // Importa o módulo com as frases
const app = express();
const PORT = process.env.PORT || 3000;

// Rota para obter a frase do dia
app.get('/', (req, res) => {
    const frases = frasesModule.frases;
    const diaDoMes = new Date().getDate(); // Obtém o dia do mês atual
    const indiceDaFrase = diaDoMes % frases.length; // Calcula o índice da frase com base no dia do mês

    const fraseDoDia = frases[indiceDaFrase]; // Obtém a frase do dia

    res.json({ frase: fraseDoDia, diaDoMes: diaDoMes });
});

// Iniciar o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

module.exports = app; // Exporta o app para testes unitários
