/**
 * Envolve um controller assincrono para encaminhar rejeicoes de Promise
 * automaticamente para o middleware de erro (next(err)), evitando
 * try/catch repetido em cada controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
