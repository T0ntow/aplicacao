const { Op } = require('sequelize');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Turma, Aluno } = require('../models');

const listar = asyncHandler(async (req, res) => {
  const { curso, anoLetivo } = req.query;
  const where = {};
  if (curso) where.curso = { [Op.like]: `%${curso}%` };
  if (anoLetivo) where.anoLetivo = anoLetivo;

  const { rows, count } = await Turma.findAndCountAll({ where, order: [['nome', 'ASC']] });
  res.json({ data: rows, total: count });
});

const obter = asyncHandler(async (req, res) => {
  const turma = await Turma.findByPk(req.params.id);
  if (!turma) throw ApiError.notFound('Turma nao encontrada');
  res.json(turma);
});

const criar = asyncHandler(async (req, res) => {
  const { nome, curso, anoLetivo } = req.body;
  const turma = await Turma.create({ nome, curso, anoLetivo });
  res.status(201).json(turma);
});

const atualizar = asyncHandler(async (req, res) => {
  const turma = await Turma.findByPk(req.params.id);
  if (!turma) throw ApiError.notFound('Turma nao encontrada');

  const { nome, curso, anoLetivo } = req.body;
  if (nome !== undefined) turma.nome = nome;
  if (curso !== undefined) turma.curso = curso;
  if (anoLetivo !== undefined) turma.anoLetivo = anoLetivo;
  await turma.save();

  res.json(turma);
});

const remover = asyncHandler(async (req, res) => {
  const turma = await Turma.findByPk(req.params.id);
  if (!turma) throw ApiError.notFound('Turma nao encontrada');

  const alunos = await Aluno.count({ where: { turmaId: turma.id } });
  if (alunos > 0) {
    throw ApiError.conflict('Nao e possivel excluir turma com alunos cadastrados');
  }

  await turma.destroy();
  res.status(204).send();
});

const listarAlunos = asyncHandler(async (req, res) => {
  const turma = await Turma.findByPk(req.params.id);
  if (!turma) throw ApiError.notFound('Turma nao encontrada');

  const { rows, count } = await Aluno.findAndCountAll({
    where: { turmaId: turma.id },
    order: [['nome', 'ASC']],
  });
  res.json({ data: rows, total: count });
});

module.exports = { listar, obter, criar, atualizar, remover, listarAlunos };
