const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { AnoSerie, Turma, Livro } = require('../models');

const listar = asyncHandler(async (req, res) => {
  const { rows, count } = await AnoSerie.findAndCountAll({ order: [['ordem', 'ASC'], ['nome', 'ASC']] });
  res.json({ data: rows, total: count });
});

const obter = asyncHandler(async (req, res) => {
  const anoSerie = await AnoSerie.findByPk(req.params.id);
  if (!anoSerie) throw ApiError.notFound('Ano/serie nao encontrado');
  res.json(anoSerie);
});

const criar = asyncHandler(async (req, res) => {
  const { nome, ordem } = req.body;
  const anoSerie = await AnoSerie.create({ nome, ordem: ordem ?? 0 });
  res.status(201).json(anoSerie);
});

const atualizar = asyncHandler(async (req, res) => {
  const anoSerie = await AnoSerie.findByPk(req.params.id);
  if (!anoSerie) throw ApiError.notFound('Ano/serie nao encontrado');

  const { nome, ordem } = req.body;
  if (nome !== undefined) anoSerie.nome = nome;
  if (ordem !== undefined) anoSerie.ordem = ordem;
  await anoSerie.save();

  res.json(anoSerie);
});

const remover = asyncHandler(async (req, res) => {
  const anoSerie = await AnoSerie.findByPk(req.params.id);
  if (!anoSerie) throw ApiError.notFound('Ano/serie nao encontrado');

  const [turmasVinculadas, livrosVinculados] = await Promise.all([
    Turma.count({ where: { anoSerieId: anoSerie.id } }),
    Livro.count({ where: { anoSerieId: anoSerie.id } }),
  ]);
  if (turmasVinculadas > 0 || livrosVinculados > 0) {
    throw ApiError.conflict('Nao e possivel excluir ano/serie com turmas ou livros vinculados');
  }

  await anoSerie.destroy();
  res.status(204).send();
});

module.exports = { listar, obter, criar, atualizar, remover };
