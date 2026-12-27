const fraseEl = document.querySelector('#frase');
const diaEl = document.querySelector('#dia');
const erroEl = document.querySelector('#erro');
const form = document.querySelector('#form');
const campoDia = document.querySelector('#campo-dia');
const botaoHoje = document.querySelector('#hoje');

function diaDaUrl() {
    return new URLSearchParams(window.location.search).get('dia');
}

async function carregar(dia) {
    erroEl.hidden = true;
    fraseEl.textContent = 'Carregando…';

    const url = dia ? `/api/frase?dia=${encodeURIComponent(dia)}` : '/api/frase';

    let resposta;
    let corpo;

    try {
        resposta = await fetch(url);
        corpo = await resposta.json();
    } catch {
        fraseEl.textContent = '';
        diaEl.textContent = '';
        erroEl.hidden = false;
        erroEl.textContent = 'Não foi possível carregar a frase.';
        return;
    }

    if (!resposta.ok) {
        fraseEl.textContent = '';
        diaEl.textContent = '';
        erroEl.hidden = false;
        erroEl.textContent = corpo.erro || 'Não foi possível carregar a frase.';
        return;
    }

    fraseEl.textContent = corpo.frase;
    diaEl.textContent = `Dia ${corpo.diaDoMes}`;
    campoDia.value = corpo.diaDoMes;
}

form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dia = campoDia.value;
    const url = new URL(window.location.href);
    url.searchParams.set('dia', dia);
    history.pushState({}, '', url);
    carregar(dia);
});

botaoHoje.addEventListener('click', () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('dia');
    history.pushState({}, '', url);
    carregar();
});

window.addEventListener('popstate', () => {
    carregar(diaDaUrl());
});

carregar(diaDaUrl());
