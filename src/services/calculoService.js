const { AppError } = require('./erros');

const MULTIPLICADORES = { F: 1.5, T: 1.2, E: 1.0 };

/** carga = (duracaoMin / 10) × intensidade × multiplicador (arredondada a 2 casas) */
function calcularCarga(duracaoMin, intensidade, tipo) {
  if (!Number.isInteger(duracaoMin) || duracaoMin <= 0) throw new AppError(400, 'duracaoMin deve ser inteiro positivo');
  if (!Number.isInteger(intensidade) || intensidade < 1 || intensidade > 10) throw new AppError(400, 'intensidade deve ser inteira entre 1 e 10');
  const mult = MULTIPLICADORES[tipo];
  if (mult === undefined) throw new AppError(400, 'tipo deve ser F, T ou E');
  return Math.round((duracaoMin / 10) * intensidade * mult * 100) / 100;
}

/** Retorna { inicio, fim } (YYYY-MM-DD) da semana seg–dom que contém a data. */
function semanaDe(dataStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataStr || '')) throw new AppError(400, 'data inválida; use AAAA-MM-DD');
  const d = new Date(`${dataStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== dataStr) throw new AppError(400, 'data inválida; use AAAA-MM-DD');
  const diaSemana = (d.getUTCDay() + 6) % 7; // seg=0 ... dom=6
  const ini = new Date(d); ini.setUTCDate(d.getUTCDate() - diaSemana);
  const fim = new Date(ini); fim.setUTCDate(ini.getUTCDate() + 6);
  return { inicio: ini.toISOString().slice(0, 10), fim: fim.toISOString().slice(0, 10) };
}

module.exports = { calcularCarga, semanaDe, MULTIPLICADORES };
