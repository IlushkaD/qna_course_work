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

export default router;
