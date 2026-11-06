const { Sequelize } = require('sequelize');
const cfg = require('./config')[process.env.NODE_ENV || 'development'];

const sequelize = new Sequelize(cfg.database, cfg.username, cfg.password, {
  host: cfg.host,
  port: cfg.port,
  dialect: cfg.dialect, // 'mysql'
  logging: cfg.logging,
  define: cfg.define,
});

module.exports = sequelize;
