const express = require('express');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');
const openapi = require('./docs/openapi');

const app = express();
app.use(express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use(routes);
app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));
// JSON malformado e demais erros não tratados
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido' });
  console.error('[ERRO]', err.name);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

module.exports = app;
