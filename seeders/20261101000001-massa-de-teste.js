'use strict';
const { calcularCarga } = require('../src/services/calculoService');

const jogadores = [
  { nome: 'Carlos Silva', posicao: 'G' },
  { nome: 'Diego Santos', posicao: 'Z' },
  { nome: 'Eduardo Lima', posicao: 'Z' },
  { nome: 'Felipe Rocha', posicao: 'M' },
  { nome: 'Gustavo Alves', posicao: 'M' },
  { nome: 'Henrique Costa', posicao: 'A' },
];

// [codigo, jogadorId, data, tipo, duracaoMin, intensidade]
const treinos = [
  // Semana 05–11/10/2026
  ['TR-001', 1, '2026-10-05', 'T', 60, 6], ['TR-002', 1, '2026-10-07', 'E', 45, 5],
  ['TR-003', 2, '2026-10-05', 'F', 60, 8], ['TR-004', 2, '2026-10-08', 'F', 90, 9], ['TR-005', 2, '2026-10-10', 'T', 60, 7],
  ['TR-006', 3, '2026-10-06', 'E', 50, 4], ['TR-007', 3, '2026-10-09', 'T', 60, 5],
  ['TR-008', 4, '2026-10-05', 'F', 60, 8], ['TR-009', 4, '2026-10-07', 'F', 80, 9], ['TR-010', 4, '2026-10-11', 'E', 60, 6],
  ['TR-011', 5, '2026-10-06', 'T', 70, 6], ['TR-012', 6, '2026-10-08', 'F', 60, 7],
  // Semana 12–18/10/2026
  ['TR-013', 1, '2026-10-12', 'F', 60, 6], ['TR-014', 2, '2026-10-13', 'E', 60, 5],
  ['TR-015', 3, '2026-10-14', 'F', 70, 8], ['TR-016', 4, '2026-10-15', 'T', 60, 6],
  ['TR-017', 5, '2026-10-13', 'F', 90, 9], ['TR-018', 5, '2026-10-16', 'F', 80, 8],
  ['TR-019', 6, '2026-10-14', 'T', 60, 7], ['TR-020', 6, '2026-10-18', 'E', 45, 5],
];

module.exports = {
  async up(qi) {
    const now = new Date();
    await qi.bulkInsert('jogadores', jogadores.map((j) => ({ ...j, ativo: true, createdAt: now, updatedAt: now })));
    // IDs 1..6 em tabela recém-criada
    await qi.bulkInsert('treinos', treinos.map(([codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade]) => ({
      codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade,
      carga: calcularCarga(duracaoMin, intensidade, tipo), createdAt: now, updatedAt: now,
    })));
    await qi.bulkInsert('configuracoes', [{ cargaMaximaSemanal: 150, dataVigencia: '2026-10-01', createdAt: now, updatedAt: now }]);
  },
  async down(qi) {
    await qi.bulkDelete('treinos', null, {});
    await qi.bulkDelete('jogadores', null, {});
    await qi.bulkDelete('configuracoes', null, {});
  },
};
