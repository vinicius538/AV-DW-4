const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { TIPOS } = require('../utils/constantes');
const { formatarData } = require('../utils/validacao');

const Treino = sequelize.define('Treino', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true,
    validate: {
      notNull: { msg: 'codigo é obrigatório.' },
      is: { args: /^[A-Z0-9_-]{1,30}$/, msg: 'codigo deve ter até 30 letras, números, "-" ou "_".' },
    },
  },
  jogadorId: { type: DataTypes.INTEGER, allowNull: false },
  dataTreino: {
    type: DataTypes.DATE,
    allowNull: false,
    get() { return formatarData(this.getDataValue('dataTreino')); },
  },
  tipo: {
    type: DataTypes.ENUM(...TIPOS),
    allowNull: false,
    validate: { isIn: { args: [TIPOS], msg: 'tipo deve ser F, T ou E.' } },
  },
  duracaoMin: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: { msg: 'duracaoMin deve ser um número inteiro.' },
      min: { args: [1], msg: 'duracaoMin deve ser maior que zero.' },
      max: { args: [1440], msg: 'duracaoMin não pode passar de 1440 (um dia).' },
    },
  },
  intensidade: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: { msg: 'intensidade deve ser um número inteiro.' },
      min: { args: [1], msg: 'intensidade deve estar entre 1 e 10.' },
      max: { args: [10], msg: 'intensidade deve estar entre 1 e 10.' },
    },
  },
  carga: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    // O MySQL devolve DECIMAL como texto; convertemos para número.
    get() {
      const valor = this.getDataValue('carga');
      return valor === undefined ? undefined : Number(valor);
    },
  },
}, {
  tableName: 'treinos',
});

module.exports = Treino;
