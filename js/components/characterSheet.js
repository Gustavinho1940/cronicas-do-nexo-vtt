export function createCharacterSheet() {
    console.log("Criando componente detalhado da Ficha de Personagem.");

    const sheetElement = document.createElement('div');
    sheetElement.id = 'character-sheet-window';
    sheetElement.classList.add('floating-window');
    sheetElement.style.top = '100px';
    sheetElement.style.left = '150px';

    const characterData = {
        name: "Arthur Cervero",
        player: "Jogador 1",
        nex: "5%",
        class: "Combatente",
        origin: "Acadêmico",
        attributes: { AGI: 2, FOR: 3, INT: 1, PRE: 1, VIG: 2 },
        skills: [
            { name: "Acrobacia", attr: "AGI" }, { name: "Adestramento", attr: "PRE" },
            { name: "Artes*", attr: "PRE" }, { name: "Atletismo", attr: "FOR" },
            { name: "Atualidades", attr: "INT" }, { name: "Ciências*", attr: "INT" },
            { name: "Crime*", attr: "AGI" }, { name: "Diplomacia", attr: "PRE" },
            { name: "Enganação", attr: "PRE" }, { name: "Fortitude", attr: "VIG" },
            { name: "Furtividade", attr: "AGI" }, { name: "Iniciativa", attr: "AGI" },
            { name: "Intimidação", attr: "PRE" }, { name: "Intuição", attr: "PRE" },
            { name: "Investigação", attr: "INT" }, { name: "Luta", attr: "FOR" },
            { name: "Medicina", attr: "INT" }, { name: "Ocultismo*", attr: "INT" },
            { name: "Percepção", attr: "PRE" }, { name: "Pilotagem*", attr: "AGI" },
            { name: "Pontaria", attr: "AGI" }, { name: "Profissão*", attr: "INT" },
            { name: "Reflexos", attr: "AGI" }, { name: "Religião*", attr: "PRE" },
            { name: "Sobrevivência", attr: "INT" }, { name: "Tática*", attr: "INT" },
            { name: "Tecnologia*", attr: "INT" }, { name: "Vontade", attr: "PRE" }
        ]
    };

    sheetElement.innerHTML = `
        <style>
            #character-sheet-window .window-content { padding: 0; max-height: 600px; overflow-y: auto; }
            #character-sheet-window .sheet-header { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 10px; background-color: #333; }
            #character-sheet-window .sheet-header input { width: 100%; background: #444; border: 1px solid #555; color: white; padding: 5px; border-radius: 3px; }
            
            #character-sheet-window .sheet-main-stats { display: flex; justify-content: space-around; padding: 15px; background: #222; text-align: center; }
            #character-sheet-window .stat-circle { width: 80px; height: 80px; border: 2px solid var(--color-primary); border-radius: 50%; display: flex; flex-direction: column; justify-content: center; align-items: center; }
            #character-sheet-window .stat-circle label { font-size: 0.8rem; opacity: 0.8; }
            #character-sheet-window .stat-circle input { width: 40px; background: none; border: none; color: white; text-align: center; font-size: 1.5rem; }
            
            #character-sheet-window .sheet-tabs { display: flex; background-color: #333; border-bottom: 1px solid var(--color-primary); }
            #character-sheet-window .tab-btn { padding: 10px 15px; cursor: pointer; background: none; border: none; color: #ccc; font-size: 1rem; }
            #character-sheet-window .tab-btn.active { background-color: var(--color-primary); color: white; }
            
            #character-sheet-window .tab-content { padding: 15px; display: none; }
            #character-sheet-window .tab-content.active { display: block; }
            
            #character-sheet-window .attributes-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; justify-items: center; text-align: center; margin-bottom: 20px; }
            #character-sheet-window .attr-box { background: #333; padding: 10px; border-radius: 5px; width: 100%; }
            #character-sheet-window .attr-box input { width: 50px; font-size: 1.2rem; }
            #character-sheet-window .attr-agi { grid-column: 2; }
            #character-sheet-window .attr-for { grid-column: 1; grid-row: 2; }
            #character-sheet-window .attr-int { grid-column: 3; grid-row: 2; }
            #character-sheet-window .attr-pre { grid-column: 1; grid-row: 3; }
            #character-sheet-window .attr-vig { grid-column: 3; grid-row: 3; }
            #character-sheet-window .attr-placeholder { grid-column: 2; grid-row: 2; }
            
            #character-sheet-window .skills-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px 15px; }
            #character-sheet-window .skill-item { display: grid; grid-template-columns: 1fr 30px 30px 40px; align-items: center; gap: 5px; }
            #character-sheet-window .skill-item label { font-size: 0.9rem; }
            #character-sheet-window .skill-item input { width: 100%; text-align: center; }
            #character-sheet-window .skill-total { font-weight: bold; color: var(--color-primary); text-align: center; }
        </style>

        <div class="window-header">
            <span>Ficha de Personagem</span>
            <button class="window-close-btn">&times;</button>
        </div>
        <div class="window-content">
            <div class="sheet-header">
                <input type="text" placeholder="Personagem" value="${characterData.name}">
                <input type="text" placeholder="Jogador" value="${characterData.player}">
                <input type="text" placeholder="NEX" value="${characterData.nex}">
                <input type="text" placeholder="Classe" value="${characterData.class}">
                <input type="text" placeholder="Origem" value="${characterData.origin}">
                <button id="ai-story-generator" style="grid-column: 3;">Gerar Background com IA</button>
            </div>

            <div class="sheet-main-stats">
                <div class="stat-circle">
                    <label>PV</label>
                    <input type="number" value="20">
                </div>
                <div class="stat-circle">
                    <label>Sanidade</label>
                    <input type="number" value="12">
                </div>
                <div class="stat-circle">
                    <label>PE</label>
                    <input type="number" value="8">
                </div>
            </div>

            <nav class="sheet-tabs">
                <button class="tab-btn active" data-tab="main">Atributos & Perícias</button>
                <button class="tab-btn" data-tab="abilities">Habilidades</button>
                <button class="tab-btn" data-tab="inventory">Inventário</button>
            </nav>

            <div id="tab-main" class="tab-content active">
                <div class="attributes-grid">
                    ${Object.keys(characterData.attributes).map(attr => `
                        <div class="attr-box attr-${attr.toLowerCase()}">
                            <label>${attr}</label>
                            <input type="number" value="${characterData.attributes[attr]}">
                        </div>
                    `).join('')}
                    <div class="attr-placeholder"></div>
                </div>
                <hr style="margin: 20px 0; border-color: #444;">
                <h4>PERÍCIAS</h4>
                <div class="skills-list">
                    ${characterData.skills.map(skill => `
                        <div class="skill-item">
                            <label>${skill.name} (${skill.attr})</label>
                            <input type="number" title="Treino" placeholder="T" value="0">
                            <input type="number" title="Outros" placeholder="O" value="0">
                        </div>
                    `).join('')}
                </div>
            </div>

            <div id="tab-abilities" class="tab-content">
                <h4>HABILIDADES & RITUAIS</h4>
                </div>
            <div id="tab-inventory" class="tab-content">
                <h4>INVENTÁRIO</h4>
                </div>
        </div>
    `;

    // --- Lógica de Funcionalidade da Ficha (Abas) ---
    const tabs = sheetElement.querySelectorAll('.tab-btn');
    const contents = sheetElement.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(item => item.classList.remove('active'));
            contents.forEach(item => item.classList.remove('active'));
            tab.classList.add('active');
            sheetElement.querySelector(`#tab-${tab.dataset.tab}`).classList.add('active');
        });
    });

    // --- Lógica para o Gerador de Background com IA ---
    const aiStoryBtn = sheetElement.querySelector('#ai-story-generator');
    aiStoryBtn.addEventListener('click', () => {
        const keywords = prompt("Digite algumas palavras-chave para sua história (ex: 'órfão, treinado nas ruas, busca por vingança'):");
        if (!keywords) return;

        alert("Gerando história... (Em uma implementação real, a API Gemini seria chamada com as palavras-chave para criar uma história detalhada.)");

        // --- RESPOSTA SIMULADA DA API GEMINI ---
        const simulatedStory = `
            **Origem Sugerida:** Cria das Ruas
            **História:** Você nunca conheceu seus pais. Criado nas vielas impiedosas da metrópole, você aprendeu a sobreviver com agilidade e astúcia. Um evento traumático marcou sua infância, deixando uma sede de vingança contra uma figura sombria que assombra suas memórias. Essa busca o levou a aprimorar suas habilidades, transformando-o em um combatente formidável, sempre olhando por cima do ombro.
        `;

        // Adiciona a história a uma nova área na ficha
        let storyArea = sheetElement.querySelector('.story-area');
        if (!storyArea) {
            storyArea = document.createElement('div');
            storyArea.className = 'story-area';
            storyArea.style.padding = '15px';
            storyArea.style.whiteSpace = 'pre-wrap'; // Mantém a formatação do texto
            const abilitiesTab = sheetElement.querySelector('#tab-abilities');
            abilitiesTab.prepend(storyArea);
        }
        storyArea.innerHTML = `<h4>Background Gerado por IA</h4><p>${simulatedStory}</p>`;
        
        // Abre a aba de Habilidades para mostrar o resultado
        sheetElement.querySelector('.tab-btn[data-tab="abilities"]').click();
    });

    // --- Lógica de Cálculo de Perícias ---
    const attributesInputs = sheetElement.querySelectorAll('.attr-box input');
    const skillsList = sheetElement.querySelector('.skills-list');

    function updateAllSkillTotals() {
        const attrs = {};
        attributesInputs.forEach(input => {
            const attrName = input.previousElementSibling.textContent;
            attrs[attrName] = parseInt(input.value) || 0;
        });

        skillsList.querySelectorAll('.skill-item').forEach(skillItem => {
            const skillName = skillItem.querySelector('label').textContent;
            const attrName = skillName.match(/\(([^)]+)\)/)[1]; // Extrai 'AGI' de 'Acrobacia (AGI)'
            const trainingInput = skillItem.querySelectorAll('input')[0];
            const othersInput = skillItem.querySelectorAll('input')[1];

            const total = Math.floor(attrs[attrName] / 2) + (parseInt(trainingInput.value) || 0) + (parseInt(othersInput.value) || 0);
            
            let totalEl = skillItem.querySelector('.skill-total');
            if (!totalEl) {
                totalEl = document.createElement('div');
                totalEl.className = 'skill-total';
                skillItem.appendChild(totalEl);
            }
            totalEl.textContent = total >= 0 ? `+${total}` : total;
        });
    }

    sheetElement.addEventListener('input', updateAllSkillTotals);
    updateAllSkillTotals(); // Cálculo inicial

    // --- Lógica para Rolar Perícias Clicando no Nome ---
    skillsList.querySelectorAll('.skill-item label').forEach(label => {
        label.style.cursor = 'pointer';
        label.title = 'Clique para rolar esta perícia';
        label.addEventListener('click', () => {
            const total = label.parentElement.querySelector('.skill-total').textContent;
            const diceString = `1d20${total}`;

            const rollEvent = new CustomEvent('roll-request', {
                detail: { diceString: diceString, reason: `Teste de ${label.textContent}` }
            });
            document.dispatchEvent(rollEvent);
            
            console.log(`Solicitação de rolagem: ${diceString} para ${label.textContent}`);
        });
    });
    
    return sheetElement;
}