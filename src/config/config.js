// Configuração usada pelo Sequelize CLI e pela aplicação. Credenciais vêm do .env.
require('dotenv').config();

const base = {
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  dialect: 'mysql',
  logging: false,
  define: { timestamps: true },
};

module.exports = { development: base, test: base, production: base };
