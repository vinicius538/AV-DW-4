const { Op, fn, col, literal } = require('sequelize');
const { Treino, Jogador, Configuracao } = require('../models');
const { AppError } = require('./erros');
const { semanaDe } = require('./calculoService');

const r2 = (n) => (n === null || n === undefined ? null : Math.round(Number(n) * 100) / 100);

async function gerarRelatorioSemanal(data) {
  const { inicio, fim } = semanaDe(data);
  const config = await Configuracao.findOne({ order: [['id', 'DESC']] });
  if (!config) throw new AppError(404, 'Configure a carga máxima semanal antes de gerar o relatório');
  const limite = Number(config.cargaMaximaSemanal);
  const naSemana = { dataTreino: { [Op.between]: [inicio, fim] } };

  // 1) Total de treinos (count)
  const totalTreinos = await Treino.count({ where: naSemana });

  // 2) Por jogador: sum + count com group e include (apenas jogadores com ≥ 1 treino)
  const linhas = await Treino.findAll({
    attributes: ['jogadorId', [fn('SUM', col('Treino.carga')), 'cargaSemanal'], [fn('COUNT', col('Treino.id')), 'qtdTreinos']],
    where: naSemana,
    include: [{ model: Jogador, as: 'jogador', attributes: ['nome', 'posicao'] }],
    group: ['Treino.jogadorId', 'jogador.id', 'jogador.nome', 'jogador.posicao'],
    order: [[literal('cargaSemanal'), 'DESC'], [col('jogador.nome'), 'ASC']],
    raw: true,
    nest: true,
  });

  const porJogador = linhas.map((l) => {
    const cargaSemanal = r2(l.cargaSemanal);
    return {
      jogadorId: l.jogadorId,
      nome: l.jogador.nome,
      posicao: l.jogador.posicao,
      cargaSemanal,
      qtdTreinos: Number(l.qtdTreinos),
      status: cargaSemanal > limite ? 'RISCO DE SOBRECARGA' : 'NORMAL', // estritamente maior
    };
  });

  // 3) Rankings com tratamento de empate: retorna TODOS os jogadores empatados
  let maiorCarga = null;
  let menorCarga = null;
  if (porJogador.length) {
    const max = Math.max(...porJogador.map((p) => p.cargaSemanal));
    const min = Math.min(...porJogador.map((p) => p.cargaSemanal));
    maiorCarga = { total: max, jogadores: porJogador.filter((p) => p.cargaSemanal === max).map(({ nome, posicao, qtdTreinos }) => ({ nome, posicao, qtdTreinos })) };
    menorCarga = { total: min, jogadores: porJogador.filter((p) => p.cargaSemanal === min).map(({ nome, posicao, qtdTreinos }) => ({ nome, posicao, qtdTreinos })) };
  }

  // 4) Média por tipo (AVG + group); tipos sem sessões retornam null
  const tipos = await Treino.findAll({
    attributes: ['tipo', [fn('AVG', col('carga')), 'cargaMedia'], [fn('COUNT', col('id')), 'qtdSessoes']],
    where: naSemana,
    group: ['tipo'],
    raw: true,
  });
  const mediaPorTipo = { F: null, T: null, E: null };
  tipos.forEach((t) => { mediaPorTipo[t.tipo] = r2(t.cargaMedia); });

  // 5) Por posição (include + group por coluna do jogador)
  const posicoes = await Treino.findAll({
    attributes: [[col('jogador.posicao'), 'posicao'], [fn('COUNT', col('Treino.id')), 'totalTreinos'], [fn('AVG', col('Treino.carga')), 'cargaMediaPorSessao']],
    where: naSemana,
    include: [{ model: Jogador, as: 'jogador', attributes: [] }],
    group: [col('jogador.posicao')],
    raw: true,
  });
  const porPosicao = { G: { totalTreinos: 0, cargaMediaPorSessao: null }, Z: { totalTreinos: 0, cargaMediaPorSessao: null }, M: { totalTreinos: 0, cargaMediaPorSessao: null }, A: { totalTreinos: 0, cargaMediaPorSessao: null } };
  posicoes.forEach((p) => { porPosicao[p.posicao] = { totalTreinos: Number(p.totalTreinos), cargaMediaPorSessao: r2(p.cargaMediaPorSessao) }; });

  return {
    semana: { inicio, fim },
    criterio: 'Rankings (maior/menor carga) e "por jogador" consideram apenas jogadores com pelo menos um treino na semana. Em caso de empate, todos os empatados são listados. Risco = carga semanal estritamente maior que o limite.',
    cargaMaximaSemanal: limite,
    mensagem: totalTreinos === 0 ? 'Nenhum treino registrado nesta semana.' : null,
    totalTreinos,
    porJogador,
    maiorCargaSemanal: maiorCarga,
    menorCargaSemanal: menorCarga,
    jogadoresEmRisco: porJogador.filter((p) => p.status === 'RISCO DE SOBRECARGA').length,
    mediaPorTipo,
    porPosicao,
  };
}

module.exports = { gerarRelatorioSemanal };
