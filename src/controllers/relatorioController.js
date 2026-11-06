const svc = require('../services/relatorioService');
const { tratarErro } = require('../middlewares/tratarErro');

exports.semanal = async (req, res) => {
  try { res.status(200).json(await svc.gerarRelatorioSemanal(req.query.data)); } catch (e) { tratarErro(res, e); }
};
