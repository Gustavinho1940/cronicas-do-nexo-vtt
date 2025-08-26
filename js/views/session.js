// Importa os componentes que serão usados como janelas flutuantes
import { createCharacterSheet } from '../components/characterSheet.js';
import { createDiceRoller } from '../components/diceRoller.js';
import { createInventory } from '../components/inventory.js';
import { createGmPanel } from '../components/gmPanel.js'; // <- Importa o novo painel

export function initSession(container) {
    console.log("Inicializando a Sala de Sessão.");
    
    container.innerHTML = `
        <style>
            #session-view {
                display: grid;
                grid-template-columns: 1fr;
                grid-template-rows: 1fr auto;
                height: calc(100vh - 140px); /* Altura da tela menos header/footer */
                width: 100%;
                position: relative;
            }
            #game-board {
                background-color: #000;
                background-image: url('assets/images/feature-gm.jpg');
                background-size: cover;
                background-position: center;
                position: relative;
                border-radius: 8px;
                overflow: hidden;
            }
            #session-log {
                position: absolute;
                bottom: 10px;
                left: 10px;
                width: 350px;
                height: 200px;
                background: rgba(0,0,0,0.5);
                padding: 10px;
                border-radius: 5px;
                overflow-y: hidden;
                display: flex;
                flex-direction: column-reverse;
                z-index: 5;
            }
            #session-log .log-entry {
                margin-top: 5px;
                padding: 5px;
                background: rgba(26,26,26,0.8);
                border-radius: 3px;
                animation: fadeIn 0.5s ease;
            }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

            #toolbar {
                background-color: var(--color-surface);
                padding: 10px;
                display: flex;
                justify-content: center;
                gap: 1rem;
                border-radius: 8px;
                margin-top: 1rem;
            }
            .tool-btn {
                background: none;
                border: 1px solid var(--color-primary);
                color: var(--color-text);
                padding: 10px 15px;
                cursor: pointer;
                border-radius: 5px;
                font-size: 1rem;
            }
            .floating-window {
                display: none;
                resize: both;
                overflow: auto;
            }
            .window-header {
                background-color: var(--color-primary);
                padding: 8px;
                cursor: move;
                color: white;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-top-left-radius: 8px;
                border-top-right-radius: 8px;
            }
            .window-close-btn {
                cursor: pointer;
                background: none;
                border: none;
                color: white;
                font-size: 1.2rem;
            }
        </style>

        <div id="session-view">
            <div id="game-board">
                <div id="session-log"></div>
            </div>
            
            <div id="toolbar">
                <button class="tool-btn" data-window="character-sheet-window">Ficha</button>
                <button class="tool-btn" data-window="dice-roller-window">Dados</button>
                <button class="tool-btn" data-window="inventory-window">Inventário</button>
                <button class="tool-btn" data-window="gm-panel-window">Painel do Mestre</button>
            </div>
        </div>
        
        <div id="modal-container"></div>
    `;

    document.addEventListener('map-change-request', (e) => {
        const { newUrl } = e.detail;
        gameBoard.style.backgroundImage = `url('${newUrl}')`;
        addLogEntry(`<strong>Mestre:</strong> O cenário mudou.`);
    });

    // --- Lógica de Gerenciamento de Tokens ---
    const gameBoard = container.querySelector('#game-board');

    const mockTokens = [
        { id: 1, name: "Kael", x: 100, y: 150, color: 'blue' },
        { id: 2, name: "Zumbi", x: 300, y: 200, color: 'red' }
    ];

    function renderTokens() {
        mockTokens.forEach(tokenData => {
            const tokenEl = document.createElement('div');
            tokenEl.className = 'character-token';
            tokenEl.style.position = 'absolute';
            tokenEl.style.left = `${tokenData.x}px`;
            tokenEl.style.top = `${tokenData.y}px`;
            tokenEl.style.backgroundColor = tokenData.color;
            tokenEl.innerHTML = `<span>${tokenData.name}</span>`;

            makeElementDraggable(tokenEl);
            gameBoard.appendChild(tokenEl);
        });
    }

    function makeElementDraggable(el) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        el.onmousedown = dragMouseDown;

        function dragMouseDown(e) {
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }

        function elementDrag(e) {
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            el.style.top = (el.offsetTop - pos2) + "px";
            el.style.left = (el.offsetLeft - pos1) + "px";
        }

        function closeDragElement() {
            document.onmouseup = null;
            document.onmousemove = null;
        }
    }

    const tokenStyle = document.createElement('style');
    tokenStyle.innerHTML = `
        .character-token {
            width: 50px; height: 50px; border: 2px solid white; border-radius: 50%;
            display: flex; justify-content: center; align-items: center;
            cursor: grab; user-select: none; z-index: 8;
        }
        .character-token span {
            color: white; font-size: 0.8rem; text-shadow: 1px 1px 2px black;
        }
    `;
    document.head.appendChild(tokenStyle);

    renderTokens();

    // --- Lógica de Inicialização dos Componentes ---
    const modalContainer = container.querySelector('#modal-container');
    modalContainer.appendChild(createCharacterSheet());
    modalContainer.appendChild(createDiceRoller());
    modalContainer.appendChild(createInventory());
    modalContainer.appendChild(createGmPanel()); // <- Adiciona o painel do mestre

    // --- Lógica das Ferramentas da Toolbar ---
    container.querySelectorAll('.tool-btn').forEach(button => {
        button.addEventListener('click', () => {
            const windowId = button.getAttribute('data-window');
            const windowEl = container.querySelector(`#${windowId}`);
            if (windowEl) {
                windowEl.style.display = 'block';
            }
        });
    });

    // --- Lógica para Janelas Flutuantes (Arrastar e Fechar) ---
    container.querySelectorAll('.floating-window').forEach(el => {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        const header = el.querySelector('.window-header');
        const closeBtn = el.querySelector('.window-close-btn');

        if (header) {
            header.onmousedown = dragMouseDown;
        }
        if (closeBtn) {
            closeBtn.onclick = () => { el.style.display = 'none'; };
        }
        function dragMouseDown(e) {
            e.preventDefault();
            pos3 = e.clientX; pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }
        function elementDrag(e) {
            e.preventDefault();
            pos1 = pos3 - e.clientX; pos2 = pos4 - e.clientY;
            pos3 = e.clientX; pos4 = e.clientY;
            el.style.top = (el.offsetTop - pos2) + "px";
            el.style.left = (el.offsetLeft - pos1) + "px";
        }
        function closeDragElement() {
            document.onmouseup = null; document.onmousemove = null;
        }
    });

    // --- Lógica de Simulação do Log de Sessão ---
    const sessionLog = container.querySelector('#session-log');
    const addLogEntry = (message) => {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.innerHTML = message;
        sessionLog.prepend(entry);
        if (sessionLog.children.length > 10) {
            sessionLog.lastChild.remove();
        }
    };
    addLogEntry('<strong>Mestre:</strong> Bem-vindos à sessão, agentes.');
    setTimeout(() => addLogEntry('<strong>Kael (Jogador):</strong> Olá!'), 2000);
    setTimeout(() => addLogEntry('<em>O Mestre rolou 1d20... Resultado: 15.</em>'), 4000);
}