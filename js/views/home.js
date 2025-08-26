import { createInteractiveD20 } from '../d20.js';

export function initHome(container) {
    container.style.padding = '0';
    container.style.maxWidth = '100vw';

    container.innerHTML = `
        <div class="home-container">
            <section class="hero-section">
                <div class="hero-content">
                    <h1>Sua Aventura Começa Aqui</h1>
                    <p>Uma plataforma completa e imersiva para suas mesas de RPG, potencializada pela criatividade e pela tecnologia.</p>
                    <a href="/register" class="btn">Crie sua Conta Gratuitamente</a>
                </div>
            </section>
            <section class="features-intro">
                <h2 class="animate-on-scroll fade-in-up">Tudo o que você precisa para jogar</h2>
                <p class="animate-on-scroll fade-in-up" style="transition-delay: 0.1s;">Ferramentas poderosas e intuitivas para Mestres e Jogadores.</p>
            </section>
            
            <section class="feature-showcase">
                <div class="feature-image animate-on-scroll fade-in-left">
                    <img src="assets/images/feature-character.jpg" alt="Ficha de Personagem detalhada">
                </div>
                <div class="feature-text animate-on-scroll fade-in-right">
                    <h3 style="color: var(--color-accent-2);"><i class="fas fa-address-card icon"></i>Fichas Vivas</h3>
                    <p>Crie personagens complexos com um sistema de fichas completo. Inspirada em modelos aclamados, nossa ficha é totalmente customizável, com atributos, perícias, inventário e habilidades que se atualizam dinamicamente durante o jogo.</p>
                </div>
            </section>
            <section class="feature-showcase">
                <div class="feature-image animate-on-scroll fade-in-right">
                     <img src="assets/images/feature-gm.jpg" alt="Mestre controlando o mapa da sessão">
                </div>
                <div class="feature-text animate-on-scroll fade-in-left">
                    <h3 style="color: var(--color-accent-1);"><i class="fas fa-map-marked-alt icon"></i>Mundos Sob Controle</h3>
                    <p>Mestres possuem um arsenal de ferramentas para criar imersão. Altere mapas de fundo com um clique, posicione tokens de personagens e inimigos, aplique efeitos de status visuais e gerencie NPCs, tudo em tempo real para todos os jogadores verem.</p>
                </div>
            </section>
             <section class="feature-showcase">
                <div class="feature-image animate-on-scroll fade-in-left">
                     <img src="https://images.pexels.com/photos/373543/pexels-photo-373543.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" alt="Representação de inteligência artificial">
                </div>
                <div class="feature-text animate-on-scroll fade-in-right">
                    <h3 style="color: var(--color-primary);"><i class="fas fa-brain icon"></i>Sussurros do Nexo</h3>
                    <p>Está sem criatividade? Deixe que a consciência ancestral do Nexo lhe dê uma mão. Com um simples comando, gere backstories complexas para seus personagens, crie NPCs com personalidades únicas e obtenha ganchos de aventura para sua campanha.</p>
                </div>
            </section>
        </div>
    `;

    // Lógica de Animação
    const animatedElements = container.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('is-visible'); });
    }, { threshold: 0.15 });
    animatedElements.forEach(el => observer.observe(el));

    // Inicializa o D20 e guarda sua função de limpeza
    const cleanupD20 = createInteractiveD20();

    return () => {
        cleanupD20(); // Chama a limpeza do D20 ao sair da página
        container.style.padding = '2rem';
        container.style.maxWidth = '1400px';
    };
}