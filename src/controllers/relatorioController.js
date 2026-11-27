const service = require('../services/relatorioService');

async function semanal(req, res, next) {
  try {
    res.status(200).json(await service.gerarRelatorioSemanal(req.query.data));
  } catch (erro) {
    next(erro);
  }
}

module.exports = { semanal };
