const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { formatarData } = require('../utils/validacao');

const Configuracao = sequelize.define('Configuracao', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  cargaMaximaSemanal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: { min: { args: [0.01], msg: 'cargaMaximaSemanal deve ser maior que zero.' } },
    get() {
      const valor = this.getDataValue('cargaMaximaSemanal');
      return valor === undefined ? undefined : Number(valor);
    },
  },
  dataVigencia: {
    type: DataTypes.DATE,
    allowNull: true,
    get() { return formatarData(this.getDataValue('dataVigencia')); },
  },
}, {
  tableName: 'configuracoes',
});

module.exports = Configuracao;
