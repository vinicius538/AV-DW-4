const { MULTIPLICADORES } = require('./constantes');

/**
 * Carga do treino = (duração em minutos / 10) x intensidade x multiplicador.
 * Ex.: físico, 60 min, intensidade 8 => (60 / 10) x 8 x 1,5 = 72 pontos.
 */
function calcularCarga(duracaoMin, intensidade, tipo) {
  const carga = (duracaoMin / 10) * intensidade * MULTIPLICADORES[tipo];
  return Math.round(carga * 100) / 100; // 2 casas, como a coluna DECIMAL(10,2)
}

module.exports = { calcularCarga };
