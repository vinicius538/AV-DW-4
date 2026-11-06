const { Configuracao } = require('../models');
const { AppError } = require('./erros');

async function consultarConfiguracao() {
  const c = await Configuracao.findOne({ order: [['id', 'DESC']] });
  if (!c) throw new AppError(404, 'Configuração ainda não cadastrada');
  return c;
}

// Mantém um único registro vigente: cria se não existir, senão atualiza.
async function salvarConfiguracao({ cargaMaximaSemanal, dataVigencia }) {
  if (cargaMaximaSemanal === undefined) throw new AppError(400, 'cargaMaximaSemanal é obrigatória');
  const atual = await Configuracao.findOne({ order: [['id', 'DESC']] });
  const dados = { cargaMaximaSemanal, dataVigencia: dataVigencia || null };
  return atual ? atual.update(dados) : Configuracao.create(dados);
}

module.exports = { consultarConfiguracao, salvarConfiguracao };
