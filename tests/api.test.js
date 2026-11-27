// Testes de integração em um banco SEPARADO (DB_NAME_TEST), que é recriado a cada execução.
// O banco de desenvolvimento não é alterado.
process.env.NODE_ENV = 'test';
require('dotenv').config({ quiet: true });
const { execSync } = require('child_process');
const test = require('node:test');
const assert = require('node:assert/strict');

if (!process.env.DB_NAME_TEST || process.env.DB_NAME_TEST === process.env.DB_NAME) {
  console.error('Defina DB_NAME_TEST no .env com um nome diferente de DB_NAME.');
  process.exit(1);
}
const cli = (comando) => execSync(`npx sequelize-cli ${comando}`, { stdio: 'pipe', env: process.env });
try { cli('db:drop'); } catch { /* ainda não existia */ }
['db:create', 'db:migrate', 'db:seed:all'].forEach(cli);

const app = require('../src/app');
const { sequelize } = require('../src/models');
const { calcularCarga } = require('../src/utils/carga');

let servidor;
let url;

async function chamar(metodo, caminho, corpo) {
  const r = await fetch(url + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: typeof corpo === 'string' ? corpo : corpo && JSON.stringify(corpo),
  });
  return { status: r.status, body: await r.json() };
}

const treino = (extra) => ({
  codigo: 'NOVO1', jogadorId: 1, dataTreino: '2026-11-02', tipo: 'F', duracaoMin: 60, intensidade: 8, ...extra,
});

test.before(async () => {
  servidor = app.listen(0);
  await new Promise((ok) => servidor.once('listening', ok));
  url = `http://localhost:${servidor.address().port}`;
});
test.after(async () => {
  servidor.close();
  await sequelize.close().catch(() => {});
});

test('calcularCarga aplica os multiplicadores', () => {
  assert.equal(calcularCarga(60, 8, 'F'), 72);
  assert.equal(calcularCarga(60, 8, 'T'), 57.6);
  assert.equal(calcularCarga(60, 8, 'E'), 48);
});

test('massa de teste: 8 atletas, 4 posições, 28 treinos', async () => {
  const j = await chamar('GET', '/jogadores');
  const t = await chamar('GET', '/treinos');
  assert.equal(j.body.length, 8);
  assert.equal(new Set(j.body.map((x) => x.posicao)).size, 4);
  assert.equal(t.body.length, 28);
  assert.ok(t.body[0].jogador.nome);
});

test('relatório da semana 1', async () => {
  const { status, body } = await chamar('GET', '/relatorios/semanal?data=2026-10-05');
  assert.equal(status, 200);
  assert.deepEqual(body.semana, { inicio: '2026-10-05', fim: '2026-10-11' });
  assert.equal(body.totalTreinos, 19);
  assert.equal(body.jogadoresEmRisco, 2);
  assert.equal(body.maiorCargaSemanal[0].nome, 'Bruno Oliveira');
  assert.equal(body.maiorCargaSemanal[0].cargaSemanal, 261.3);
  assert.equal(body.menorCargaSemanal[0].nome, 'Marcos Silva');
  const lucas = body.porJogador.find((j) => j.nome === 'Lucas Pereira');
  assert.equal(lucas.cargaSemanal, 200);
  assert.equal(lucas.emRisco, false); // empate com o limite
});

test('qualquer dia da semana (inclusive domingo) gera o mesmo relatório', async () => {
  const a = await chamar('GET', '/relatorios/semanal?data=2026-10-05');
  const b = await chamar('GET', '/relatorios/semanal?data=2026-10-11');
  assert.deepEqual(a.body, b.body);
});

test('semana 2 trata empates; semana 3 vazia', async () => {
  const s2 = (await chamar('GET', '/relatorios/semanal?data=2026-10-14')).body;
  assert.equal(s2.totalTreinos, 9);
  assert.deepEqual(s2.maiorCargaSemanal.map((j) => j.nome), ['Lucas Pereira', 'Pedro Almeida']);
  assert.deepEqual(s2.menorCargaSemanal.map((j) => j.nome), ['André Santos', 'Marcos Silva']);
  const s3 = (await chamar('GET', '/relatorios/semanal?data=2026-10-19')).body;
  assert.equal(s3.totalTreinos, 0);
  assert.deepEqual(s3.maiorCargaSemanal, []);
  assert.equal(s3.mediaPorTipo[0].cargaMedia, null);
});

test('filtros por atleta, tipo e período', async () => {
  const r = await chamar('GET', '/treinos?jogadorId=4&tipo=F&dataInicio=2026-10-05&dataFim=2026-10-11');
  assert.deepEqual(r.body.map((t) => t.codigo), ['TR001']);
  assert.equal(r.body[0].carga, 72);
  assert.equal((await chamar('GET', '/treinos/jogador/4')).body.length, 5);
  assert.equal((await chamar('GET', '/treinos/jogador/999')).status, 404);
  assert.equal((await chamar('GET', '/treinos?tipo=X')).status, 400);
});

test('registrar, duplicar e excluir treino', async () => {
  const novo = await chamar('POST', '/treinos', treino({ carga: 9999 }));
  assert.equal(novo.status, 201);
  assert.equal(novo.body.carga, 72);
  assert.equal(novo.body.dataTreino, '2026-11-02');
  assert.equal((await chamar('POST', '/treinos', treino())).status, 409);
  assert.equal((await chamar('DELETE', '/treinos/NOVO1')).status, 200);
  assert.equal((await chamar('DELETE', '/treinos/NOVO1')).status, 404);
});

test('rejeita entradas inválidas', async () => {
  for (const extra of [
    { intensidade: 0 }, { intensidade: 11 }, { intensidade: 5.5 }, { intensidade: '8' },
    { duracaoMin: 0 }, { duracaoMin: -10 }, { tipo: 'X' }, { dataTreino: '2026-02-30' }, { codigo: 'a b' },
  ]) {
    const r = await chamar('POST', '/treinos', treino(extra));
    assert.equal(r.status, 400, JSON.stringify(extra));
  }
  assert.equal((await chamar('POST', '/treinos', '{ruim')).status, 400);
  assert.equal((await chamar('POST', '/jogadores', { nome: 'X Y', posicao: 'Q' })).status, 400);
  assert.equal((await chamar('POST', '/jogadores', {})).status, 400);
  assert.equal((await chamar('GET', '/jogadores/abc')).status, 400);
  assert.equal((await chamar('GET', '/relatorios/semanal')).status, 400);
});

test('atleta inexistente ou inativo não recebe treino', async () => {
  assert.equal((await chamar('POST', '/treinos', treino({ jogadorId: 999 }))).status, 404);
  assert.equal((await chamar('POST', '/treinos', treino({ jogadorId: 8 }))).status, 409);
});

test('cadastrar, atualizar e desativar jogador sem apagar histórico', async () => {
  const novo = await chamar('POST', '/jogadores', { nome: 'Carlos Lima', posicao: 'M' });
  assert.equal(novo.status, 201);
  const id = novo.body.id;
  assert.equal((await chamar('PUT', `/jogadores/${id}`, { posicao: 'A' })).body.posicao, 'A');
  assert.equal((await chamar('PATCH', `/jogadores/${id}/desativar`)).body.ativo, false);
  await chamar('PATCH', '/jogadores/4/desativar');
  assert.equal((await chamar('GET', '/treinos/jogador/4')).body.length, 5);
});

test('configuração do limite', async () => {
  assert.equal((await chamar('PUT', '/configuracao', { cargaMaximaSemanal: 0 })).status, 400);
  assert.equal((await chamar('PUT', '/configuracao', { cargaMaximaSemanal: 199.99 })).status, 200);
  assert.equal((await chamar('GET', '/configuracao')).body.cargaMaximaSemanal, 199.99);
  const r = await chamar('GET', '/relatorios/semanal?data=2026-10-05');
  assert.equal(r.body.jogadoresEmRisco, 3);
});

test('falha de banco devolve 500 genérico (deve ser o último teste)', async () => {
  await sequelize.close();
  const r = await chamar('GET', '/jogadores');
  assert.equal(r.status, 500);
  assert.deepEqual(r.body, { erro: 'Erro interno do servidor.' });
});
