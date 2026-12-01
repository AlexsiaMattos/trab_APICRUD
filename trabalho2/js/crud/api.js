import { SUPABASE_URL, SUPABASE_ANON_KEY, TABELA, CHAVE_PRIMARIA } from './config.js';

const BASE = `${SUPABASE_URL}/rest/v1/${TABELA}`;

const CABECALHOS = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json'
};

if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
    CABECALHOS.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
}

function filtroPorId(id) {
    return `${CHAVE_PRIMARIA}=eq.${encodeURIComponent(id)}`;
}

async function requisitar(url, opcoes = {}) {
    if (SUPABASE_URL.includes('SEU-PROJETO')) {
        throw new Error('Configure a URL, a chave e a tabela em js/crud/config.js.');
    }

    let resposta;
    try {
        resposta = await fetch(url, {
            ...opcoes,
            headers: { ...CABECALHOS, ...opcoes.headers }
        });
    } catch (erro) {
        throw new Error('Não foi possível conectar ao Supabase. Verifique a internet e a URL do projeto.');
    }

    if (!resposta.ok) {
        let detalhe = '';
        try {
            const corpo = await resposta.json();
            detalhe = corpo.message || corpo.hint || '';
        } catch (erro) {
            detalhe = '';
        }
        throw new Error(`Erro ${resposta.status}${detalhe ? ': ' + detalhe : ''}`);
    }

    return resposta.status === 204 ? [] : resposta.json();
}

export function listar() {
    return requisitar(`${BASE}?select=*&order=${CHAVE_PRIMARIA}.asc`);
}

// READ - um registro
export async function buscar(id) {
    const registros = await requisitar(`${BASE}?select=*&${filtroPorId(id)}`);
    return registros[0] || null;
}

export async function proximoId() {
    const registros = await requisitar(`${BASE}?select=${CHAVE_PRIMARIA}&order=${CHAVE_PRIMARIA}.desc&limit=1`);
    return registros.length ? Number(registros[0][CHAVE_PRIMARIA]) + 1 : 1;
}


export async function criar(dados) {
    const registros = await requisitar(BASE, {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(dados)
    });
    return registros[0];
}

export async function atualizar(id, dados) {
    const registros = await requisitar(`${BASE}?${filtroPorId(id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(dados)
    });
    if (registros.length === 0) {
        throw new Error('Nenhum registro foi alterado. Verifique se ele existe e as políticas (RLS) da tabela.');
    }
    return registros[0];
}


export async function excluir(id) {
    const registros = await requisitar(`${BASE}?${filtroPorId(id)}`, {
        method: 'DELETE',
        headers: { Prefer: 'return=representation' }
    });
    if (registros.length === 0) {
        throw new Error('Nenhum registro foi excluído. Verifique se ele existe e as políticas (RLS) da tabela.');
    }
}
