require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Conectado ao MySQL.');
    app.listen(PORT, () => console.log(`API em http://localhost:${PORT}  |  Swagger em /docs`));
  } catch (err) {
    // não imprime credenciais
    console.error('Falha ao conectar ao banco:', err.name);
    process.exit(1);
  }
})();
