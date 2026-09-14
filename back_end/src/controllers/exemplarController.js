const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Exemplar, Livro, Distribuicao } = require('../models');

const listarPorLivro = asyncHandler(async (req, res) => {
  const livro = await Livro.findByPk(req.params.livroId);
  if (!livro) throw ApiError.notFound('Livro nao encontrado');

  const { rows, count } = await Exemplar.findAndCountAll({
    where: { livroId: livro.id },
    order: [['id', 'ASC']],
  });
  res.json({ data: rows, total: count });
});

const criarPorLivro = asyncHandler(async (req, res) => {
  const livro = await Livro.findByPk(req.params.livroId);
  if (!livro) throw ApiError.notFound('Livro nao encontrado');

  const { codigoPatrimonial, estadoFisico } = req.body;
  const exemplar = await Exemplar.create({
    livroId: livro.id,
    codigoPatrimonial,
    estadoFisico: estadoFisico || 'novo',
    status: 'disponivel',
  });
  res.status(201).json(exemplar);
});

const obter = asyncHandler(async (req, res) => {
  const exemplar = await Exemplar.findByPk(req.params.id, { include: [{ model: Livro, as: 'livro' }] });
  if (!exemplar) throw ApiError.notFound('Exemplar nao encontrado');
  res.json(exemplar);
});

const atualizar = asyncHandler(async (req, res) => {
  const exemplar = await Exemplar.findByPk(req.params.id);
  if (!exemplar) throw ApiError.notFound('Exemplar nao encontrado');

  const { estadoFisico, status } = req.body;
  if (estadoFisico !== undefined) exemplar.estadoFisico = estadoFisico;
  if (status !== undefined) exemplar.status = status;
  await exemplar.save();

  res.json(exemplar);
});

const remover = asyncHandler(async (req, res) => {
  const exemplar = await Exemplar.findByPk(req.params.id);
  if (!exemplar) throw ApiError.notFound('Exemplar nao encontrado');

  // Qualquer distribuicao (mesmo ja devolvida) referencia este exemplar por FK
  // (ON DELETE RESTRICT), e precisa ser preservada para manter a rastreabilidade
  // do acervo — um dos objetivos centrais do sistema. Por isso, um exemplar com
  // historico de emprestimo nao pode ser excluido, apenas dado como baixado.
  const possuiHistorico = await Distribuicao.findOne({ where: { exemplarId: exemplar.id } });
  if (possuiHistorico) {
    throw ApiError.conflict(
      'Este exemplar ja possui historico de distribuicao/devolucao e nao pode ser excluido, para preservar a rastreabilidade do acervo. Marque-o como "baixado" em vez de excluir.'
    );
  }

  await exemplar.destroy();
  res.status(204).send();
});

module.exports = { listarPorLivro, criarPorLivro, obter, atualizar, remover };
