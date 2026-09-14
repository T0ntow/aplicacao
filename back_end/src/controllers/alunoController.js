const { Op } = require('sequelize');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Aluno, Turma, Distribuicao } = require('../models');

const listar = asyncHandler(async (req, res) => {
  const { turmaId, nome } = req.query;
  const where = {};
  if (turmaId) where.turmaId = turmaId;
  if (nome) where.nome = { [Op.like]: `%${nome}%` };

  const { rows, count } = await Aluno.findAndCountAll({
    where,
    include: [{ model: Turma, as: 'turma' }],
    order: [['nome', 'ASC']],
  });
  res.json({ data: rows, total: count });
});

const obter = asyncHandler(async (req, res) => {
  const aluno = await Aluno.findByPk(req.params.id, { include: [{ model: Turma, as: 'turma' }] });
  if (!aluno) throw ApiError.notFound('Aluno nao encontrado');
  res.json(aluno);
});

const criar = asyncHandler(async (req, res) => {
  const { nome, matricula, turmaId } = req.body;

  const turma = await Turma.findByPk(turmaId);
  if (!turma) throw ApiError.badRequest('Turma informada nao existe');

  const aluno = await Aluno.create({ nome, matricula, turmaId });
  res.status(201).json(aluno);
});

const atualizar = asyncHandler(async (req, res) => {
  const aluno = await Aluno.findByPk(req.params.id);
  if (!aluno) throw ApiError.notFound('Aluno nao encontrado');

  const { nome, matricula, turmaId } = req.body;

  if (turmaId !== undefined) {
    const turma = await Turma.findByPk(turmaId);
    if (!turma) throw ApiError.badRequest('Turma informada nao existe');
    aluno.turmaId = turmaId;
  }
  if (nome !== undefined) aluno.nome = nome;
  if (matricula !== undefined) aluno.matricula = matricula;
  await aluno.save();

  res.json(aluno);
});

const remover = asyncHandler(async (req, res) => {
  const aluno = await Aluno.findByPk(req.params.id);
  if (!aluno) throw ApiError.notFound('Aluno nao encontrado');

  const distribuicoesAtivas = await Distribuicao.count({
    where: { alunoId: aluno.id, status: { [Op.ne]: 'devolvido' } },
  });
  if (distribuicoesAtivas > 0) {
    throw ApiError.conflict('Nao e possivel excluir aluno com distribuicoes em aberto');
  }

  await aluno.destroy();
  res.status(204).send();
});

module.exports = { listar, obter, criar, atualizar, remover };
