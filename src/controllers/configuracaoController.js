const svc = require('../services/configuracaoService');
const { tratarErro } = require('../middlewares/tratarErro');

exports.consultar = async (req, res) => {
  try { res.status(200).json(await svc.consultarConfiguracao()); } catch (e) { tratarErro(res, e); }
};
exports.salvar = async (req, res) => {
  try { res.status(200).json(await svc.salvarConfiguracao(req.body)); } catch (e) { tratarErro(res, e); }
};
