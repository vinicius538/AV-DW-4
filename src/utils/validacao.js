const AppError = require('./AppError');

// Aceita somente "AAAA-MM-DD" que exista no calendário (rejeita 2026-02-30).
function lerData(valor, campo) {
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const data = new Date(`${valor}T00:00:00Z`);
    if (!Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor) return data;
  }
  throw new AppError(400, `${campo} deve ser uma data válida no formato AAAA-MM-DD.`);
}

// Ids vindos da URL chegam como texto.
function lerId(valor, campo = 'id') {
  if (/^[1-9]\d{0,8}$/.test(String(valor))) return Number(valor);
  throw new AppError(400, `${campo} deve ser um número inteiro positivo.`);
}

function exigirCorpo(corpo) {
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new AppError(400, 'Envie um objeto JSON no corpo da requisição.');
  }
  return corpo;
}

// Intervalo da semana (segunda 00:00:00 a domingo 23:59:59) que contém a data.
function intervaloSemana(data) {
  const diasDesdeSegunda = (data.getUTCDay() + 6) % 7;
  const inicio = new Date(data);
  inicio.setUTCDate(inicio.getUTCDate() - diasDesdeSegunda);
  const fim = new Date(inicio);
  fim.setUTCDate(fim.getUTCDate() + 6);
  fim.setUTCHours(23, 59, 59, 0);
  return { inicio, fim };
}

const formatarData = (data) => (data ? new Date(data).toISOString().slice(0, 10) : null);

module.exports = { lerData, lerId, exigirCorpo, intervaloSemana, formatarData };
