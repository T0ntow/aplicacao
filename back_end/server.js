require('dotenv').config();

const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  try {
    await sequelize.authenticate();
    console.log('Conexao com o banco de dados MySQL estabelecida com sucesso.');

    // Em desenvolvimento, sync() mantem o schema alinhado aos models sem
    // precisar de migrations manuais. Em producao, prefira migrations dedicadas.
    await sequelize.sync();
    console.log('Sincronizacao dos models concluida.');
  } catch (err) {
    console.error('Nao foi possivel conectar ao banco de dados MySQL:', err.message);
    console.error('O servidor HTTP sera iniciado mesmo assim, mas as rotas que acessam o banco irao falhar ate a conexao ser restabelecida.');
  }

  app.listen(PORT, () => {
    console.log(`API rodando em http://localhost:${PORT}`);
  });
}

iniciar();

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
