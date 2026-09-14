const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Executa as regras do express-validator declaradas na rota e, se houver
 * erro, encaminha um ApiError 400 com a primeira mensagem encontrada
 * (mantendo o formato de erro { error: "mensagem" } do contrato).
 */
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const primeiraMensagem = result.array({ onlyFirstError: true })[0].msg;
    return next(ApiError.badRequest(primeiraMensagem));
  }
  next();
};

module.exports = validate;
