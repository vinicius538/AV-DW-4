const service = require('../services/treinoService');

async function criar(req, res, next) {
  try {
    res.status(201).json(await service.registrarTreino(req.body));
  } catch (erro) {
    next(erro);
  }
}

async function listar(req, res, next) {
  try {
    res.status(200).json(await service.listarTreinos(req.query));
  } catch (erro) {
    next(erro);
  }
}

async function listarPorJogador(req, res, next) {
  try {
    res.status(200).json(await service.listarTreinosDoJogador(req.params.id, req.query));
  } catch (erro) {
    next(erro);
  }
}

async function excluir(req, res, next) {
  try {
    await service.excluirTreino(req.params.codigo);
    res.status(200).json({ mensagem: 'Treino excluído com sucesso.' });
  } catch (erro) {
    next(erro);
  }
}

module.exports = { criar, listar, listarPorJogador, excluir };
