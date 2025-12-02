class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.checkAuth();
        this.updateNavigation();
    }

    async checkAuth() {
        try {
            const response = await fetch('/api/auth/check');
            if (response.ok) {
                this.currentUser = await response.json();
                console.log('✅ Проверка авторизации: пользователь авторизован', this.currentUser);
            } else {
                console.log('❌ Проверка авторизации: пользователь не авторизован');
            }
        } catch (error) {
            console.error('Auth check failed:', error);
        }
    }

    updateNavigation() {
        const navLinks = document.getElementById('navLinks');
        if (!navLinks) return;

        if (this.currentUser) {
            let adminLink = '';
            if (this.isAdmin()) {
                adminLink = '<a href="/admin/users">Админ-панель</a>';
            }

            navLinks.innerHTML = `
                <a href="/questions">Вопросы</a>
                <a href="/questions/create">Задать вопрос</a>
                ${adminLink}
                <span style="color: #ecf0f1;">${this.currentUser.username}</span>
                <button onclick="auth.logout()" class="btn btn-danger" style="padding: 0.25rem 0.5rem; font-size: 0.9rem;">Выйти</button>
            `;
            
            // Показываем кнопки для авторизованных пользователей
            const askQuestionBtn = document.getElementById('askQuestionBtn');
            const createQuestionBtn = document.getElementById('createQuestionBtn');
            if (askQuestionBtn) askQuestionBtn.style.display = 'inline-block';
            if (createQuestionBtn) createQuestionBtn.style.display = 'inline-block';
        } else {
            navLinks.innerHTML = `
                <a href="/questions">Вопросы</a>
                <a href="/login">Вход</a>
                <a href="/register">Регистрация</a>
            `;
        }
    }

    async login(email, password) {
        try {
            console.log('🖥️ Frontend: попытка входа', email);
            
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            console.log('📡 Ответ сервера:', response.status);
            const data = await response.json();
            console.log('📨 Данные ответа:', data);

            if (response.ok) {
                this.currentUser = data.user;
                this.updateNavigation();
                window.location.href = '/questions';
            } else {
                this.showMessage(data.error, 'error');
            }
        } catch (error) {
            console.error('💥 Frontend ошибка:', error);
            this.showMessage('Ошибка соединения', 'error');
        }
    }

    async register(username, email, password) {
        try {
            console.log('🖥️ Frontend: попытка регистрации', email);
            
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, email, password })
            });

            console.log('📡 Ответ сервера:', response.status);
            const data = await response.json();
            console.log('📨 Данные ответа:', data);

            if (response.ok) {
                this.currentUser = data.user;
                this.updateNavigation();
                window.location.href = '/questions';
            } else {
                this.showMessage(data.error, 'error');
            }
        } catch (error) {
            console.error('💥 Frontend ошибка:', error);
            this.showMessage('Ошибка соединения', 'error');
        }
    }

    async logout() {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            this.currentUser = null;
            this.updateNavigation();
            window.location.href = '/';
        } catch (error) {
            console.error('Logout failed:', error);
        }
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('message');
        if (messageDiv) {
            messageDiv.textContent = message;
            messageDiv.className = `alert alert-${type}`;
            messageDiv.style.display = 'block';
        } else {
            alert(message);
        }
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }
}

// Инициализация глобального объекта аутентификации
const auth = new AuthManager();

// Обработчики форм
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            await auth.login(email, password);
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            await auth.register(username, email, password);
        });
    }

    const createQuestionBtn = document.getElementById('createQuestionBtn');
    if (createQuestionBtn) {
        createQuestionBtn.addEventListener('click', function() {
            if (auth.isAuthenticated()) {
                window.location.href = '/questions/create';
            } else {
                window.location.href = '/login';
            }
        });
    }
});
