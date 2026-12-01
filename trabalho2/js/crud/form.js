import { CAMPOS, CHAVE_PRIMARIA } from './config.js';
import { buscar, criar, atualizar, proximoId } from './api.js';
import { mostrarMensagem } from './ui.js';

const formulario = document.querySelector('#crud-form');
const containerCampos = document.querySelector('#campos');
const mensagem = document.querySelector('#mensagem');
const titulo = document.querySelector('#titulo-form');
const botaoSalvar = document.querySelector('#btn-salvar');

const id = new URLSearchParams(window.location.search).get('id');

function criarEntrada(campo) {
    let entrada;

    if (campo.tipo === 'textarea') {
        entrada = document.createElement('textarea');
        entrada.rows = 4;
    } else if (campo.tipo === 'select') {
        entrada = document.createElement('select');
        const vazio = document.createElement('option');
        vazio.value = '';
        vazio.textContent = 'Selecione...';
        entrada.appendChild(vazio);
        (campo.opcoes || []).forEach(opcao => {
            const item = document.createElement('option');
            item.value = opcao;
            item.textContent = opcao;
            entrada.appendChild(item);
        });
    } else {
        entrada = document.createElement('input');
        entrada.type = campo.tipo;
    }

    entrada.id = `campo-${campo.nome}`;
    entrada.name = campo.nome;

    if (campo.obrigatorio && campo.tipo !== 'checkbox') entrada.required = true;
    if (id && campo.nome === CHAVE_PRIMARIA) entrada.readOnly = true;
    if (campo.maxlength) entrada.maxLength = campo.maxlength;
    if (campo.tipo === 'number') {
        entrada.step = campo.passo || 'any';
        if (campo.min !== undefined) entrada.min = campo.min;
        if (campo.max !== undefined) entrada.max = campo.max;
    }

    return entrada;
}

function criarCampo(campo) {
    const bloco = document.createElement('div');
    const rotulo = document.createElement('label');
    rotulo.htmlFor = `campo-${campo.nome}`;
    rotulo.textContent = campo.rotulo;

    const entrada = criarEntrada(campo);

    if (campo.tipo === 'checkbox') {
        bloco.className = 'campo-checkbox';
        bloco.append(entrada, rotulo);
    } else {
        bloco.className = 'campo';
        bloco.append(rotulo, entrada);
    }
    return bloco;
}

function lerFormulario() {
    const dados = {};
    CAMPOS.forEach(campo => {
        if (id && campo.nome === CHAVE_PRIMARIA) return;
        const entrada = formulario.elements[campo.nome];
        if (campo.tipo === 'checkbox') {
            dados[campo.nome] = entrada.checked;
            return;
        }
        const valor = entrada.value.trim();
        if (valor === '') {
            dados[campo.nome] = null;
        } else if (campo.tipo === 'number') {
            dados[campo.nome] = Number(valor);
        } else {
            dados[campo.nome] = valor;
        }
    });
    return dados;
}

function preencherFormulario(registro) {
    CAMPOS.forEach(campo => {
        const entrada = formulario.elements[campo.nome];
        const valor = registro[campo.nome];
        if (campo.tipo === 'checkbox') {
            entrada.checked = Boolean(valor);
        } else if (campo.tipo === 'date') {
            entrada.value = valor ? String(valor).slice(0, 10) : '';
        } else {
            entrada.value = valor ?? '';
        }
    });
}

async function sugerirId() {
    try {
        formulario.elements[CHAVE_PRIMARIA].value = await proximoId();
    } catch (erro) {
        mostrarMensagem(mensagem, erro.message, 'erro');
    }
}

async function carregarRegistro() {
    titulo.textContent = 'Alterar registro';
    mostrarMensagem(mensagem, 'Carregando...', 'info');
    try {
        const registro = await buscar(id);
        if (!registro) {
            mostrarMensagem(mensagem, 'Registro não encontrado.', 'erro');
            botaoSalvar.disabled = true;
            return;
        }
        preencherFormulario(registro);
        mostrarMensagem(mensagem, '');
    } catch (erro) {
        mostrarMensagem(mensagem, erro.message, 'erro');
        botaoSalvar.disabled = true;
    }
}

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    botaoSalvar.disabled = true;

    try {
        const dados = lerFormulario();
        if (id) {
            await atualizar(id, dados);
            mostrarMensagem(mensagem, 'Registro alterado com sucesso! Redirecionando...', 'sucesso');
            setTimeout(() => { window.location.href = 'crud-lista.html'; }, 1200);
            return;
        }
        await criar(dados);
        formulario.reset();
        await sugerirId();
        mostrarMensagem(mensagem, 'Registro cadastrado com sucesso!', 'sucesso');
    } catch (erro) {
        mostrarMensagem(mensagem, erro.message, 'erro');
    }
    botaoSalvar.disabled = false;
});

CAMPOS.forEach(campo => containerCampos.appendChild(criarCampo(campo)));

if (id) {
    carregarRegistro();
} else {
    sugerirId();
}
