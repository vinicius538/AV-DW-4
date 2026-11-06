const { Op } = require('sequelize');
const { Treino, Jogador } = require('../models');
const { AppError } = require('./erros');
const { calcularCarga } = require('./calculoService');

async function registrarTreino({ codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade }) {
  if (!codigo || !jogadorId || !dataTreino || !tipo || duracaoMin === undefined || intensidade === undefined) {
    throw new AppError(400, 'Campos obrigatórios: codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade');
  }
  const carga = calcularCarga(duracaoMin, intensidade, tipo); // valida e calcula (400)
  const jogador = await Jogador.findByPk(jogadorId);
  if (!jogador) throw new AppError(404, 'Jogador não encontrado');
  if (!jogador.ativo) throw new AppError(409, 'Jogador inativo não pode receber novos treinos');
  const existente = await Treino.findOne({ where: { codigo } });
  if (existente) throw new AppError(409, 'Código de treino já cadastrado');
  return Treino.create({ codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade, carga });
}

async function listarTreinos({ jogadorId, tipo, posicao, dataInicio, dataFim } = {}) {
  const where = {};
  if (jogadorId) where.jogadorId = jogadorId;
  if (tipo) where.tipo = tipo;
  if (dataInicio && dataFim) where.dataTreino = { [Op.between]: [dataInicio, dataFim] };
  else if (dataInicio) where.dataTreino = { [Op.gte]: dataInicio };
  else if (dataFim) where.dataTreino = { [Op.lte]: dataFim };

  return Treino.findAll({
    where,
    include: [{ model: Jogador, as: 'jogador', attributes: ['id', 'nome', 'posicao', 'ativo'], ...(posicao ? { where: { posicao } } : {}) }],
    order: [['dataTreino', 'ASC'], ['id', 'ASC']],
  });
}

async function treinosDoJogador(id, filtros = {}) {
  const j = await Jogador.findByPk(id);
  if (!j) throw new AppError(404, 'Jogador não encontrado');
  return listarTreinos({ ...filtros, jogadorId: id });
}

async function excluirTreino(codigo) {
  const t = await Treino.findOne({ where: { codigo } });
  if (!t) throw new AppError(404, 'Treino não encontrado');
  await t.destroy();
}

module.exports = { registrarTreino, listarTreinos, treinosDoJogador, excluirTreino };
