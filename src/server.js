const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  try {
    await sequelize.authenticate(); // as tabelas são criadas pelas migrations, não por sync()
    console.log('Conexão com o MySQL estabelecida.');
  } catch (erro) {
    // A API sobe mesmo assim e responde 500 genérico até o banco voltar.
    console.error(`Falha ao conectar no MySQL (${erro.name}). Confira o arquivo .env.`);
  }
  app.listen(PORT, () => console.log(`API em http://localhost:${PORT} | Swagger em http://localhost:${PORT}/api-docs`));
}

iniciar();
