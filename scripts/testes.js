// Roda os testes obrigatórios contra a API em execução e grava evidencias.md
// Uso: node scripts/testes.js [baseUrl]
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:3000';
const out = ['# Evidências de teste (requisições e respostas reais)\n'];
let falhas = 0;

async function req(titulo, metodo, url, body, esperado) {
  const r = await fetch(BASE + url, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const dados = await r.json().catch(() => null);
  const ok = r.status === esperado;
  if (!ok) falhas++;
  out.push(`## ${ok ? '✅' : '❌'} ${titulo}\n\`${metodo} ${url}\`${body ? `\n\n\`\`\`json\n${JSON.stringify(body)}\n\`\`\`` : ''}\n\nStatus **${r.status}** (esperado ${esperado})\n\n\`\`\`json\n${JSON.stringify(dados, null, 2).slice(0, 1800)}\n\`\`\`\n`);
  return dados;
}

(async () => {
  const cfg = await req('Consultar configuração', 'GET', '/configuracao', null, 200);

  // 1. Cálculo manual: físico, 60 min, intensidade 8 => 72
  const t = await req('Cálculo de carga (esperado 72 = 60/10 × 8 × 1,5)', 'POST', '/treinos', { codigo: 'TESTE-72', jogadorId: 1, dataTreino: '2026-11-02', tipo: 'F', duracaoMin: 60, intensidade: 8 }, 201);
  if (Number(t.carga) !== 72) { falhas++; out.push('❌ carga != 72\n'); }

  // 2. Validações
  await req('Código duplicado', 'POST', '/treinos', { codigo: 'TESTE-72', jogadorId: 1, dataTreino: '2026-11-02', tipo: 'F', duracaoMin: 60, intensidade: 8 }, 409);
  await req('Intensidade inválida (11)', 'POST', '/treinos', { codigo: 'TESTE-X1', jogadorId: 1, dataTreino: '2026-11-02', tipo: 'F', duracaoMin: 60, intensidade: 11 }, 400);
  await req('Intensidade inválida (0)', 'POST', '/treinos', { codigo: 'TESTE-X2', jogadorId: 1, dataTreino: '2026-11-02', tipo: 'F', duracaoMin: 60, intensidade: 0 }, 400);
  await req('Duração não positiva', 'POST', '/treinos', { codigo: 'TESTE-X3', jogadorId: 1, dataTreino: '2026-11-02', tipo: 'T', duracaoMin: 0, intensidade: 5 }, 400);
  await req('Tipo inválido', 'POST', '/treinos', { codigo: 'TESTE-X4', jogadorId: 1, dataTreino: '2026-11-02', tipo: 'Z', duracaoMin: 30, intensidade: 5 }, 400);
  await req('Posição inválida ao cadastrar jogador', 'POST', '/jogadores', { nome: 'Teste', posicao: 'X' }, 400);

  // 3. Atleta inexistente / inativo
  await req('Treino para atleta inexistente', 'POST', '/treinos', { codigo: 'TESTE-X5', jogadorId: 9999, dataTreino: '2026-11-02', tipo: 'E', duracaoMin: 30, intensidade: 5 }, 404);
  const novo = await req('Cadastrar atleta temporário', 'POST', '/jogadores', { nome: 'Atleta Temporário', posicao: 'A' }, 201);
  await req('Desativar atleta (PATCH)', 'PATCH', `/jogadores/${novo.id}/desativar`, null, 200);
  await req('Treino para atleta inativo', 'POST', '/treinos', { codigo: 'TESTE-X6', jogadorId: novo.id, dataTreino: '2026-11-02', tipo: 'E', duracaoMin: 30, intensidade: 5 }, 409);
  await req('Histórico preservado: atleta inativo continua consultável', 'GET', `/jogadores/${novo.id}`, null, 200);

  // 4. Exclusão
  await req('Excluir treino por código', 'DELETE', '/treinos/TESTE-72', null, 200);
  await req('Excluir treino inexistente', 'DELETE', '/treinos/NAO-EXISTE', null, 404);

  // 5. Filtros
  await req('Filtrar treinos: tipo F, posição M, período 05–11/10', 'GET', '/treinos?tipo=F&posicao=M&dataInicio=2026-10-05&dataFim=2026-10-11', null, 200);
  await req('Treinos do atleta 2', 'GET', '/treinos/jogador/2', null, 200);

  // 6. Relatórios: duas semanas + semana vazia + data inválida
  await req('Relatório semana 05–11/10 (usando data de quarta, 2026-10-07)', 'GET', '/relatorios/semanal?data=2026-10-07', null, 200);
  await req('Relatório semana 12–18/10', 'GET', '/relatorios/semanal?data=2026-10-12', null, 200);
  await req('Relatório de semana SEM treinos', 'GET', '/relatorios/semanal?data=2026-09-01', null, 200);
  await req('Relatório com data inválida', 'GET', '/relatorios/semanal?data=abc', null, 400);

  // 7. Empate no limite: limite == carga do maior => ninguém acima do limite (estritamente maior)
  await req('Ajustar limite = 243.9 (igual à carga de Diego)', 'PUT', '/configuracao', { cargaMaximaSemanal: 243.9, dataVigencia: '2026-10-01' }, 200);
  const rel = await req('Empate no limite: carga == limite NÃO sinaliza risco (0 atletas em risco)', 'GET', '/relatorios/semanal?data=2026-10-05', null, 200);
  if (rel.jogadoresEmRisco !== 0) { falhas++; out.push('❌ esperado 0 em risco no empate\n'); }
  await req('Restaurar limite 150', 'PUT', '/configuracao', { cargaMaximaSemanal: 150, dataVigencia: '2026-10-01' }, 200);

  // 8. Falhas sem vazar detalhes
  await req('Rota inexistente', 'GET', '/xyz', null, 404);
  const r = await fetch(BASE + '/jogadores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{quebrado' });
  const txt = await r.text();
  if (r.status !== 400) falhas++;
  out.push(`## ${r.status === 400 ? '✅' : '❌'} JSON malformado\nStatus **${r.status}**\n\n\`\`\`json\n${txt}\n\`\`\`\n`);

  out.push(`\n---\n**Resultado: ${falhas === 0 ? 'todos os testes passaram' : falhas + ' falha(s)'}**`);
  fs.writeFileSync('evidencias.md', out.join('\n'));
  console.log(falhas === 0 ? 'TODOS OS TESTES PASSARAM' : `${falhas} FALHA(S)`);
})();
