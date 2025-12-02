import express from 'express';
import { Answer, Question, User } from '../models/index.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateAnswer, handleValidationErrors } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Создать ответ
router.post('/', requireAuth, validateAnswer, handleValidationErrors, async (req, res) => {
    try {
        const { body, questionId } = req.body;

        const question = await Question.findByPk(questionId);
        if (!question) {
            return res.status(404).json({ error: 'Вопрос не найден' });
        }

        const answer = await Answer.create({
            body,
            questionId,
            userId: req.session.userId
        });

        // Загружаем ответ с информацией о пользователе для ответа
        const answerWithUser = await Answer.findByPk(answer.id, {
            include: [
                {
                    model: User,
                    attributes: ['id', 'username']
                }
            ]
        });

        res.json({ 
            message: 'Ответ успешно добавлен',
            answer: answerWithUser
        });
    } catch (error) {
        console.error('Error creating answer:', error);
        res.status(500).json({ error: 'Не удалось добавить ответ' });
    }
});

// Принять ответ
router.post('/:id/accept', requireAuth, async (req, res) => {
    try {
        const answer = await Answer.findByPk(req.params.id, {
            include: [Question]
        });

        if (!answer) {
            return res.status(404).json({ error: 'Ответ не найден' });
        }

        // Проверка прав (только автор вопроса может принять ответ)
        if (answer.Question.userId !== req.session.userId) {
            return res.status(403).json({ error: 'Вы можете принимать ответы только на свои вопросы' });
        }

        // Сброс всех принятых ответов для этого вопроса
        await Answer.update(
            { isAccepted: false },
            { 
                where: { 
                    questionId: answer.questionId 
                } 
            }
        );

        // Установка текущего ответа как принятого
        answer.isAccepted = true;
        await answer.save();

        res.json({ message: 'Ответ отмечен как принятый' });
    } catch (error) {
        console.error('Error accepting answer:', error);
        res.status(500).json({ error: 'Не удалось принять ответ' });
    }
});

// Удалить ответ
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const answer = await Answer.findByPk(req.params.id);

        if (!answer) {
            return res.status(404).json({ error: 'Ответ не найден' });
        }

        // Проверка прав доступа
        if (answer.userId !== req.session.userId && req.session.userRole !== 'admin') {
            return res.status(403).json({ error: 'Вы можете удалять только свои ответы' });
        }

        await answer.destroy();

        res.json({ message: 'Ответ успешно удален' });
    } catch (error) {
        console.error('Error deleting answer:', error);
        res.status(500).json({ error: 'Не удалось удалить ответ' });
    }
});

export default router;
