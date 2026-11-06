const router = require('express').Router();
const j = require('../controllers/jogadorController');
const t = require('../controllers/treinoController');
const c = require('../controllers/configuracaoController');
const r = require('../controllers/relatorioController');

router.post('/jogadores', j.cadastrarJogador);
router.get('/jogadores', j.listarJogadores);
router.get('/jogadores/:id', j.consultarJogador);
router.put('/jogadores/:id', j.atualizarJogador);
router.patch('/jogadores/:id/desativar', j.desativarJogador);

router.get('/configuracao', c.consultar);
router.put('/configuracao', c.salvar);

router.post('/treinos', t.registrarTreino);
router.get('/treinos', t.listarTreinos);
router.get('/treinos/jogador/:id', t.treinosDoJogador);
router.delete('/treinos/:codigo', t.excluirTreino);

router.get('/relatorios/semanal', r.semanal);

module.exports = router;
