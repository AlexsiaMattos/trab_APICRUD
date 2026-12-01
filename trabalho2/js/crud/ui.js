export function mostrarMensagem(elemento, texto, tipo = 'info') {
    elemento.textContent = texto;
    elemento.className = texto ? `mensagem ${tipo}` : 'mensagem';
}
