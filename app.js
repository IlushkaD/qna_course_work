import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';

// Инициализация Express
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Конфигурация
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'qna-app-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// Serve static HTML files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
import authRoutes from './routes/authRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import answerRoutes from './routes/answerRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/answers', answerRoutes);
app.use('/api/admin', adminRoutes);

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve other pages
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'auth', 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'auth', 'register.html'));
});

app.get('/questions', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'questions', 'list.html'));
});

app.get('/questions/create', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'questions', 'create.html'));
});

app.get('/questions/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'questions', 'detail.html'));
});

// Маршрут админки с логированием
app.get('/admin/users', (req, res) => {
  console.log('🛣️  Запрос к админ-панели');
  const filePath = path.join(__dirname, 'public', 'admin', 'users.html');
  console.log('📁 Путь к файлу:', filePath);
  
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('❌ Ошибка загрузки админ-панели:', err);
      res.status(404).send('Админ-панель не найдена');
    } else {
      console.log('✅ Админ-панель загружена успешно');
    }
  });
});

// Обработка 404 для API
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Обработка 404 для страниц
app.get('*', (req, res) => {
  res.status(404).send(`
    <html>
      <head><title>404 - Страница не найдена</title></head>
      <body>
        <h1>404 - Страница не найдена</h1>
        <p><a href="/">Вернуться на главную</a></p>
      </body>
    </html>
  `);
});

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
