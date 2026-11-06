'use strict';
module.exports = {
  async up(qi, Sequelize) {
    await qi.createTable('jogadores', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      nome: { type: Sequelize.STRING(100), allowNull: false },
      posicao: { type: Sequelize.ENUM('G', 'Z', 'M', 'A'), allowNull: false },
      ativo: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
    await qi.createTable('treinos', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      codigo: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      jogadorId: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'jogadores', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
      dataTreino: { type: Sequelize.DATEONLY, allowNull: false },
      tipo: { type: Sequelize.ENUM('F', 'T', 'E'), allowNull: false },
      duracaoMin: { type: Sequelize.INTEGER, allowNull: false },
      intensidade: { type: Sequelize.INTEGER, allowNull: false },
      carga: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
    await qi.addIndex('treinos', ['dataTreino']);
    await qi.createTable('configuracoes', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      cargaMaximaSemanal: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      dataVigencia: { type: Sequelize.DATEONLY, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },
  async down(qi) {
    await qi.dropTable('treinos');
    await qi.dropTable('jogadores');
    await qi.dropTable('configuracoes');
  },
};
