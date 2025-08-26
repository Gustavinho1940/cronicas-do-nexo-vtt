import auth from '../auth.js';

export function initLogin(container) {
    console.log("Inicializando a tela de Login.");
    container.innerHTML = `
        <div class="login-container">
            <form id="login-form">
                <h2>Acessar Plataforma</h2>
                
                <div class="social-login">
                    <button type="button" class="social-btn"><i class="fab fa-google"></i> Continuar com Google</button>
                </div>

                <div class="divider">OU</div>

                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" required>
                </div>
                <div class="form-group">
                    <label for="password">Senha</label>
                    <input type="password" id="password" name="password" required>
                </div>

                <button type="submit" class="btn" style="width: 100%;">Entrar com Email</button>
                <p id="login-message" class="message error"></p>
                <p style="text-align: center; margin-top: 1rem;">Não tem uma conta? <a href="/register">Registre-se</a></p>
            </form>
        </div>
    `;
    
    const loginForm = container.querySelector('#login-form');
    const messageElement = container.querySelector('#login-message');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        messageElement.textContent = '';
        const email = loginForm.email.value;
        const password = loginForm.password.value;

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Usa nosso módulo para salvar o token e redirecionar
                auth.saveToken(data.token);
                window.location.assign('/dashboard');
            } else {
                messageElement.textContent = data.message;
            }
        } catch (error) {
            messageElement.textContent = 'Erro ao conectar com o servidor.';
            console.error('Erro no login:', error);
        }
    });
}