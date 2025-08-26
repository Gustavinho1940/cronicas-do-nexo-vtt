// =================================================================
// 1. IMPORTAÇÕES
// =================================================================
// Views (Páginas)
import { initHome } from './views/home.js';
import { initDashboard } from './views/dashboard.js';
import { initSession } from './views/session.js';
import { initLogin } from './views/login.js';
import { initRegister } from './views/register.js';

// Módulos de Lógica
import auth from './auth.js';

// =================================================================
// 2. VARIÁVEIS GLOBAIS DA APLICAÇÃO
// =================================================================
const appContainer = document.getElementById('app');
let cleanupCurrentView = null; // Armazena a função de limpeza da view atual

// =================================================================
// 3. MAPEAMENTO DE ROTAS
// =================================================================
const routes = {
    '/': initHome,
    '/login': initLogin,
    '/register': initRegister,
    '/dashboard': initDashboard,
    '/session': initSession,
};

// =================================================================
// 4. FUNÇÕES PRINCIPAIS (updateNav, router)
// =================================================================

/**
 * Atualiza os links de navegação no cabeçalho com base no status de login do usuário.
 */
function updateNav() {
    const navLinksContainer = document.getElementById('main-nav-links');
    if (!navLinksContainer) return;

    if (auth.isLoggedIn()) {
        // Se o usuário está logado, mostra links para o painel e logout.
        navLinksContainer.innerHTML = `
            <li><a href="/dashboard">Meu Painel</a></li>
            <li><a href="/session">Entrar na Sessão</a></li>
            <li><a href="#" id="logout-btn" title="Sair"><i class="fas fa-sign-out-alt"></i></a></li>
        `;
        // Adiciona o evento de clique para o botão de logout.
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
        });
    } else {
        // Se o usuário NÃO está logado, mostra um único ícone que leva para o login.
        navLinksContainer.innerHTML = `
            <li><a href="/login" title="Login / Registrar" style="font-size: 1.5rem;"><i class="fas fa-user-circle"></i></a></li>
        `;
    }
}

/**
 * Função principal do roteador. Decide qual view renderizar.
 */
const router = () => {
    // 1. Executa a função de limpeza da view anterior, se existir.
    if (cleanupCurrentView) {
        cleanupCurrentView();
        cleanupCurrentView = null;
    }

    const protectedRoutes = ['/dashboard', '/session'];
    const path = window.location.pathname;

    // 2. Lógica de Proteção de Rota
    if (protectedRoutes.includes(path) && !auth.isLoggedIn()) {
        console.log("Acesso negado. Redirecionando para /login.");
        history.replaceState(null, '', '/login'); // Altera a URL sem adicionar ao histórico
        initLogin(appContainer);
        updateNav();
        return; // Interrompe a execução para não renderizar a página errada
    }
    
    // 3. Lógica de Redirecionamento (evita que usuários logados vejam login/registro)
    if ((path === '/login' || path === '/register') && auth.isLoggedIn()) {
        console.log("Usuário já logado. Redirecionando para /dashboard.");
        history.replaceState(null, '', '/dashboard');
        initDashboard(appContainer);
        updateNav();
        return;
    }

    // 4. Renderiza a View Correta
    const viewFunction = routes[path] || routes['/']; // Pega a função da view ou a home como padrão
    const cleanup = viewFunction(appContainer); // Executa a função e recebe uma possível função de limpeza
    
    // 5. Armazena a nova função de limpeza
    if (typeof cleanup === 'function') {
        cleanupCurrentView = cleanup;
    }

    // 6. Atualiza a navegação para refletir o estado atual
    updateNav();
};

// =================================================================
// 5. EVENT LISTENERS GLOBAIS
// =================================================================

// Intercepta cliques em links para navegação SPA (Single Page Application)
document.addEventListener('click', (e) => {
    const target = e.target.closest('a');
    // Verifica se é um link interno (começa com '/') e não é o botão de logout
    if (target && target.pathname.startsWith('/') && target.id !== 'logout-btn') {
        e.preventDefault();
        history.pushState(null, '', target.href);
        router();
    }
});

// Ouve os botões de voltar/avançar do navegador
window.addEventListener('popstate', router);

// Garante que o roteador seja executado assim que a página carregar
document.addEventListener('DOMContentLoaded', router);