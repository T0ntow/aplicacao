const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');
const ApiError = require('../utils/ApiError');

/**
 * Middleware central de tratamento de erros.
 * Sempre responde no formato { error: "mensagem" } exigido pelo contrato de API,
 * com o status HTTP apropriado (400/401/403/404/409/500).
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err instanceof UniqueConstraintError) {
    const campo = err.errors && err.errors[0] ? err.errors[0].path : 'campo';
    return res.status(409).json({ error: `Ja existe um registro com o mesmo valor para "${campo}"` });
  }

  if (err instanceof ForeignKeyConstraintError) {
    return res.status(409).json({
      error: 'Operacao viola uma restricao de integridade referencial (registro relacionado existente ou inexistente)',
    });
  }

  if (err instanceof ValidationError) {
    const mensagem = err.errors.map((e) => e.message).join('; ');
    return res.status(400).json({ error: mensagem || 'Dados invalidos' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON invalido no corpo da requisicao' });
  }

  console.error('Erro nao tratado:', err);
  return res.status(500).json({ error: 'Erro interno do servidor' });
};

module.exports = errorHandler;
