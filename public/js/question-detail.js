class QuestionDetailManager {
    constructor() {
        this.questionId = this.getQuestionIdFromUrl();
        this.question = null;
        this.init();
    }

    getQuestionIdFromUrl() {
        const path = window.location.pathname;
        const match = path.match(/\/questions\/(\d+)/);
        return match ? parseInt(match[1]) : null;
    }

    async init() {
        if (!this.questionId) {
            this.showError('Неверный ID вопроса');
            return;
        }

        await this.loadQuestion();
        
        const answerForm = document.getElementById('answerForm');
        if (answerForm) {
            answerForm.addEventListener('submit', (e) => this.createAnswer(e));
        }
    }

    async loadQuestion() {
        try {
            const response = await fetch(`/api/questions/${this.questionId}`);
            if (response.ok) {
                this.question = await response.json();
                this.renderQuestion();
                this.renderAnswers();
                this.showAnswerForm();
            } else {
                this.showError('Вопрос не найден');
            }
        } catch (error) {
            this.showError('Ошибка загрузки вопроса');
        }
    }

    renderQuestion() {
        const container = document.getElementById('questionDetail');
        const loading = document.getElementById('loadingMessage');
        
        if (loading) loading.style.display = 'none';

        container.innerHTML = `
            <div class="question-header">
                <h1>${this.escapeHtml(this.question.title)}</h1>
                <div class="question-meta">
                    <span>Автор: <strong>${this.escapeHtml(this.question.User.username)}</strong></span>
                    <span>Задан: ${new Date(this.question.createdAt).toLocaleDateString('ru-RU')}</span>
                    
                    ${this.renderQuestionActions()}
                </div>
            </div>

            <div class="question-body">
                <p>${this.escapeHtml(this.question.body)}</p>
            </div>
        `;
    }

    renderQuestionActions() {
        if (!auth.isAuthenticated()) return '';

        const isOwner = auth.currentUser && auth.currentUser.id === this.question.userId;
        const isAdmin = auth.isAdmin();

        if (isOwner || isAdmin) {
            return `
                <div class="question-actions">
                    <button onclick="questionDetail.editQuestion()" class="btn btn-primary">Редактировать</button>
                    <button onclick="questionDetail.deleteQuestion()" class="btn btn-danger">Удалить</button>
                </div>
            `;
        }

        return '';
    }

    renderAnswers() {
        const container = document.getElementById('answersSection');
        
        if (!this.question.Answers || this.question.Answers.length === 0) {
            container.innerHTML = `
                <h2>Ответы <span class="answers-count">(0)</span></h2>
                <div class="empty-answers">
                    <p>Пока нет ответов. Будьте первым, кто ответит!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <h2>Ответы <span class="answers-count">(${this.question.Answers.length})</span></h2>
            <div class="answers-list">
                ${this.question.Answers.map(answer => this.renderAnswer(answer)).join('')}
            </div>
        `;
    }

    renderAnswer(answer) {
        const isAccepted = answer.is_accepted;
        const isQuestionOwner = auth.currentUser && auth.currentUser.id === this.question.userId;
        const isAnswerOwner = auth.currentUser && auth.currentUser.id === answer.userId;
        const isAdmin = auth.isAdmin();

        return `
            <div class="answer-card ${isAccepted ? 'accepted' : ''}">
                ${isAccepted ? '<div class="answer-status accepted">✓ Принятый ответ</div>' : ''}
                
                <div class="answer-body">
                    <p>${this.escapeHtml(answer.body)}</p>
                </div>
                
                <div class="answer-meta">
                    <span>Автор: <strong>${this.escapeHtml(answer.User.username)}</strong></span>
                    <span>${new Date(answer.createdAt).toLocaleDateString('ru-RU')}</span>
                    
                    ${this.renderAnswerActions(answer, isQuestionOwner, isAnswerOwner, isAdmin)}
                </div>
            </div>
        `;
    }

    renderAnswerActions(answer, isQuestionOwner, isAnswerOwner, isAdmin) {
        if (!auth.isAuthenticated()) return '';

        let actions = '';

        // Кнопка "Принять ответ" (только для автора вопроса)
        if (isQuestionOwner && !answer.is_accepted) {
            actions += `
                <button onclick="questionDetail.acceptAnswer(${answer.id})" class="btn-link btn-success">
                    Принять ответ
                </button>
            `;
        }

        // Кнопка "Удалить ответ" (для автора ответа или админа)
        if (isAnswerOwner || isAdmin) {
            actions += `
                <button onclick="questionDetail.deleteAnswer(${answer.id})" class="btn-link btn-danger">
                    Удалить
                </button>
            `;
        }

        return actions ? `<div class="answer-actions">${actions}</div>` : '';
    }

    showAnswerForm() {
        const formSection = document.getElementById('answerFormSection');
        const questionIdInput = document.getElementById('questionId');

        if (auth.isAuthenticated()) {
            formSection.style.display = 'block';
            questionIdInput.value = this.questionId;
        }
    }

    async createAnswer(e) {
        e.preventDefault();
        
        if (!auth.isAuthenticated()) {
            window.location.href = '/login';
            return;
        }

        const body = document.getElementById('answerBody').value;

        try {
            const response = await fetch('/api/answers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    body, 
                    questionId: this.questionId 
                })
            });

            if (response.ok) {
                this.showMessage('Ответ успешно добавлен', 'success');
                document.getElementById('answerBody').value = '';
                await this.loadQuestion(); // Перезагружаем вопрос с новыми ответами
            } else {
                const data = await response.json();
                this.showMessage(data.error, 'error');
            }
        } catch (error) {
            this.showMessage('Ошибка соединения', 'error');
        }
    }

    async acceptAnswer(answerId) {
        if (!confirm('Вы уверены, что хотите отметить этот ответ как принятый?')) {
            return;
        }

        try {
            const response = await fetch(`/api/answers/${answerId}/accept`, {
                method: 'POST'
            });

            if (response.ok) {
                this.showMessage('Ответ принят', 'success');
                await this.loadQuestion(); // Перезагружаем вопрос
            } else {
                const data = await response.json();
                this.showMessage(data.error, 'error');
            }
        } catch (error) {
            this.showMessage('Ошибка соединения', 'error');
        }
    }

    async deleteAnswer(answerId) {
        if (!confirm('Вы уверены, что хотите удалить этот ответ?')) {
            return;
        }

        try {
            const response = await fetch(`/api/answers/${answerId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showMessage('Ответ удален', 'success');
                await this.loadQuestion(); // Перезагружаем вопрос
            } else {
                const data = await response.json();
                this.showMessage(data.error, 'error');
            }
        } catch (error) {
            this.showMessage('Ошибка соединения', 'error');
        }
    }

    editQuestion() {
        // В будущем можно добавить редактирование
        alert('Редактирование вопроса будет добавлено позже');
    }

    async deleteQuestion() {
        if (!confirm('Вы уверены, что хотите удалить этот вопрос? Все ответы также будут удалены.')) {
            return;
        }

        try {
            const response = await fetch(`/api/questions/${this.questionId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showMessage('Вопрос удален', 'success');
                setTimeout(() => {
                    window.location.href = '/questions';
                }, 1000);
            } else {
                const data = await response.json();
                this.showMessage(data.error, 'error');
            }
        } catch (error) {
            this.showMessage('Ошибка соединения', 'error');
        }
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('message');
        if (messageDiv) {
            messageDiv.textContent = message;
            messageDiv.className = `alert alert-${type}`;
            messageDiv.style.display = 'block';
            
            // Автоскрытие сообщения
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 5000);
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        const loading = document.getElementById('loadingMessage');
        
        if (loading) loading.style.display = 'none';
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

const questionDetail = new QuestionDetailManager();
