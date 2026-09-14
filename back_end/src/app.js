const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const ApiError = require('./utils/ApiError');

const app = express();

// Permite que o front-end Angular (rodando em outra porta em desenvolvimento)
// consuma a API. Em producao, restrinja via CORS_ORIGIN no .env.
const origensPermitidas = (process.env.CORS_ORIGIN || 'http://localhost:4200')
  .split(',')
  .map((origem) => origem.trim());

app.use(
  cors({
    origin: origensPermitidas,
    credentials: true,
  })
);
app.use(helmet());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', apiRoutes);

// Qualquer rota nao mapeada retorna 404 no formato padrao do contrato
app.use((req, res, next) => {
  next(ApiError.notFound('Rota nao encontrada'));
});

app.use(errorHandler);

module.exports = app;
