

export const SUPABASE_URL = 'https://pahpmukmroaattragztk.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_uiGaVekm7pF9CL9wi1gzIA_l6hG_Rem';


export const TABELA = 'trabalho3';
export const CHAVE_PRIMARIA = 'id';


export const CAMPOS = [
    { nome: 'id', rotulo: 'ID', tipo: 'number', obrigatorio: true, min: 1, passo: '1' },
    { nome: 'nome', rotulo: 'Nome do aluno', tipo: 'text', obrigatorio: true },
    { nome: 'nota', rotulo: 'Nota', tipo: 'number', obrigatorio: true, min: 0, max: 10, passo: '0.01' }
];
