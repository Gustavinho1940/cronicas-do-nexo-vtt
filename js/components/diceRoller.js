export function createDiceRoller() {
    console.log("Criando componente detalhado de Rolagem de Dados.");

    const rollerElement = document.createElement('div');
    rollerElement.id = 'dice-roller-window';
    rollerElement.classList.add('floating-window');
    // Posicionamento inicial da janela
    rollerElement.style.top = '120px';
    rollerElement.style.left = '500px';

    rollerElement.innerHTML = `
        <style>
            #dice-roller-window .window-content { 
                padding: 10px;
                display: flex; 
                flex-direction: column;
                gap: 15px;
            }
            .dice-selector {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 5px;
            }
            .die-btn {
                background-color: #444;
                border: 1px solid #555;
                color: white;
                padding: 10px 0;
                cursor: pointer;
                border-radius: 3px;
                font-size: 1rem;
                transition: background-color 0.2s;
            }
            .die-btn:hover { background-color: #555; }

            .roll-queue {
                background-color: #222;
                min-height: 40px;
                padding: 8px;
                border-radius: 3px;
                border: 1px solid #111;
                word-wrap: break-word;
            }
            
            .roll-actions {
                display: grid;
                grid-template-columns: 2fr 1fr;
                gap: 5px;
            }
            .roll-btn, .clear-btn {
                padding: 10px 0;
                font-size: 1rem;
                font-weight: bold;
                border: none;
                border-radius: 3px;
                cursor: pointer;
            }
            .roll-btn { background-color: var(--color-primary); color: white; }
            .clear-btn { background-color: #666; color: white; }

            .result-area { text-align: center; }
            .result-animation {
                font-size: 2.5rem;
                font-weight: bold;
                color: var(--color-primary);
                min-height: 45px;
            }
            .result-details { font-size: 0.9rem; opacity: 0.8; }
            
            .roll-history {
                background-color: #222;
                height: 100px;
                overflow-y: auto;
                padding: 5px;
                font-size: 0.9rem;
            }
        </style>

        <div class="window-header">
            <span>Rolagem de Dados</span>
            <button class="window-close-btn">&times;</button>
        </div>
        <div class="window-content">
            <div class="dice-selector">
                <button class="die-btn" data-die="4">d4</button>
                <button class="die-btn" data-die="6">d6</button>
                <button class="die-btn" data-die="8">d8</button>
                <button class="die-btn" data-die="10">d10</button>
                <button class="die-btn" data-die="12">d12</button>
                <button class="die-btn" data-die="20">d20</button>
                <button class="die-btn" data-die="100">d100</button>
            </div>

            <div>
                <label>Fila de Rolagem:</label>
                <div class="roll-queue"></div>
            </div>

            <div class="roll-actions">
                <button class="roll-btn">Rolar</button>
                <button class="clear-btn">Limpar</button>
            </div>

            <div class="result-area">
                <div class="result-animation">--</div>
                <div class="result-details"></div>
            </div>

            <div>
                <label>Histórico:</label>
                <div class="roll-history"></div>
            </div>
        </div>
    `;

    // --- Lógica de Funcionalidade do Rolador ---
    const rollQueueDisplay = rollerElement.querySelector('.roll-queue');
    const resultAnimationDisplay = rollerElement.querySelector('.result-animation');
    const resultDetailsDisplay = rollerElement.querySelector('.result-details');
    const rollHistoryDisplay = rollerElement.querySelector('.roll-history');
    
    let rollQueue = [];

    const updateQueueDisplay = () => {
        rollQueueDisplay.textContent = rollQueue.map(d => `d${d}`).join(' + ');
    };

    rollerElement.querySelectorAll('.die-btn').forEach(button => {
        button.addEventListener('click', () => {
            rollQueue.push(parseInt(button.dataset.die));
            updateQueueDisplay();
        });
    });

    rollerElement.querySelector('.clear-btn').addEventListener('click', () => {
        rollQueue = [];
        updateQueueDisplay();
    });

    rollerElement.querySelector('.roll-btn').addEventListener('click', () => {
        if (rollQueue.length === 0) return;

        let total = 0;
        let individualRolls = [];

        // Animação simples
        let animationInterval = setInterval(() => {
            resultAnimationDisplay.textContent = Math.ceil(Math.random() * 100);
        }, 50);

        setTimeout(() => {
            clearInterval(animationInterval);

            rollQueue.forEach(sides => {
                const roll = Math.ceil(Math.random() * sides);
                total += roll;
                individualRolls.push(roll);
            });

            const details = `(${rollQueue.map(d => `d${d}`).join(' + ')}): [${individualRolls.join(', ')}]`;
            resultAnimationDisplay.textContent = total;
            resultDetailsDisplay.textContent = details;
            
            // Adiciona ao histórico
            const historyEntry = document.createElement('p');
            historyEntry.innerHTML = `<strong>${total}</strong> <span style="opacity: 0.7">${details}</span>`;
            rollHistoryDisplay.prepend(historyEntry);

            rollQueue = [];
            updateQueueDisplay();

        }, 500); // Duração da animação
    });

    // --- Lógica para Ouvir Eventos de Rolagem Externos ---
    document.addEventListener('roll-request', (e) => {
        const { diceString, reason } = e.detail;
        console.log(`Rolador de dados recebeu um pedido: ${diceString} para "${reason}"`);

        // Extrai os dados da string (ex: "1d20+5")
        const parts = diceString.match(/(\d+)d(\d+)([+-]\d+)?/);
        if (!parts) return;

        const numDice = parseInt(parts[1]);
        const sides = parseInt(parts[2]);
        const modifier = parseInt(parts[3] || '0');

        // Limpa a fila atual e adiciona os novos dados
        rollQueue = [];
        for (let i = 0; i < numDice; i++) {
            rollQueue.push(sides);
        }
        updateQueueDisplay();

        // Mostra a janela do rolador e executa a rolagem
        rollerElement.style.display = 'block';
        
        // Simula o clique no botão de rolar, mas com o modificador
        // A lógica de rolagem precisa ser um pouco ajustada para aceitar modificadores
        // (Vamos simplificar aqui e apenas rolar o dado, o modificador seria somado)
        rollerElement.querySelector('.roll-btn').click();

        // Idealmente, a lógica de rolagem seria refatorada para aceitar
        // um modificador diretamente. Por agora, o log mostrará a razão.
        setTimeout(() => {
            const historyEntry = document.createElement('p');
            historyEntry.innerHTML = `<em>↳ Motivo: ${reason}</em>`;
            rollHistoryDisplay.prepend(historyEntry);
        }, 600);
    });

    return rollerElement;
}