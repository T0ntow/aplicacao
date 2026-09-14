const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const { Usuario } = require('../models');

/**
 * Exige um JWT valido no header Authorization: Bearer <token>.
 * Popula req.usuario com { id, nome, email, perfil }.
 */
const autenticar = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw ApiError.unauthorized('Token nao informado');
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      throw ApiError.unauthorized('Token invalido ou expirado');
    }

    const usuario = await Usuario.findByPk(payload.id);
    if (!usuario) {
      throw ApiError.unauthorized('Usuario nao encontrado');
    }

    req.usuario = {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
    };

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Restringe o acesso a rota aos perfis informados.
 * Uso: autorizar('admin') ou autorizar('admin', 'servidor')
 */
const autorizar = (...perfisPermitidos) => (req, res, next) => {
  if (!req.usuario) {
    return next(ApiError.unauthorized());
  }
  if (!perfisPermitidos.includes(req.usuario.perfil)) {
    return next(ApiError.forbidden('Perfil sem permissao para esta operacao'));
  }
  next();
};

module.exports = { autenticar, autorizar };
