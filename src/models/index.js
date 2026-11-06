const sequelize = require('../config/database');
const Jogador = require('./jogador');
const Treino = require('./treino');
const Configuracao = require('./configuracao');

// Associações obrigatórias. RESTRICT: nunca apagar histórico em cascata.
Jogador.hasMany(Treino, { foreignKey: 'jogadorId', as: 'treinos', onDelete: 'RESTRICT' });
Treino.belongsTo(Jogador, { foreignKey: 'jogadorId', as: 'jogador' });

module.exports = { sequelize, Jogador, Treino, Configuracao };
