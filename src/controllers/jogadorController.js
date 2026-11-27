const service = require('../services/jogadorService');

// Cada controller usa try/catch e repassa o erro ao tratador central (next).
async function criar(req, res, next) {
  try {
    res.status(201).json(await service.cadastrarJogador(req.body));
  } catch (erro) {
    next(erro);
  }
}

async function listar(req, res, next) {
  try {
    res.status(200).json(await service.listarJogadores());
  } catch (erro) {
    next(erro);
  }
}

async function consultar(req, res, next) {
  try {
    res.status(200).json(await service.buscarJogador(req.params.id));
  } catch (erro) {
    next(erro);
  }
}

async function atualizar(req, res, next) {
  try {
    res.status(200).json(await service.atualizarJogador(req.params.id, req.body));
  } catch (erro) {
    next(erro);
  }
}

async function desativar(req, res, next) {
  try {
    res.status(200).json(await service.desativarJogador(req.params.id));
  } catch (erro) {
    next(erro);
  }
}

module.exports = { criar, listar, consultar, atualizar, desativar };
