import { sequelize, User } from '../models/index.js';
import { hashPassword } from '../utils/passwordUtils.js';

async function initializeDatabase() {
  try {
    // Проверка соединения
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Синхронизация моделей с БД
    await sequelize.sync({ force: false });
    console.log('✅ Database models synchronized.');
    
    // Создание администратора, если не существует
    const adminExists = await User.findOne({ where: { email: 'admin@qna.ru' } });
    if (!adminExists) {
      const adminPasswordHash = await hashPassword('admin123');
      await User.create({
        username: 'admin',
        email: 'admin@qna.ru',
        passwordHash: adminPasswordHash,
        role: 'admin'
      });
      console.log('✅ Admin user created: admin@qna.ru / admin123');
    } else {
      console.log('ℹ️  Admin user already exists');
    }
    
    // Создание тестового пользователя
    const testUserExists = await User.findOne({ where: { email: 'test@user.ru' } });
    if (!testUserExists) {
      const testPasswordHash = await hashPassword('user123');
      await User.create({
        username: 'testuser',
        email: 'test@user.ru',
        passwordHash: testPasswordHash,
        role: 'user'
      });
      console.log('✅ Test user created: test@user.ru / user123');
    }
    
    console.log('🎉 Database initialization completed successfully!');
    console.log('\n📝 Available accounts:');
    console.log('   Admin: admin@qna.ru / admin123');
    console.log('   User:  test@user.ru / user123');
    console.log('\n🚀 Start the application with: npm run dev');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

initializeDatabase();
