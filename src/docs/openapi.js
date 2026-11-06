const json = (schema) => ({ 'application/json': { schema } });
const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
const err = (d) => ({ description: d, content: json(ref('Erro')) });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };

module.exports = {
  openapi: '3.0.3',
  info: { title: 'API de Treinos Esportivos', version: '1.0.0', description: 'Carga de treino e indicador DIDÁTICO de risco de sobrecarga (não é diagnóstico clínico).' },
  tags: [{ name: 'Jogadores' }, { name: 'Configuração' }, { name: 'Treinos' }, { name: 'Relatórios' }],
  components: {
    schemas: {
      Erro: { type: 'object', properties: { erro: { type: 'string' }, detalhes: { type: 'array', items: { type: 'string' } } } },
      JogadorInput: { type: 'object', required: ['nome', 'posicao'], properties: { nome: { type: 'string', example: 'Carlos Silva' }, posicao: { type: 'string', enum: ['G', 'Z', 'M', 'A'] }, ativo: { type: 'boolean' } } },
      TreinoInput: { type: 'object', required: ['codigo', 'jogadorId', 'dataTreino', 'tipo', 'duracaoMin', 'intensidade'], properties: { codigo: { type: 'string', example: 'TR-100' }, jogadorId: { type: 'integer', example: 1 }, dataTreino: { type: 'string', format: 'date', example: '2026-10-05' }, tipo: { type: 'string', enum: ['F', 'T', 'E'] }, duracaoMin: { type: 'integer', example: 60 }, intensidade: { type: 'integer', minimum: 1, maximum: 10, example: 8 } } },
      ConfigInput: { type: 'object', required: ['cargaMaximaSemanal'], properties: { cargaMaximaSemanal: { type: 'number', example: 200 }, dataVigencia: { type: 'string', format: 'date' } } },
    },
  },
  paths: {
    '/jogadores': {
      post: { tags: ['Jogadores'], summary: 'Cadastrar atleta', requestBody: { required: true, content: json(ref('JogadorInput')) }, responses: { 201: { description: 'Criado' }, 400: err('Dados inválidos') } },
      get: { tags: ['Jogadores'], summary: 'Listar atletas', parameters: [{ name: 'posicao', in: 'query', schema: { type: 'string', enum: ['G', 'Z', 'M', 'A'] } }, { name: 'ativo', in: 'query', schema: { type: 'boolean' } }], responses: { 200: { description: 'OK' } } },
    },
    '/jogadores/{id}': {
      get: { tags: ['Jogadores'], summary: 'Consultar atleta', parameters: [idParam], responses: { 200: { description: 'OK' }, 404: err('Não encontrado') } },
      put: { tags: ['Jogadores'], summary: 'Atualizar atleta', parameters: [idParam], requestBody: { required: true, content: json(ref('JogadorInput')) }, responses: { 200: { description: 'OK' }, 400: err('Dados inválidos'), 404: err('Não encontrado') } },
    },
    '/jogadores/{id}/desativar': { patch: { tags: ['Jogadores'], summary: 'Desativar atleta (preserva histórico)', parameters: [idParam], responses: { 200: { description: 'OK' }, 404: err('Não encontrado') } } },
    '/configuracao': {
      get: { tags: ['Configuração'], summary: 'Consultar limite semanal', responses: { 200: { description: 'OK' }, 404: err('Não cadastrada') } },
      put: { tags: ['Configuração'], summary: 'Cadastrar/atualizar limite semanal', requestBody: { required: true, content: json(ref('ConfigInput')) }, responses: { 200: { description: 'OK' }, 400: err('Dados inválidos') } },
    },
    '/treinos': {
      post: { tags: ['Treinos'], summary: 'Registrar sessão (carga calculada automaticamente)', requestBody: { required: true, content: json(ref('TreinoInput')) }, responses: { 201: { description: 'Criado' }, 400: err('Validação'), 404: err('Jogador inexistente'), 409: err('Código duplicado ou jogador inativo') } },
      get: { tags: ['Treinos'], summary: 'Listar/filtrar sessões', parameters: [{ name: 'jogadorId', in: 'query', schema: { type: 'integer' } }, { name: 'tipo', in: 'query', schema: { type: 'string', enum: ['F', 'T', 'E'] } }, { name: 'posicao', in: 'query', schema: { type: 'string', enum: ['G', 'Z', 'M', 'A'] } }, { name: 'dataInicio', in: 'query', schema: { type: 'string', format: 'date' } }, { name: 'dataFim', in: 'query', schema: { type: 'string', format: 'date' } }], responses: { 200: { description: 'OK' } } },
    },
    '/treinos/jogador/{id}': { get: { tags: ['Treinos'], summary: 'Treinos do atleta', parameters: [idParam, { name: 'tipo', in: 'query', schema: { type: 'string' } }, { name: 'dataInicio', in: 'query', schema: { type: 'string', format: 'date' } }, { name: 'dataFim', in: 'query', schema: { type: 'string', format: 'date' } }], responses: { 200: { description: 'OK' }, 404: err('Jogador não encontrado') } } },
    '/treinos/{codigo}': { delete: { tags: ['Treinos'], summary: 'Excluir sessão pelo código', parameters: [{ name: 'codigo', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Excluído' }, 404: err('Não encontrado') } } },
    '/relatorios/semanal': { get: { tags: ['Relatórios'], summary: 'Relatório semanal (seg–dom da semana que contém a data)', parameters: [{ name: 'data', in: 'query', required: true, schema: { type: 'string', format: 'date', example: '2026-10-05' } }], responses: { 200: { description: 'OK' }, 400: err('Data inválida'), 404: err('Sem configuração') } } },
  },
};
