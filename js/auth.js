const TOKEN_KEY = 'userToken';

const auth = {
    /**
     * Salva o token de autenticação no localStorage.
     * @param {string} token - O token JWT recebido do servidor.
     */
    saveToken(token) {
        localStorage.setItem(TOKEN_KEY, token);
    },

    /**
     * Pega o token de autenticação do localStorage.
     * @returns {string|null} - O token, ou null se não existir.
     */
    getToken() {
        return localStorage.getItem(TOKEN_KEY);
    },

    /**
     * Verifica se o usuário está logado (se existe um token).
     * @returns {boolean}
     */
    isLoggedIn() {
        return !!this.getToken(); // O '!!' transforma o resultado em um booleano (true/false)
    },

    /**
     * Remove o token, efetivamente deslogando o usuário.
     */
    logout() {
        localStorage.removeItem(TOKEN_KEY);
        // Redireciona para a página de login após o logout
        window.location.assign('/login');
    }
};

export default auth;