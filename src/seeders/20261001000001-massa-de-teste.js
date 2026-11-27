'use strict';

const { calcularCarga } = require('../utils/carga');

// 8 atletas (2 por posição). O João está desativado, mas mantém o histórico.
const jogadores = [
  [1, 'Marcos Silva', 'G', true],
  [2, 'Rafael Costa', 'G', true],
  [3, 'Diego Souza', 'Z', true],
  [4, 'Lucas Pereira', 'Z', true],
  [5, 'Bruno Oliveira', 'M', true],
  [6, 'André Santos', 'M', true],
  [7, 'Pedro Almeida', 'A', true],
  [8, 'João Ferreira', 'A', false],
];

// [jogadorId, data, tipo, duracaoMin, intensidade]
const treinos = [
  // Semana 1: 05/10/2026 a 11/10/2026
  [4, '2026-10-05', 'F', 60, 8], // TR001: exemplo do enunciado = 72 pontos
  [1, '2026-10-05', 'T', 60, 6],
  [1, '2026-10-07', 'E', 50, 5],
  [2, '2026-10-06', 'F', 40, 6],
  [2, '2026-10-08', 'T', 60, 5],
  [3, '2026-10-05', 'F', 90, 8],
  [3, '2026-10-09', 'F', 80, 9],
  [4, '2026-10-07', 'T', 50, 8],
  [4, '2026-10-11', 'E', 100, 8], // Lucas fecha exatamente 200 (empate, sem risco)
  [5, '2026-10-05', 'F', 90, 9],
  [5, '2026-10-07', 'T', 80, 8],
  [5, '2026-10-10', 'F', 60, 7],
  [6, '2026-10-06', 'E', 60, 6],
  [6, '2026-10-09', 'T', 70, 7],
  [7, '2026-10-05', 'F', 70, 8],
  [7, '2026-10-08', 'T', 60, 7],
  [7, '2026-10-10', 'E', 45, 6],
  [8, '2026-10-06', 'F', 60, 8],
  [8, '2026-10-08', 'T', 60, 6],
  // Semana 2: 12/10/2026 a 18/10/2026 (com empate na maior e na menor carga)
  [1, '2026-10-12', 'T', 60, 5],
  [3, '2026-10-13', 'E', 60, 5],
  [3, '2026-10-15', 'F', 50, 6],
  [4, '2026-10-12', 'F', 80, 10],
  [4, '2026-10-16', 'T', 90, 9],
  [5, '2026-10-14', 'F', 60, 6],
  [6, '2026-10-15', 'E', 60, 6],
  [7, '2026-10-13', 'F', 80, 10],
  [7, '2026-10-17', 'T', 90, 9],
];

module.exports = {
  async up(queryInterface) {
    const agora = new Date();
    const datas = { createdAt: agora, updatedAt: agora };

    await queryInterface.bulkInsert('jogadores', jogadores.map(
      ([id, nome, posicao, ativo]) => ({ id, nome, posicao, ativo, ...datas }),
    ));
    await queryInterface.bulkInsert('treinos', treinos.map(
      ([jogadorId, data, tipo, duracaoMin, intensidade], i) => ({
        codigo: `TR${String(i + 1).padStart(3, '0')}`,
        jogadorId,
        dataTreino: new Date(`${data}T00:00:00Z`),
        tipo,
        duracaoMin,
        intensidade,
        carga: calcularCarga(duracaoMin, intensidade, tipo),
        ...datas,
      }),
    ));
    await queryInterface.bulkInsert('configuracoes', [{
      id: 1,
      cargaMaximaSemanal: 200,
      dataVigencia: new Date('2026-10-01T00:00:00Z'),
      ...datas,
    }]);
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('treinos', null, {});
    await queryInterface.bulkDelete('jogadores', null, {});
    await queryInterface.bulkDelete('configuracoes', null, {});
  },
};
