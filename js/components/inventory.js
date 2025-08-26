export function createInventory() {
    console.log("Criando componente detalhado de Inventário.");

    const inventoryElement = document.createElement('div');
    inventoryElement.id = 'inventory-window';
    inventoryElement.classList.add('floating-window');
    // Posicionamento inicial da janela
    inventoryElement.style.top = '150px';
    inventoryElement.style.left = '850px';
    inventoryElement.style.width = '550px';

    // Dados fictícios de itens
    const mockItems = [
        { id: 1, name: "Capacete de Couro", type: "armor", slot: "head", icon: "fa-hard-hat", desc: "Um capacete simples que oferece proteção básica." },
        { id: 2, name: "Peitoral de Aço", type: "armor", slot: "chest", icon: "fa-tshirt", desc: "Proteção robusta para o torso." },
        { id: 3, name: "Espada Curta", type: "weapon", slot: "main-hand", icon: "fa-gavel", desc: "Uma lâmina confiável para combate próximo." },
        { id: 4, name: "Poção de Cura", type: "consumable", slot: "backpack", icon: "fa-flask", desc: "Restaura uma pequena quantidade de vida." },
        { id: 5, name: "Adaga", type: "weapon", slot: "off-hand", icon: "fa-gavel", desc: "Pequena e rápida, ideal para a mão inábil." }
    ];

    inventoryElement.innerHTML = `
        <style>
            #inventory-window .window-content { display: grid; grid-template-columns: 200px 1fr; gap: 15px; }
            .equipment-slots { 
                position: relative; 
                height: 400px; 
                background-color: #222; 
                border-radius: 5px; 
                display: flex;
                justify-content: center;
                align-items: center;
            }
            .character-silhouette { font-size: 150px; color: #444; }
            .equip-slot {
                position: absolute;
                width: 50px; height: 50px;
                background-color: rgba(0,0,0,0.5);
                border: 2px dashed #555;
                border-radius: 5px;
                display: flex; justify-content: center; align-items: center;
                transition: border-color 0.2s, background-color 0.2s;
            }
            .equip-slot.drag-over { border-color: var(--color-primary); background-color: rgba(123, 44, 191, 0.3); }
            /* Posicionamento dos slots */
            .slot-head { top: 10px; left: 50%; transform: translateX(-50%); }
            .slot-chest { top: 90px; left: 50%; transform: translateX(-50%); }
            .slot-main-hand { top: 150px; left: 10px; }
            .slot-off-hand { top: 150px; right: 10px; }

            .inventory-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(50px, 1fr)); gap: 10px; background-color: #222; padding: 10px; border-radius: 5px; align-content: start; height: 250px; overflow-y: auto; }
            .item-card {
                width: 50px; height: 50px; background-color: #333;
                border: 1px solid #555; border-radius: 5px; cursor: grab;
                display: flex; justify-content: center; align-items: center;
                font-size: 1.5rem;
            }
            .item-details { background-color: #222; padding: 10px; border-radius: 5px; min-height: 140px; }
            .item-details h4 { color: var(--color-primary); }
        </style>

        <div class="window-header">
            <span>Inventário</span>
            <button class="window-close-btn">&times;</button>
        </div>
        <div class="window-content">
            <div class="equipment-slots">
                <i class="fas fa-user character-silhouette"></i>
                <div class="equip-slot slot-head" data-slot-type="head"></div>
                <div class="equip-slot slot-chest" data-slot-type="chest"></div>
                <div class="equip-slot slot-main-hand" data-slot-type="main-hand"></div>
                <div class="equip-slot slot-off-hand" data-slot-type="off-hand"></div>
            </div>
            <div>
                <label>Mochila</label>
                <div class="inventory-grid"></div>
                <label style="margin-top: 10px; display: block;">Detalhes do Item</label>
                <div class="item-details">
                    <p>Passe o mouse sobre um item.</p>
                </div>
            </div>
        </div>
    `;

    // --- Lógica de Funcionalidade do Inventário ---
    const backpackGrid = inventoryElement.querySelector('.inventory-grid');
    const detailsPanel = inventoryElement.querySelector('.item-details');
    const equipSlots = inventoryElement.querySelectorAll('.equip-slot');

    const renderItems = () => {
        backpackGrid.innerHTML = '';
        mockItems.forEach(item => {
            if (item.slot === 'backpack') {
                const itemEl = document.createElement('div');
                itemEl.className = 'item-card';
                itemEl.draggable = true;
                itemEl.dataset.itemId = item.id;
                itemEl.innerHTML = `<i class="fas ${item.icon}"></i>`;
                backpackGrid.appendChild(itemEl);
            }
        });
        addEventListenersToItems();
    };

    const updateDetails = (item) => {
        if (!item) {
            detailsPanel.innerHTML = '<p>Passe o mouse sobre um item.</p>';
            return;
        }
        detailsPanel.innerHTML = `<h4>${item.name}</h4><p>${item.desc}</p>`;
    };
    
    function addEventListenersToItems() {
        inventoryElement.querySelectorAll('.item-card').forEach(itemEl => {
            const item = mockItems.find(i => i.id == itemEl.dataset.itemId);
            
            itemEl.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', item.id);
                setTimeout(() => itemEl.style.display = 'none', 0);
            });
            itemEl.addEventListener('dragend', () => itemEl.style.display = 'flex');

            itemEl.addEventListener('mouseover', () => updateDetails(item));
            itemEl.addEventListener('mouseout', () => updateDetails(null));
        });
    }
    
    equipSlots.forEach(slot => {
        slot.addEventListener('dragover', (e) => {
            e.preventDefault();
            slot.classList.add('drag-over');
        });
        slot.addEventListener('dragleave', () => slot.classList.remove('drag-over'));
        slot.addEventListener('drop', (e) => {
            e.preventDefault();
            slot.classList.remove('drag-over');

            const itemId = e.dataTransfer.getData('text/plain');
            const draggedItem = mockItems.find(i => i.id == itemId);

            if (draggedItem.slot === slot.dataset.slotType) {
                const existingItemEl = slot.querySelector('.item-card');
                
                // Se já tem um item no slot, troca ele de volta pra mochila
                if (existingItemEl) {
                    const existingItemId = existingItemEl.dataset.itemId;
                    mockItems.find(i => i.id == existingItemId).slot = 'backpack';
                }
                
                // Coloca o novo item
                slot.innerHTML = '';
                const itemEl = document.createElement('div');
                itemEl.className = 'item-card';
                itemEl.draggable = true;
                itemEl.dataset.itemId = draggedItem.id;
                itemEl.innerHTML = `<i class="fas ${draggedItem.icon}"></i>`;
                slot.appendChild(itemEl);
                
                draggedItem.slot = 'equipped'; // Marca como equipado (simplificado)
                renderItems(); // Re-renderiza a mochila
            }
        });
    });

    renderItems();
    return inventoryElement;
}