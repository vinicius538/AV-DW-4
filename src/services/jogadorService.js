const { Jogador } = require('../models');
const AppError = require('../utils/AppError');
const { lerId, exigirCorpo } = require('../utils/validacao');
const { POSICOES } = require('../utils/constantes');

// Copia apenas os campos permitidos (o cliente não define o id, por exemplo).
function extrairDados(corpo) {
  exigirCorpo(corpo);
  const dados = {};
  if (corpo.nome !== undefined) {
    if (typeof corpo.nome !== 'string') throw new AppError(400, 'nome deve ser um texto.');
    dados.nome = corpo.nome.trim();
  }
  if (corpo.posicao !== undefined) {
    if (!POSICOES.includes(corpo.posicao)) throw new AppError(400, 'posicao deve ser G, Z, M ou A.');
    dados.posicao = corpo.posicao;
  }
  if (corpo.ativo !== undefined) {
    if (typeof corpo.ativo !== 'boolean') throw new AppError(400, 'ativo deve ser true ou false.');
    dados.ativo = corpo.ativo;
  }
  return dados;
}

async function buscarJogador(id) {
  const jogador = await Jogador.findByPk(lerId(id));
  if (!jogador) throw new AppError(404, 'Jogador não encontrado.');
  return jogador;
}

async function cadastrarJogador(corpo) {
  const { nome, posicao } = extrairDados(corpo);
  return Jogador.create({ nome, posicao }); // todo jogador nasce ativo
}

async function listarJogadores() {
  return Jogador.findAll({ order: [['nome', 'ASC']] });
}

async function atualizarJogador(id, corpo) {
  const jogador = await buscarJogador(id);
  const dados = extrairDados(corpo);
  if (Object.keys(dados).length === 0) {
    throw new AppError(400, 'Informe ao menos um campo: nome, posicao ou ativo.');
  }
  return jogador.update(dados);
}

// Não apaga o registro: o histórico de treinos é preservado.
async function desativarJogador(id) {
  const jogador = await buscarJogador(id);
  return jogador.update({ ativo: false });
}

module.exports = {
  cadastrarJogador, listarJogadores, buscarJogador, atualizarJogador, desativarJogador,
};
