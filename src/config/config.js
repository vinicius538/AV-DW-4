// Configuração lida pela aplicação e pelo Sequelize CLI.
// As credenciais vêm somente de variáveis de ambiente (.env).
require('dotenv').config({ quiet: true });

const base = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  dialect: 'mysql',
  timezone: '+00:00', // datas gravadas e lidas em UTC, sem deslocar o dia
  logging: false,
};

module.exports = {
  development: base,
  test: { ...base, database: process.env.DB_NAME_TEST },
  production: base,
};
