const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { POSICOES } = require('../utils/constantes');

const Jogador = sequelize.define('Jogador', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: 'nome é obrigatório.' },
      notEmpty: { msg: 'nome não pode ser vazio.' },
      len: { args: [2, 255], msg: 'nome deve ter de 2 a 255 caracteres.' },
    },
  },
  posicao: {
    type: DataTypes.ENUM(...POSICOES),
    allowNull: false,
    validate: {
      notNull: { msg: 'posicao é obrigatória.' },
      isIn: { args: [POSICOES], msg: 'posicao deve ser G, Z, M ou A.' },
    },
  },
  ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, {
  tableName: 'jogadores',
});

module.exports = Jogador;
