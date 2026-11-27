// Documento OpenAPI 3 exibido pelo Swagger UI em /api-docs.
const resposta = (...codigos) => {
  const textos = {
    200: 'Sucesso', 201: 'Criado', 400: 'Dados inválidos', 404: 'Não encontrado', 409: 'Conflito', 500: 'Erro interno',
  };
  return Object.fromEntries([...codigos, 500].map((c) => [c, { description: textos[c] }]));
};
const corpo = (properties, required, example) => ({
  required: true,
  content: { 'application/json': { schema: { type: 'object', properties, required }, example } },
});
const noCaminho = (name, type, example) => ({ name, in: 'path', required: true, schema: { type }, example });
const naQuery = (name, schema, required = false) => ({ name, in: 'query', required, schema });

const texto = { type: 'string' };
const inteiro = { type: 'integer' };
const data = { type: 'string', format: 'date' };
const posicao = { type: 'string', enum: ['G', 'Z', 'M', 'A'] };
const tipo = { type: 'string', enum: ['F', 'T', 'E'] };
const filtros = [naQuery('tipo', tipo), naQuery('dataInicio', data), naQuery('dataFim', data)];

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'API de Treinos Esportivos',
    version: '1.0.0',
    description: 'Carga semanal e indicador DIDÁTICO de risco de sobrecarga (não é avaliação clínica).',
  },
  tags: [{ name: 'Jogadores' }, { name: 'Configuração' }, { name: 'Treinos' }, { name: 'Relatórios' }],
  paths: {
    '/jogadores': {
      post: {
        tags: ['Jogadores'], summary: 'Cadastrar atleta', responses: resposta(201, 400),
        requestBody: corpo({ nome: texto, posicao }, ['nome', 'posicao'], { nome: 'Carlos Lima', posicao: 'M' }),
      },
      get: { tags: ['Jogadores'], summary: 'Listar atletas', responses: resposta(200) },
    },
    '/jogadores/{id}': {
      get: {
        tags: ['Jogadores'], summary: 'Consultar atleta', parameters: [noCaminho('id', 'integer', 1)], responses: resposta(200, 400, 404),
      },
      put: {
        tags: ['Jogadores'], summary: 'Atualizar atleta', parameters: [noCaminho('id', 'integer', 1)], responses: resposta(200, 400, 404),
        requestBody: corpo({ nome: texto, posicao, ativo: { type: 'boolean' } }, undefined, { nome: 'Marcos A. Silva' }),
      },
    },
    '/jogadores/{id}/desativar': {
      patch: {
        tags: ['Jogadores'], summary: 'Desativar atleta (mantém o histórico)', parameters: [noCaminho('id', 'integer', 2)], responses: resposta(200, 400, 404),
      },
    },
    '/configuracao': {
      get: { tags: ['Configuração'], summary: 'Consultar limite semanal', responses: resposta(200, 404) },
      put: {
        tags: ['Configuração'], summary: 'Cadastrar ou atualizar limite semanal', responses: resposta(200, 201, 400),
        requestBody: corpo({ cargaMaximaSemanal: { type: 'number' }, dataVigencia: data }, ['cargaMaximaSemanal'], { cargaMaximaSemanal: 200, dataVigencia: '2026-10-01' }),
      },
    },
    '/treinos': {
      post: {
        tags: ['Treinos'], summary: 'Registrar sessão (a carga é calculada pela API)', responses: resposta(201, 400, 404, 409),
        requestBody: corpo(
          { codigo: texto, jogadorId: inteiro, dataTreino: data, tipo, duracaoMin: inteiro, intensidade: inteiro },
          ['codigo', 'jogadorId', 'dataTreino', 'tipo', 'duracaoMin', 'intensidade'],
          { codigo: 'TR100', jogadorId: 1, dataTreino: '2026-10-20', tipo: 'F', duracaoMin: 60, intensidade: 8 },
        ),
      },
      get: {
        tags: ['Treinos'], summary: 'Listar e filtrar sessões', parameters: [naQuery('jogadorId', inteiro), ...filtros], responses: resposta(200, 400),
      },
    },
    '/treinos/jogador/{id}': {
      get: {
        tags: ['Treinos'], summary: 'Treinos do atleta', parameters: [noCaminho('id', 'integer', 4), ...filtros], responses: resposta(200, 400, 404),
      },
    },
    '/treinos/{codigo}': {
      delete: {
        tags: ['Treinos'], summary: 'Excluir sessão pelo código', parameters: [noCaminho('codigo', 'string', 'TR100')], responses: resposta(200, 404),
      },
    },
    '/relatorios/semanal': {
      get: {
        tags: ['Relatórios'], summary: 'Consolidar a semana (segunda a domingo) que contém a data',
        parameters: [{ ...naQuery('data', data, true), example: '2026-10-05' }], responses: resposta(200, 400),
      },
    },
  },
};
