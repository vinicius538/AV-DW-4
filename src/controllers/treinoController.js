const svc = require('../services/treinoService');
const { tratarErro } = require('../middlewares/tratarErro');

exports.registrarTreino = async (req, res) => {
  try { res.status(201).json(await svc.registrarTreino(req.body)); } catch (e) { tratarErro(res, e); }
};
exports.listarTreinos = async (req, res) => {
  try { res.status(200).json(await svc.listarTreinos(req.query)); } catch (e) { tratarErro(res, e); }
};
exports.treinosDoJogador = async (req, res) => {
  try { res.status(200).json(await svc.treinosDoJogador(req.params.id, req.query)); } catch (e) { tratarErro(res, e); }
};
exports.excluirTreino = async (req, res) => {
  try { await svc.excluirTreino(req.params.codigo); res.status(200).json({ mensagem: 'Treino excluído' }); } catch (e) { tratarErro(res, e); }
};
