const { Configuracao } = require('../models');
const AppError = require('../utils/AppError');
const { lerData, exigirCorpo } = require('../utils/validacao');

// O sistema mantém um único registro de configuração (o limite em vigor).
async function obterConfiguracao() {
  return Configuracao.findOne({ order: [['id', 'ASC']] });
}

async function consultarConfiguracao() {
  const configuracao = await obterConfiguracao();
  if (!configuracao) throw new AppError(404, 'Limite semanal ainda não configurado.');
  return configuracao;
}

async function salvarConfiguracao(corpo) {
  const { cargaMaximaSemanal, dataVigencia } = exigirCorpo(corpo);
  if (!Number.isFinite(cargaMaximaSemanal) || cargaMaximaSemanal <= 0
      || cargaMaximaSemanal > 99999999) {
    throw new AppError(400, 'cargaMaximaSemanal deve ser um número maior que zero.');
  }
  const dados = { cargaMaximaSemanal };
  if (dataVigencia !== undefined) {
    dados.dataVigencia = dataVigencia === null ? null : lerData(dataVigencia, 'dataVigencia');
  }

  const atual = await obterConfiguracao();
  if (atual) return { criada: false, configuracao: await atual.update(dados) };
  return { criada: true, configuracao: await Configuracao.create(dados) };
}

module.exports = { obterConfiguracao, consultarConfiguracao, salvarConfiguracao };
