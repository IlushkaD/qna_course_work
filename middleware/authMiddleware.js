// Проверка аутентификации
export const requireAuth = (req, res, next) => {
  if (req.session.userId) {
    next();
  } else {
    req.session.returnTo = req.originalUrl;
    res.redirect('/auth/login');
  }
};

// Проверка роли администратора
export const requireAdmin = (req, res, next) => {
  if (req.session.userRole === 'admin') {
    next();
  } else {
    res.status(403).render('error', {
      title: 'Доступ запрещен',
      message: 'У вас нет прав для доступа к этой странице'
    });
  }
};

// Middleware для передачи данных пользователя в шаблоны
export const userContext = (req, res, next) => {
  if (req.session.userId) {
    res.locals.user = {
      id: req.session.userId,
      username: req.session.username,
      role: req.session.userRole
    };
    res.locals.isAuthenticated = true;
  } else {
    res.locals.isAuthenticated = false;
    res.locals.user = null;
  }
  next();
};
