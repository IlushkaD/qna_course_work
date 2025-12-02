import { body, validationResult } from 'express-validator';

// Валидация регистрации
export const validateRegistration = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Имя пользователя должно быть от 3 до 30 символов')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Имя пользователя может содержать только буквы, цифры и подчеркивания'),
  
  body('email')
    .isEmail()
    .withMessage('Введите корректный email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль должен быть не менее 6 символов')
];

// Валидация входа
export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Введите корректный email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Введите пароль')
];

// Валидация вопроса
export const validateQuestion = [
  body('title')
    .isLength({ min: 10, max: 255 })
    .withMessage('Заголовок должен быть от 10 до 255 символов'),
  
  body('body')
    .isLength({ min: 20 })
    .withMessage('Текст вопроса должен быть не менее 20 символов')
];

// Валидация ответа
export const validateAnswer = [
  body('body')
    .isLength({ min: 10 })
    .withMessage('Текст ответа должен быть не менее 10 символов')
];

// Обработчик результатов валидации (ИСПРАВЛЕННЫЙ - возвращает JSON)
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    return res.status(400).json({ 
      error: errorMessages.join(', ')
    });
  }
  next();
};
