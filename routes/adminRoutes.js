import express from 'express';
import { User, Question, Answer } from '../models/index.js';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Все маршруты требуют авторизации и прав администратора
router.use(requireAuth);
router.use(requireAdmin);

// Получить всех пользователей
router.get('/users', async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'username', 'email', 'role', 'createdAt'],
            include: [
                {
                    model: Question,
                    attributes: ['id']
                },
                {
                    model: Answer,
                    attributes: ['id']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        const usersData = users.map(user => ({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
            questionCount: user.Questions.length,
            answerCount: user.Answers.length
        }));

        res.json(usersData);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Ошибка загрузки пользователей' });
    }
});

router.delete('/users/:id', async (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        
        if (userId === req.session.userId) {
            return res.status(400).json({ error: 'Вы не можете удалить свой собственный аккаунт' });
        }

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        // Каскадное удаление: сначала ответы, потом вопросы, потом пользователь
        // Ответы удалятся автоматически из-за CASCADE в БД
        // Вопросы удалятся автоматически из-за CASCADE в БД
        await user.destroy();

        res.json({ 
            message: `Пользователь ${user.username} успешно удален. Все его вопросы и ответы также удалены.` 
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Не удалось удалить пользователя' });
    }
});

export default router;
