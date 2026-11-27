const sequelize = require('../config/database');
const Jogador = require('./jogador');
const Treino = require('./treino');
const Configuracao = require('./configuracao');

// Associações obrigatórias
Jogador.hasMany(Treino, { foreignKey: 'jogadorId', as: 'treinos', onDelete: 'RESTRICT' });
Treino.belongsTo(Jogador, { foreignKey: 'jogadorId', as: 'jogador', onDelete: 'RESTRICT' });

module.exports = { sequelize, Jogador, Treino, Configuracao };
