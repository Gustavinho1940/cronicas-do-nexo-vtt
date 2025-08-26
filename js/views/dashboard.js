// js/views/dashboard.js
import auth from '../auth.js';

export function initDashboard(container) {
    console.log("Inicializando o Dashboard dinâmico.");

    container.innerHTML = `
        <div id="create-char-modal" class="modal-overlay">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Criar Novo Personagem</h2>
                    <button class="modal-close" data-modal-id="create-char-modal">&times;</button>
                </div>
                <form id="create-char-form">
                    <div class="form-group"><label for="char-name">Nome do Personagem</label><input type="text" id="char-name" required></div>
                    <div class="form-group"><label for="char-class">Classe</label><input type="text" id="char-class"></div>
                    <div class="form-group"><label for="char-origin">Origem</label><input type="text" id="char-origin"></div>
                    <button type="submit" class="btn" style="width: 100%;">Salvar Personagem</button>
                    <p id="char-modal-message" class="message error"></p>
                </form>
            </div>
        </div>

        <div id="create-session-modal" class="modal-overlay">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Criar Nova Mesa</h2>
                    <button class="modal-close" data-modal-id="create-session-modal">&times;</button>
                </div>
                <form id="create-session-form">
                    <div class="form-group"><label for="session-name">Nome da Mesa</label><input type="text" id="session-name" required></div>
                    <button type="submit" class="btn" style="width: 100%;">Criar Mesa</button>
                    <p id="session-modal-message" class="message error"></p>
                </form>
            </div>
        </div>

        <header class="dashboard-header"><h1>Meu Painel</h1></header>
        <div class="dashboard-grid">
            <section id="my-sessions">
                <div class="section-header">
                    <h2>Minhas Mesas</h2>
                    <button id="open-session-modal-btn" class="btn">Criar Nova Mesa</button>
                </div>
                <div id="session-list" class="card-list">
                    <p class="loading-text">Carregando mesas...</p>
                </div>
            </section>
            <section id="my-characters">
                <div class="section-header">
                    <h2>Meus Personagens</h2>
                    <button id="open-char-modal-btn" class="btn">Criar Personagem</button>
                </div>
                <div id="character-list" class="card-list">
                    <p class="loading-text">Carregando personagens...</p>
                </div>
            </section>
        </div>
    `;

    // --- Seletores de Elementos ---
    const modals = {
        char: container.querySelector('#create-char-modal'),
        session: container.querySelector('#create-session-modal'),
    };
    const lists = {
        char: container.querySelector('#character-list'),
        session: container.querySelector('#session-list'),
    };
    const forms = {
        char: container.querySelector('#create-char-form'),
        session: container.querySelector('#create-session-form'),
    };
    const messages = {
        char: container.querySelector('#char-modal-message'),
        session: container.querySelector('#session-modal-message'),
    };

    // --- Funções de Renderização (com cards de "estado vazio") ---
    const renderItems = (listElement, items, renderFunc, emptyStateHTML) => {
        listElement.innerHTML = '';
        if (items.length === 0) {
            listElement.innerHTML = emptyStateHTML;
        } else {
            items.forEach(item => listElement.appendChild(renderFunc(item)));
        }
    };
    
    const charEmptyState = `
        <div class="empty-state-card">
            <i class="fas fa-user-plus"></i>
            <h4>Crie seu Primeiro Personagem</h4>
            <p>Seus heróis, vilões e aventureiros aparecerão aqui. Clique no botão acima para começar!</p>
        </div>
    `;
    const sessionEmptyState = `
         <div class="empty-state-card">
            <i class="fas fa-dungeon"></i>
            <h4>Organize sua Próxima Aventura</h4>
            <p>Todas as mesas que você mestrar ou jogar serão listadas aqui. Crie uma nova e convide seus amigos!</p>
        </div>
    `;

    const createCharacterCard = (char) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-info">
                <h4>${char.name}</h4>
                <span>Classe: ${char.class || 'N/A'} | Origem: ${char.origin || 'N/A'}</span>
            </div>
            <a href="/character/${char._id}" class="btn">Ver Ficha</a>
        `;
        return card;
    };

    const createSessionCard = (session) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-info">
                <h4>${session.name}</h4>
                <span>Mestre: <strong>${session.gameMasterName || 'Desconhecido'}</strong></span>
            </div>
            <a href="/session?id=${session._id}" class="btn">Entrar na Sessão</a>
        `;
        return card;
    };

    // --- Funções de Fetch ---
    const fetchData = async (endpoint, listElement, renderFunc, emptyStateHTML) => {
        try {
            const response = await fetch(endpoint, { headers: auth.getAuthHeader() });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Falha ao buscar dados.');
            renderItems(listElement, data, renderFunc, emptyStateHTML);
        } catch (error) {
            listElement.innerHTML = `<p class="message error">${error.message}</p>`;
        }
    };
    
    // --- Lógica dos Modais ---
    const setupModals = () => {
        container.querySelector('#open-char-modal-btn').addEventListener('click', () => modals.char.style.display = 'flex');
        container.querySelector('#open-session-modal-btn').addEventListener('click', () => modals.session.style.display = 'flex');

        container.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                const modalId = btn.dataset.modalId.includes('char') ? 'char' : 'session';
                modals[modalId].style.display = 'none';
            });
        });
        Object.values(modals).forEach(modal => {
            modal.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none'; });
        });
    };

    // --- Lógica dos Formulários ---
    forms.char.addEventListener('submit', async (e) => {
        e.preventDefault();
        messages.char.textContent = '';
        const charData = {
            name: container.querySelector('#char-name').value,
            characterClass: container.querySelector('#char-class').value,
            origin: container.querySelector('#char-origin').value,
        };
        try {
            const response = await fetch('/api/characters', {
                method: 'POST',
                headers: auth.getAuthHeader(),
                body: JSON.stringify(charData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            modals.char.style.display = 'none';
            forms.char.reset();
            fetchData('/api/characters', lists.char, createCharacterCard, charEmptyState);
        } catch (error) {
            messages.char.textContent = error.message;
        }
    });

    forms.session.addEventListener('submit', async (e) => {
        e.preventDefault();
        messages.session.textContent = '';
        const sessionData = { name: container.querySelector('#session-name').value };
        try {
            const response = await fetch('/api/sessions', {
                method: 'POST',
                headers: auth.getAuthHeader(),
                body: JSON.stringify(sessionData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            modals.session.style.display = 'none';
            forms.session.reset();
            fetchData('/api/sessions', lists.session, createSessionCard, sessionEmptyState);
        } catch (error) {
            messages.session.textContent = error.message;
        }
    });

    // --- Inicialização ---
    setupModals();
    fetchData('/api/characters', lists.char, createCharacterCard, charEmptyState);
    fetchData('/api/sessions', lists.session, createSessionCard, sessionEmptyState);
}