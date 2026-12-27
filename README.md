# Frases do mês

Página e API que mostram uma frase conforme o dia do mês, no fuso de São Paulo.

## Como rodar

```bash
npm install
npm start
```

O servidor sobe em `http://localhost:3000` (ou na porta definida por `PORT`).

Abra `http://localhost:3000` para ver a frase. O campo “Ver outro dia” troca o dia, e “Hoje” volta para a data atual.

## Rotas

`GET /api/frase` devolve a frase de hoje:

```json
{ "frase": "A persistência é o caminho do êxito.", "diaDoMes": 1 }
```

`GET /api/frase?dia=15` devolve a frase daquele dia. `dia` precisa ser um inteiro de 1 a 31.

A lista tem 30 frases. O dia 31 reutiliza a primeira, porque o índice é `(dia - 1) % quantidade`.

## Testes

```bash
npm test
```
