const { Op, fn, col } = require('sequelize');
const { Treino, Jogador } = require('../models');
const { lerData, intervaloSemana, formatarData } = require('../utils/validacao');
const { POSICOES, TIPOS, RISCO } = require('../utils/constantes');
const { obterConfiguracao } = require('./configuracaoService');

const arredondar = (valor) => Math.round(Number(valor) * 100) / 100;

// Agregações e consolidação da semana (segunda a domingo).
async function gerarRelatorioSemanal(dataReferencia) {
  const { inicio, fim } = intervaloSemana(lerData(dataReferencia, 'data'));
  const where = { dataTreino: { [Op.between]: [inicio, fim] } };

  const [totalTreinos, somaCargas, linhasJogador, linhasTipo, linhasPosicao, configuracao] = await Promise.all([
    Treino.count({ where }),
    Treino.sum('carga', { where }),
    // Carga e número de treinos por jogador
    Treino.findAll({
      attributes: [
        'jogadorId',
        [fn('SUM', col('carga')), 'cargaSemanal'],
        [fn('COUNT', col('Treino.id')), 'quantidadeTreinos'],
      ],
      include: { model: Jogador, as: 'jogador', attributes: ['nome', 'posicao', 'ativo'] },
      where,
      group: ['Treino.jogadorId', 'jogador.id'],
      raw: true,
      nest: true,
    }),
    // Carga média por tipo de treino
    Treino.findAll({
      attributes: [
        'tipo',
        [fn('COUNT', col('id')), 'quantidadeTreinos'],
        [fn('AVG', col('carga')), 'cargaMedia'],
      ],
      where,
      group: ['tipo'],
      raw: true,
    }),
    // Quantidade e carga média por posição
    Treino.findAll({
      attributes: [
        [col('jogador.posicao'), 'posicao'],
        [fn('COUNT', col('Treino.id')), 'quantidadeTreinos'],
        [fn('AVG', col('Treino.carga')), 'cargaMedia'],
      ],
      include: { model: Jogador, as: 'jogador', attributes: [] },
      where,
      group: ['jogador.posicao'],
      raw: true,
    }),
    obterConfiguracao(),
  ]);

  const limite = configuracao ? configuracao.cargaMaximaSemanal : null;

  const porJogador = linhasJogador.map((linha) => {
    const cargaSemanal = arredondar(linha.cargaSemanal);
    // Estritamente maior: no empate com o limite não há risco.
    const emRisco = limite !== null && cargaSemanal > limite;
    return {
      jogadorId: linha.jogadorId,
      nome: linha.jogador.nome,
      posicao: linha.jogador.posicao,
      ativo: Boolean(linha.jogador.ativo),
      quantidadeTreinos: Number(linha.quantidadeTreinos),
      cargaSemanal,
      emRisco,
      situacao: limite === null ? 'LIMITE NÃO CONFIGURADO' : (emRisco ? RISCO : 'OK'),
    };
  }).sort((a, b) => b.cargaSemanal - a.cargaSemanal || a.nome.localeCompare(b.nome));

  // Rankings: em caso de empate, todos os empatados aparecem.
  const empatadosCom = (carga) => porJogador
    .filter((j) => j.cargaSemanal === carga)
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .map(({ jogadorId, nome, posicao, cargaSemanal, quantidadeTreinos }) => (
      { jogadorId, nome, posicao, cargaSemanal, quantidadeTreinos }
    ));
  const temTreinos = porJogador.length > 0;

  // Todos os tipos e posições aparecem; sem treinos a média é null.
  const consolidar = (chaves, linhas, campo) => chaves.map((chave) => {
    const linha = linhas.find((l) => l[campo] === chave);
    return {
      [campo]: chave,
      quantidadeTreinos: linha ? Number(linha.quantidadeTreinos) : 0,
      cargaMedia: linha ? arredondar(linha.cargaMedia) : null,
    };
  });

  return {
    semana: { inicio: formatarData(inicio), fim: formatarData(fim) },
    mensagem: temTreinos ? 'Relatório gerado com sucesso.' : 'Nenhum treino registrado nesta semana.',
    criterioRanking: 'Somente jogadores com pelo menos um treino na semana entram nos rankings; empatados são todos listados.',
    cargaMaximaSemanal: limite,
    totalTreinos,
    cargaTotal: arredondar(somaCargas || 0),
    porJogador,
    maiorCargaSemanal: temTreinos ? empatadosCom(porJogador[0].cargaSemanal) : [],
    menorCargaSemanal: temTreinos ? empatadosCom(porJogador[porJogador.length - 1].cargaSemanal) : [],
    jogadoresEmRisco: limite === null ? null : porJogador.filter((j) => j.emRisco).length,
    mediaPorTipo: consolidar(TIPOS, linhasTipo, 'tipo'),
    porPosicao: consolidar(POSICOES, linhasPosicao, 'posicao'),
    aviso: 'Indicador de risco exclusivamente didático; não é diagnóstico nem predição clínica de lesão.',
  };
}

module.exports = { gerarRelatorioSemanal };
