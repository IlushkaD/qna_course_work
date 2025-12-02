import { Sequelize } from 'sequelize';

const sequelize = new Sequelize({
  database: 'qna_app',
  username: 'postgres',
  password: '598Qlh911',
  host: 'localhost',
  dialect: 'postgres',
  logging: false
});

export default sequelize;
