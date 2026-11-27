const sequelize = require('../config/database');
const Jogador = require('./Jogador');
const Treino = require('./Treino');
const Configuracao = require('./Configuracao');

// Associações obrigatórias
Jogador.hasMany(Treino, { foreignKey: 'jogadorId', as: 'treinos', onDelete: 'RESTRICT' });
Treino.belongsTo(Jogador, { foreignKey: 'jogadorId', as: 'jogador', onDelete: 'RESTRICT' });

module.exports = { sequelize, Jogador, Treino, Configuracao };
