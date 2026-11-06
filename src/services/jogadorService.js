const { Jogador } = require('../models');
const { AppError } = require('./erros');

async function cadastrarJogador({ nome, posicao }) {
  return Jogador.create({ nome, posicao }); // ativo = true por padrão
}

async function listarJogadores({ posicao, ativo } = {}) {
  const where = {};
  if (posicao) where.posicao = posicao;
  if (ativo !== undefined) where.ativo = ativo === 'true';
  return Jogador.findAll({ where, order: [['nome', 'ASC']] });
}

async function consultarJogador(id) {
  const j = await Jogador.findByPk(id);
  if (!j) throw new AppError(404, 'Jogador não encontrado');
  return j;
}

async function atualizarJogador(id, { nome, posicao, ativo }) {
  const j = await consultarJogador(id);
  const dados = {};
  if (nome !== undefined) dados.nome = nome;
  if (posicao !== undefined) dados.posicao = posicao;
  if (ativo !== undefined) dados.ativo = ativo;
  return j.update(dados);
}

// Desativação lógica: o histórico de treinos é preservado.
async function desativarJogador(id) {
  const j = await consultarJogador(id);
  return j.update({ ativo: false });
}

module.exports = { cadastrarJogador, listarJogadores, consultarJogador, atualizarJogador, desativarJogador };
