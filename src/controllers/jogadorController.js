const svc = require('../services/jogadorService');
const { tratarErro } = require('../middlewares/tratarErro');

exports.cadastrarJogador = async (req, res) => {
  try { res.status(201).json(await svc.cadastrarJogador(req.body)); } catch (e) { tratarErro(res, e); }
};
exports.listarJogadores = async (req, res) => {
  try { res.status(200).json(await svc.listarJogadores(req.query)); } catch (e) { tratarErro(res, e); }
};
exports.consultarJogador = async (req, res) => {
  try { res.status(200).json(await svc.consultarJogador(req.params.id)); } catch (e) { tratarErro(res, e); }
};
exports.atualizarJogador = async (req, res) => {
  try { res.status(200).json(await svc.atualizarJogador(req.params.id, req.body)); } catch (e) { tratarErro(res, e); }
};
exports.desativarJogador = async (req, res) => {
  try { res.status(200).json(await svc.desativarJogador(req.params.id)); } catch (e) { tratarErro(res, e); }
};
