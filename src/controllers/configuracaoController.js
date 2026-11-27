const service = require('../services/configuracaoService');

async function consultar(req, res, next) {
  try {
    res.status(200).json(await service.consultarConfiguracao());
  } catch (erro) {
    next(erro);
  }
}

async function salvar(req, res, next) {
  try {
    const { criada, configuracao } = await service.salvarConfiguracao(req.body);
    res.status(criada ? 201 : 200).json(configuracao);
  } catch (erro) {
    next(erro);
  }
}

module.exports = { consultar, salvar };
