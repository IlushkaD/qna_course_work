import sequelize from '../config/database.js';
import User from './User.js';
import Question from './Question.js';
import Answer from './Answer.js';

// Определение связей между моделями
User.hasMany(Question, { foreignKey: 'user_id' });
Question.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Answer, { foreignKey: 'user_id' });
Answer.belongsTo(User, { foreignKey: 'user_id' });

Question.hasMany(Answer, { foreignKey: 'question_id' });
Answer.belongsTo(Question, { foreignKey: 'question_id' });

// Функция проверки соединения с БД
export const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    return true;
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    return false;
  }
};

export { sequelize, User, Question, Answer };
