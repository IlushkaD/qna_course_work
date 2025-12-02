import express from 'express';
import { User } from '../models/index.js';
import { hashPassword, comparePassword } from '../utils/passwordUtils.js';
import { validateRegistration, validateLogin, handleValidationErrors } from '../middleware/validationMiddleware.js';
import { Op } from 'sequelize';

const router = express.Router();

// Проверка авторизации
router.get('/check', (req, res) => {
    if (req.session.userId) {
        res.json({
            id: req.session.userId,
            username: req.session.username,
            role: req.session.userRole
        });
    } else {
        res.status(401).json({ error: 'Not authenticated' });
    }
});

// Вход с логированием
router.post('/login', validateLogin, handleValidationErrors, async (req, res) => {
    try {
        console.log('🔐 Попытка входа:', req.body.email);
        
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        
        if (!user) {
            console.log('❌ Пользователь не найден:', email);
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        console.log('✅ Пользователь найден:', user.username);
        
        const isPasswordValid = await comparePassword(password, user.passwordHash);
        console.log('🔑 Проверка пароля:', isPasswordValid);
        
        if (!isPasswordValid) {
            console.log('❌ Неверный пароль для:', email);
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        // Создаем сессию
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.userRole = user.role;
        
        console.log('✅ Сессия создана для:', user.username);
        console.log('   Session ID:', req.session.id);
        
        res.json({ 
            message: 'Вход выполнен успешно',
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
        
    } catch (error) {
        console.error('💥 Ошибка входа:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Регистрация
router.post('/register', validateRegistration, handleValidationErrors, async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        // Проверка существования пользователя
        const existingUser = await User.findOne({
            where: { 
                [Op.or]: [
                    { email },
                    { username }
                ]
            }
        });
        
        if (existingUser) {
            return res.status(400).json({ error: 'Пользователь с таким email или именем уже существует' });
        }
        
        const passwordHash = await hashPassword(password);
        const user = await User.create({
            username,
            email,
            passwordHash,
            role: 'user'
        });
        
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.userRole = user.role;
        
        res.json({ 
            message: 'Регистрация выполнена успешно',
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Выход
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Ошибка выхода' });
        }
        res.json({ message: 'Выход выполнен успешно' });
    });
});

export default router;
