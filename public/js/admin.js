class AdminManager {
    constructor() {
        this.init();
    }

    async init() {
        console.log('🔄 Инициализация админ-панели...');
        
        // Ждем пока auth инициализируется
        let attempts = 0;
        const maxAttempts = 10;
        
        while (!auth.currentUser && attempts < maxAttempts) {
            console.log(`⏳ Ожидание загрузки пользователя... (${attempts + 1}/${maxAttempts})`);
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        if (!auth.currentUser) {
            console.log('❌ Пользователь не загружен');
            this.showError('Ошибка загрузки пользователя');
            return;
        }

        // Проверяем права администратора
        if (!auth.isAdmin()) {
            console.log('❌ Доступ запрещен: нет прав администратора');
            this.showError('Доступ запрещен. Требуются права администратора.');
            return;
        }

        console.log('✅ Права администратора подтверждены');
        await this.loadUsers();
    }

    async loadUsers() {
        try {
            console.log('📡 Загрузка пользователей...');
            const response = await fetch('/api/admin/users');
            
            if (response.ok) {
                const users = await response.json();
                console.log(`✅ Загружено пользователей: ${users.length}`);
                this.renderUsers(users);
            } else {
                console.log('❌ Ошибка загрузки пользователей');
                this.showError('Ошибка загрузки пользователей');
            }
        } catch (error) {
            console.error('💥 Ошибка соединения:', error);
            this.showError('Ошибка соединения');
        }
    }

    renderUsers(users) {
        const container = document.getElementById('usersTable');
        const loading = document.getElementById('loadingMessage');
        const usersCount = document.getElementById('usersCount');
        
        if (loading) loading.style.display = 'none';
        if (usersCount) usersCount.textContent = `Всего пользователей: ${users.length}`;
        
        if (users.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>Нет зарегистрированных пользователей</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Имя пользователя</th>
                        <th>Email</th>
                        <th>Роль</th>
                        <th>Вопросы</th>
                        <th>Ответы</th>
                        <th>Дата регистрации</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(user => `
                        <tr>
                            <td>${user.id}</td>
                            <td>${this.escapeHtml(user.username)}</td>
                            <td>${this.escapeHtml(user.email)}</td>
                            <td>
                                <span class="role-badge ${user.role}">${user.role}</span>
                            </td>
                            <td>${user.questionCount}</td>
                            <td>${user.answerCount}</td>
                            <td>${new Date(user.createdAt).toLocaleDateString('ru-RU')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        if (errorDiv) {
            errorDiv.innerHTML = `
                <div class="alert alert-error">
                    <strong>Ошибка:</strong> ${message}
                    <br><br>
                    <a href="/login" class="btn btn-primary">Войти</a>
                    <a href="/" class="btn btn-secondary">На главную</a>
                </div>
            `;
            errorDiv.style.display = 'block';
        }
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}

const admin = new AdminManager();
