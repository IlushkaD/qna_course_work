class QuestionsManager {
    constructor() {
        this.init();
    }

    async init() {
        await this.loadQuestions();
        
        const createForm = document.getElementById('createQuestionForm');
        if (createForm) {
            createForm.addEventListener('submit', (e) => this.createQuestion(e));
        }
    }

    async loadQuestions() {
        try {
            const response = await fetch('/api/questions');
            if (response.ok) {
                const questions = await response.json();
                this.renderQuestions(questions);
            } else {
                this.showError('Ошибка загрузки вопросов');
            }
        } catch (error) {
            this.showError('Ошибка соединения');
        }
    }

    renderQuestions(questions) {
        const container = document.getElementById('questionsList');
        const loading = document.getElementById('loadingMessage');
        
        if (loading) loading.style.display = 'none';
        
        if (questions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h2>Пока нет вопросов</h2>
                    <p>Будьте первым, кто задаст вопрос!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = questions.map(question => `
            <div class="question-card">
                <div class="question-stats">
                    <div class="stat">
                        <div class="stat-number">${question.answerCount || 0}</div>
                        <div class="stat-label">ответов</div>
                    </div>
                </div>
                
                <div class="question-content">
                    <h3>
                        <a href="#" class="question-title" onclick="questions.showQuestion(${question.id})">
                            ${this.escapeHtml(question.title)}
                        </a>
                    </h3>
                    <p class="question-body-preview">
                        ${this.escapeHtml(question.body.substring(0, 200))}
                        ${question.body.length > 200 ? '...' : ''}
                    </p>
                    
                    <div class="question-meta">
                        <span class="author">Автор: <strong>${this.escapeHtml(question.User.username)}</strong></span>
                        <span class="date">${new Date(question.createdAt).toLocaleDateString('ru-RU')}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    async createQuestion(e) {
        e.preventDefault();
        
        if (!auth.isAuthenticated()) {
            window.location.href = '/login';
            return;
        }

        const title = document.getElementById('title').value;
        const body = document.getElementById('body').value;

        try {
            const response = await fetch('/api/questions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ title, body })
            });

            if (response.ok) {
                window.location.href = '/questions';
            } else {
                const data = await response.json();
                this.showMessage(data.error, 'error');
            }
        } catch (error) {
            this.showMessage('Ошибка соединения', 'error');
        }
    }

    showQuestion(questionId) {
        window.location.href = `/questions/${questionId}`;
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('message');
        if (messageDiv) {
            messageDiv.textContent = message;
            messageDiv.className = `alert alert-${type}`;
            messageDiv.style.display = 'block';
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        if (errorDiv) {
            errorDiv.textContent = message;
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

const questions = new QuestionsManager();
