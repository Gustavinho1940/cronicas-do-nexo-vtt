export function initRegister(container) {
    console.log("Inicializando a tela de Registro.");
    container.innerHTML = `
        <div class="register-container">
            <form id="register-form">
                <h2>Criar Nova Conta</h2>

                <div class="social-login">
                    <button type="button" class="social-btn"><i class="fab fa-google"></i> Continuar com Google</button>
                </div>

                <div class="divider">OU</div>

                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" required>
                </div>
                <div class="form-group">
                    <label for="password">Senha (mín. 6 caracteres)</label>
                    <input type="password" id="password" name="password" required>
                </div>
                <div class="form-group">
                    <label for="confirm-password">Confirmar Senha</label>
                    <input type="password" id="confirm-password" name="confirm-password" required>
                </div>

                <button type="submit" class="btn" style="width: 100%;">Registrar</button>
                <p id="register-message" class="message error"></p>
                <p style="text-align: center; margin-top: 1rem;">Já tem uma conta? <a href="/login">Faça login</a></p>
            </form>
        </div>
    `;

    const registerForm = container.querySelector('#register-form');
    const messageElement = container.querySelector('#register-message');

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        messageElement.textContent = '';
        const email = registerForm.email.value;
        const password = registerForm.password.value;
        const confirmPassword = container.querySelector('#confirm-password').value;

        // Validação no Frontend: verifica se as senhas coincidem
        if (password !== confirmPassword) {
            messageElement.textContent = 'As senhas não coincidem.';
            return;
        }

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (response.ok) {
                messageElement.textContent = "Registro realizado com sucesso! Redirecionando para o login...";
                messageElement.classList.add('success');
                setTimeout(() => window.location.assign('/login'), 2000);
            } else {
                messageElement.textContent = data.message;
            }
        } catch (error) {
            messageElement.textContent = 'Erro ao conectar com o servidor.';
            console.error('Erro no registro:', error);
        }
    });
}