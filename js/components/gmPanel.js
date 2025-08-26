export function createGmPanel() {
    console.log("Criando componente do Painel do Mestre.");

    const gmPanelElement = document.createElement('div');
    gmPanelElement.id = 'gm-panel-window';
    gmPanelElement.classList.add('floating-window');
    gmPanelElement.style.top = '200px';
    gmPanelElement.style.left = '50px';
    gmPanelElement.style.width = '350px';

    const mockNPCs = [
        { name: "Zumbi de Sangue", hp: 25 },
        { name: "Cultista Arrependido", hp: 15 }
    ];

    gmPanelElement.innerHTML = `
        <style>
            /* ... (estilos anteriores) ... */
            #gm-panel-window .scene-control { margin-top: 15px; border-top: 1px solid #444; padding-top: 10px; }
            #gm-panel-window .scene-control input { width: 100%; margin-bottom: 5px; }
            #gm-panel-window .status-effects { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
            #gm-panel-window .status-btn { cursor: pointer; border: 1px solid #666; background: #333; color: white; padding: 5px; border-radius: 3px; }
        </style>

        <div class="window-header">
            <span>Painel do Mestre</span>
            <button class="window-close-btn">&times;</button>
        </div>
        <div class="window-content">
            <h4>NPCs na Cena</h4>
            <div id="npc-list">
                ${mockNPCs.map(npc => `<div class="npc-list-item"><span>${npc.name} (HP: ${npc.hp})</span><button>Ver Ficha</button></div>`).join('')}
            </div>
            
            <div class="ai-generator">
                </div>

            <div class="scene-control">
                <h4>Controle de Cena</h4>
                <label>URL do Mapa:</label>
                <input type="text" id="map-url-input" placeholder="Cole a URL de uma imagem aqui">
                <button id="change-map-btn" style="width: 100%;">Alterar Mapa</button>
                
                <label style="margin-top: 10px; display: block;">Aplicar Efeito:</label>
                <div class="status-effects">
                    <button class="status-btn" data-effect="stunned">Atordoado</button>
                    <button class="status-btn" data-effect="burning">Em Chamas</button>
                    <button class="status-btn" data-effect="poisoned">Envenenado</button>
                </div>
            </div>
        </div>
    `;

    // Lógica para o botão de geração de IA
    const generateBtn = gmPanelElement.querySelector('#generate-npc-btn');
    generateBtn.addEventListener('click', () => {
        const prompt = gmPanelElement.querySelector('#npc-prompt').value;
        if (!prompt) {
            alert("Por favor, insira uma descrição para a criatura.");
            return;
        }
        
        // --- CHAMADA SIMULADA PARA A API GEMINI ---
        console.log(`Enviando prompt para a API Gemini: "${prompt}"`);
        alert("Gerando criatura... (Em uma implementação real, a API Gemini seria chamada aqui para criar a ficha completa da criatura, baseada no modelo do PDF.)");
        // O resultado da API seria usado para adicionar um novo NPC à lista.
    });

    const changeMapBtn = gmPanelElement.querySelector('#change-map-btn');
    changeMapBtn.addEventListener('click', () => {
        const url = gmPanelElement.querySelector('#map-url-input').value;
        if (url) {
            const mapEvent = new CustomEvent('map-change-request', { detail: { newUrl: url } });
            document.dispatchEvent(mapEvent);
        }
    });

    return gmPanelElement;
}