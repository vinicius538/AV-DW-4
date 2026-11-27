const { Op } = require('sequelize');
const { Treino, Jogador } = require('../models');
const AppError = require('../utils/AppError');
const { calcularCarga } = require('../utils/carga');
const { lerData, lerId, exigirCorpo } = require('../utils/validacao');
const { TIPOS } = require('../utils/constantes');
const { buscarJogador } = require('./jogadorService');

const incluirJogador = { model: Jogador, as: 'jogador', attributes: ['id', 'nome', 'posicao', 'ativo'] };

// Validar, calcular e criar o treino.
async function registrarTreino(corpo) {
  const { codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade } = exigirCorpo(corpo);

  if (typeof codigo !== 'string' || !codigo.trim()) throw new AppError(400, 'codigo é obrigatório.');
  if (!Number.isInteger(jogadorId) || jogadorId < 1) {
    throw new AppError(400, 'jogadorId deve ser um número inteiro positivo.');
  }
  if (!TIPOS.includes(tipo)) throw new AppError(400, 'tipo deve ser F, T ou E.');
  if (!Number.isInteger(duracaoMin) || duracaoMin <= 0 || duracaoMin > 1440) {
    throw new AppError(400, 'duracaoMin deve ser um inteiro entre 1 e 1440.');
  }
  if (!Number.isInteger(intensidade) || intensidade < 1 || intensidade > 10) {
    throw new AppError(400, 'intensidade deve ser um inteiro entre 1 e 10.');
  }
  const data = lerData(dataTreino, 'dataTreino');

  const jogador = await Jogador.findByPk(jogadorId);
  if (!jogador) throw new AppError(404, 'Jogador não encontrado.');
  if (!jogador.ativo) throw new AppError(409, 'Jogador inativo não pode receber novos treinos.');

  const codigoNormalizado = codigo.trim().toUpperCase();
  if (await Treino.findOne({ where: { codigo: codigoNormalizado } })) {
    throw new AppError(409, 'Já existe um treino com esse código.');
  }

  const treino = await Treino.create({
    codigo: codigoNormalizado,
    jogadorId,
    dataTreino: data,
    tipo,
    duracaoMin,
    intensidade,
    carga: calcularCarga(duracaoMin, intensidade, tipo), // nunca vem do cliente
  });
  return Treino.findByPk(treino.id, { include: incluirJogador });
}

// Monta o "where" a partir dos filtros da URL.
function montarFiltros({ jogadorId, tipo, dataInicio, dataFim }) {
  const where = {};
  if (jogadorId !== undefined) where.jogadorId = lerId(jogadorId, 'jogadorId');
  if (tipo !== undefined) {
    if (!TIPOS.includes(tipo)) throw new AppError(400, 'tipo deve ser F, T ou E.');
    where.tipo = tipo;
  }

  const inicio = dataInicio !== undefined ? lerData(dataInicio, 'dataInicio') : null;
  const fim = dataFim !== undefined ? lerData(dataFim, 'dataFim') : null;
  if (fim) fim.setUTCHours(23, 59, 59, 0);
  if (inicio && fim && inicio > fim) {
    throw new AppError(400, 'dataInicio não pode ser posterior a dataFim.');
  }
  if (inicio && fim) where.dataTreino = { [Op.between]: [inicio, fim] };
  else if (inicio) where.dataTreino = { [Op.gte]: inicio };
  else if (fim) where.dataTreino = { [Op.lte]: fim };
  return where;
}

async function listarTreinos(filtros = {}) {
  return Treino.findAll({
    where: montarFiltros(filtros),
    include: incluirJogador,
    order: [['dataTreino', 'ASC'], ['codigo', 'ASC']],
  });
}

async function listarTreinosDoJogador(id, filtros = {}) {
  const jogador = await buscarJogador(id);
  return listarTreinos({ ...filtros, jogadorId: jogador.id });
}

async function excluirTreino(codigo) {
  const removidos = await Treino.destroy({ where: { codigo: codigo.toUpperCase() } });
  if (removidos === 0) throw new AppError(404, 'Treino não encontrado.');
}

module.exports = { registrarTreino, listarTreinos, listarTreinosDoJogador, excluirTreino };
