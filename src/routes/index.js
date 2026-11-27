const { Router } = require('express');
const jogadores = require('../controllers/jogadorController');
const configuracao = require('../controllers/configuracaoController');
const treinos = require('../controllers/treinoController');
const relatorios = require('../controllers/relatorioController');

const router = Router();

router.post('/jogadores', jogadores.criar);
router.get('/jogadores', jogadores.listar);
router.get('/jogadores/:id', jogadores.consultar);
router.put('/jogadores/:id', jogadores.atualizar);
router.patch('/jogadores/:id/desativar', jogadores.desativar);

router.get('/configuracao', configuracao.consultar);
router.put('/configuracao', configuracao.salvar);

router.post('/treinos', treinos.criar);
router.get('/treinos', treinos.listar);
router.get('/treinos/jogador/:id', treinos.listarPorJogador);
router.delete('/treinos/:codigo', treinos.excluir);

router.get('/relatorios/semanal', relatorios.semanal);

module.exports = router;
