const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Curso, Turma } = require('../models');

const listar = asyncHandler(async (req, res) => {
  const { rows, count } = await Curso.findAndCountAll({ order: [['nome', 'ASC']] });
  res.json({ data: rows, total: count });
});

const obter = asyncHandler(async (req, res) => {
  const curso = await Curso.findByPk(req.params.id);
  if (!curso) throw ApiError.notFound('Curso nao encontrado');
  res.json(curso);
});

const criar = asyncHandler(async (req, res) => {
  const { nome } = req.body;
  const curso = await Curso.create({ nome });
  res.status(201).json(curso);
});

const atualizar = asyncHandler(async (req, res) => {
  const curso = await Curso.findByPk(req.params.id);
  if (!curso) throw ApiError.notFound('Curso nao encontrado');

  const { nome } = req.body;
  if (nome !== undefined) curso.nome = nome;
  await curso.save();

  res.json(curso);
});

const remover = asyncHandler(async (req, res) => {
  const curso = await Curso.findByPk(req.params.id);
  if (!curso) throw ApiError.notFound('Curso nao encontrado');

  const turmasVinculadas = await Turma.count({ where: { cursoId: curso.id } });
  if (turmasVinculadas > 0) {
    throw ApiError.conflict('Nao e possivel excluir curso com turmas vinculadas');
  }

  await curso.destroy();
  res.status(204).send();
});

module.exports = { listar, obter, criar, atualizar, remover };
