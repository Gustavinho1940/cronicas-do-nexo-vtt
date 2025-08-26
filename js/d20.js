// js/d20.js
export function createInteractiveD20() {
    const d20Container = document.createElement('div');
    d20Container.id = 'd20-interactive-container';
    const d20Icon = document.createElement('i');
    d20Icon.className = 'fas fa-dice-d20';
    d20Container.appendChild(d20Icon);
    document.body.appendChild(d20Container);

    let pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let vel = { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2 };
    let mousePos = { x: -1000, y: -1000 };
    let animationFrameId;
    let isRolling = false; // Flag de controle

    const MAX_SPEED = 3.0;

    function update() {
        // CORREÇÃO DEFINITIVA: Se estiver rolando, interrompe qualquer cálculo de movimento.
        if (isRolling) {
            return;
        }

        // Lógica de repulsão do mouse
        const dxMouse = pos.x - mousePos.x;
        const dyMouse = pos.y - mousePos.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        if (distMouse < 150) {
            vel.x += dxMouse / distMouse * 0.15;
            vel.y += dyMouse / distMouse * 0.15;
        }

        pos.x += vel.x;
        pos.y += vel.y;
        vel.x *= 0.99;
        vel.y *= 0.99;

        // Colisão com as bordas
        if (pos.x < 5 || pos.x > window.innerWidth - 55) {
            vel.x *= -0.9;
            pos.x = Math.max(5, Math.min(pos.x, window.innerWidth - 55));
        }
        if (pos.y < 5 || pos.y > window.innerHeight - 55) {
            vel.y *= -0.9;
            pos.y = Math.max(5, Math.min(pos.y, window.innerHeight - 55));
        }

        const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
        if (speed > MAX_SPEED) {
            vel.x = (vel.x / speed) * MAX_SPEED;
            vel.y = (vel.y / speed) * MAX_SPEED;
        }

        d20Container.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
        animationFrameId = requestAnimationFrame(update);
    }

    function rollDice() {
        if (isRolling) return;
        
        // CORREÇÃO DEFINITIVA: Ativa a flag para parar o 'update' e cancela o próximo frame agendado.
        isRolling = true;
        cancelAnimationFrame(animationFrameId);
        
        d20Container.classList.add('rolling');

        const rollResult = Math.ceil(Math.random() * 20);
        d20Icon.textContent = rollResult;

        // Efeito de confete
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = `${pos.x + 25}px`;
            confetti.style.top = `${pos.y + 25}px`;
            confetti.style.setProperty('--x-end', `${Math.random() * 200 - 100}px`);
            confetti.style.setProperty('--y-end', `${Math.random() * 200 - 100}px`);
            confetti.style.background = `hsl(${Math.random() * 360}, 100%, 70%)`;
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 1000);
        }

        setTimeout(() => {
            d20Container.style.opacity = '0';
            setTimeout(() => {
                d20Icon.className = 'fas fa-dice-d20';
                d20Icon.textContent = '';
                d20Container.classList.remove('rolling');
                d20Container.style.opacity = '0.5';
                
                // CORREÇÃO DEFINITIVA: Desativa a flag e reinicia o loop de animação.
                isRolling = false;
                animationFrameId = requestAnimationFrame(update);
            }, 600);
        }, 2000);
    }

    const updateMousePos = (e) => {
        mousePos.x = e.clientX;
        mousePos.y = e.clientY;
    };

    d20Container.addEventListener('click', rollDice);
    window.addEventListener('mousemove', updateMousePos);

    update();

    return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('mousemove', updateMousePos);
        if (d20Container.parentNode) {
            d20Container.parentNode.removeChild(d20Container);
        }
    };
}