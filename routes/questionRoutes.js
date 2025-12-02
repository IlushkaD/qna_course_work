import express from 'express';
import { Question, User, Answer } from '../models/index.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateQuestion, handleValidationErrors } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Получить все вопросы
router.get('/', async (req, res) => {
    try {
        const questions = await Question.findAll({
            include: [
                { 
                    model: User, 
                    attributes: ['id', 'username'] 
                },
                {
                    model: Answer,
                    attributes: ['id']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Преобразуем данные для клиента
        const questionsData = questions.map(question => ({
            id: question.id,
            title: question.title,
            body: question.body,
            userId: question.userId,
            createdAt: question.createdAt,
            updatedAt: question.updatedAt,
            User: question.User,
            answerCount: question.Answers.length
        }));

        res.json(questionsData);
    } catch (error) {
        console.error('Error fetching questions:', error);
        res.status(500).json({ error: 'Ошибка загрузки вопросов' });
    }
});

// Создать вопрос
router.post('/', requireAuth, validateQuestion, handleValidationErrors, async (req, res) => {
    try {
        const { title, body } = req.body;
        
        const question = await Question.create({
            title,
            body,
            userId: req.session.userId
        });

        // Загружаем вопрос с информацией о пользователе для ответа
        const questionWithUser = await Question.findByPk(question.id, {
            include: [
                { 
                    model: User, 
                    attributes: ['id', 'username'] 
                }
            ]
        });

        res.json({ 
            message: 'Вопрос успешно создан',
            question: questionWithUser
        });
    } catch (error) {
        console.error('Error creating question:', error);
        res.status(500).json({ error: 'Не удалось создать вопрос' });
    }
});

// Получить вопрос по ID
router.get('/:id', async (req, res) => {
    try {
        const question = await Question.findByPk(req.params.id, {
            include: [
                { 
                    model: User, 
                    attributes: ['id', 'username'] 
                },
                {
                    model: Answer,
                    include: [
                        {
                            model: User,
                            attributes: ['id', 'username']
                        }
                    ],
                    order: [['createdAt', 'ASC']]
                }
            ]
        });

        if (!question) {
            return res.status(404).json({ error: 'Вопрос не найден' });
        }

        res.json(question);
    } catch (error) {
        console.error('Error fetching question:', error);
        res.status(500).json({ error: 'Ошибка загрузки вопроса' });
    }
});

// Удалить вопрос
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const question = await Question.findByPk(req.params.id);

        if (!question) {
            return res.status(404).json({ error: 'Вопрос не найден' });
        }

        // Проверка прав доступа
        if (question.userId !== req.session.userId && req.session.userRole !== 'admin') {
            return res.status(403).json({ error: 'Вы можете удалять только свои вопросы' });
        }

        await question.destroy();

        res.json({ message: 'Вопрос успешно удален' });
    } catch (error) {
        console.error('Error deleting question:', error);
        res.status(500).json({ error: 'Не удалось удалить вопрос' });
    }
});

// Обновить вопрос
router.put('/:id', requireAuth, validateQuestion, handleValidationErrors, async (req, res) => {
    try {
        const { title, body } = req.body;
        const question = await Question.findByPk(req.params.id);

        if (!question) {
            return res.status(404).json({ error: 'Вопрос не найден' });
        }

        // Проверка прав доступа
        if (question.userId !== req.session.userId && req.session.userRole !== 'admin') {
            return res.status(403).json({ error: 'Вы можете редактировать только свои вопросы' });
        }

        await question.update({ title, body });

        res.json({ 
            message: 'Вопрос успешно обновлен',
            question 
        });
    } catch (error) {
        console.error('Error updating question:', error);
        res.status(500).json({ error: 'Не удалось обновить вопрос' });
    }
});

export default router;
