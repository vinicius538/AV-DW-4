const express = require('express');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');
const documento = require('./docs/openapi');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');

const app = express();
app.disable('x-powered-by');
app.use(express.json());

app.get('/', (req, res) => res.json({ mensagem: 'API de treinos no ar.', documentacao: '/api-docs' }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(documento));
app.use(routes);
app.use(rotaNaoEncontrada);
app.use(tratarErros);

module.exports = app;
