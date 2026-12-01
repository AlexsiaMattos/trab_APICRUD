import { CAMPOS, CHAVE_PRIMARIA } from './config.js';
import { listar, excluir } from './api.js';
import { mostrarMensagem } from './ui.js';

const cabecalho = document.querySelector('#tabela thead');
const corpo = document.querySelector('#tabela tbody');
const mensagem = document.querySelector('#mensagem');
const filtro = document.querySelector('#filtro');

const CAMPOS_LISTA = CAMPOS.filter(campo => campo.nome !== CHAVE_PRIMARIA);

let registros = [];

function formatar(valor, campo) {
    if (valor === null || valor === undefined) return '';
    if (campo.tipo === 'checkbox') return valor ? 'Sim' : 'Não';
    return String(valor);
}

function renderizarCabecalho() {
    const linha = document.createElement('tr');
    const colunas = [{ rotulo: 'ID' }, ...CAMPOS_LISTA, { rotulo: 'Ações' }];
    colunas.forEach(coluna => {
        const th = document.createElement('th');
        th.textContent = coluna.rotulo;
        linha.appendChild(th);
    });
    cabecalho.appendChild(linha);
}

function criarCelulaAcoes(registro) {
    const td = document.createElement('td');
    td.className = 'acoes';

    const editar = document.createElement('a');
    editar.className = 'botao';
    editar.href = `crud-form.html?id=${encodeURIComponent(registro[CHAVE_PRIMARIA])}`;
    editar.textContent = 'Editar';

    const apagar = document.createElement('button');
    apagar.type = 'button';
    apagar.textContent = 'Excluir';
    apagar.addEventListener('click', () => confirmarExclusao(registro));

    td.append(editar, ' ', apagar);
    return td;
}

function renderizarLinhas() {
    const termo = filtro.value.trim().toLowerCase();
    const visiveis = registros.filter(registro =>
        CAMPOS_LISTA.some(campo => formatar(registro[campo.nome], campo).toLowerCase().includes(termo))
    );

    corpo.replaceChildren();

    visiveis.forEach(registro => {
        const linha = document.createElement('tr');

        const tdId = document.createElement('td');
        tdId.textContent = registro[CHAVE_PRIMARIA];
        linha.appendChild(tdId);

        CAMPOS_LISTA.forEach(campo => {
            const td = document.createElement('td');
            td.textContent = formatar(registro[campo.nome], campo);
            linha.appendChild(td);
        });

        linha.appendChild(criarCelulaAcoes(registro));
        corpo.appendChild(linha);
    });

    if (registros.length > 0 && visiveis.length === 0) {
        mostrarMensagem(mensagem, 'Nenhum registro encontrado para a busca.', 'info');
    } else if (registros.length === 0) {
        mostrarMensagem(mensagem, 'Nenhum registro cadastrado ainda.', 'info');
    } else {
        mostrarMensagem(mensagem, '');
    }
}

async function carregar() {
    mostrarMensagem(mensagem, 'Carregando...', 'info');
    try {
        registros = await listar();
        renderizarLinhas();
    } catch (erro) {
        mostrarMensagem(mensagem, erro.message, 'erro');
    }
}

async function confirmarExclusao(registro) {
    if (!window.confirm('Deseja realmente excluir este registro?')) return;
    try {
        await excluir(registro[CHAVE_PRIMARIA]);
        registros = registros.filter(item => item[CHAVE_PRIMARIA] !== registro[CHAVE_PRIMARIA]);
        renderizarLinhas();
        mostrarMensagem(mensagem, 'Registro excluído com sucesso.', 'sucesso');
    } catch (erro) {
        mostrarMensagem(mensagem, erro.message, 'erro');
    }
}

filtro.addEventListener('input', renderizarLinhas);

renderizarCabecalho();
carregar();
