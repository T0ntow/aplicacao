const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Turma, Aluno, Curso, AnoSerie } = require('../models');

const INCLUDES_PADRAO = [
  { model: Curso, as: 'curso' },
  { model: AnoSerie, as: 'anoSerie' },
];

/**
 * Resolve cursoId a partir do body: aceita `cursoId` (numero) diretamente,
 * ou `curso` (string com o nome), criando o Curso se ainda nao existir.
 * Facilita a importacao de planilhas, que trazem o nome do curso como texto.
 */
async function resolverCursoId({ cursoId, curso }) {
  if (cursoId !== undefined) return cursoId;
  if (curso) {
    const [registro] = await Curso.findOrCreate({ where: { nome: String(curso).trim() } });
    return registro.id;
  }
  return undefined;
}

async function resolverAnoSerieId({ anoSerieId, anoSerie }) {
  if (anoSerieId !== undefined) return anoSerieId;
  if (anoSerie) {
    const [registro] = await AnoSerie.findOrCreate({ where: { nome: String(anoSerie).trim() } });
    return registro.id;
  }
  return undefined;
}

const listar = asyncHandler(async (req, res) => {
  const { cursoId, anoSerieId, anoLetivo } = req.query;
  const where = {};
  if (cursoId) where.cursoId = cursoId;
  if (anoSerieId) where.anoSerieId = anoSerieId;
  if (anoLetivo) where.anoLetivo = anoLetivo;

  const { rows, count } = await Turma.findAndCountAll({
    where,
    include: INCLUDES_PADRAO,
    order: [['nome', 'ASC']],
  });
  res.json({ data: rows, total: count });
});

const obter = asyncHandler(async (req, res) => {
  const turma = await Turma.findByPk(req.params.id, { include: INCLUDES_PADRAO });
  if (!turma) throw ApiError.notFound('Turma nao encontrada');
  res.json(turma);
});

const criar = asyncHandler(async (req, res) => {
  const { nome, anoLetivo } = req.body;

  const cursoId = await resolverCursoId(req.body);
  const anoSerieId = await resolverAnoSerieId(req.body);
  if (!cursoId) throw ApiError.badRequest('Informe cursoId ou curso');
  if (!anoSerieId) throw ApiError.badRequest('Informe anoSerieId ou anoSerie');

  const turma = await Turma.create({ nome, cursoId, anoSerieId, anoLetivo });
  const completa = await Turma.findByPk(turma.id, { include: INCLUDES_PADRAO });
  res.status(201).json(completa);
});

const atualizar = asyncHandler(async (req, res) => {
  const turma = await Turma.findByPk(req.params.id);
  if (!turma) throw ApiError.notFound('Turma nao encontrada');

  const { nome, anoLetivo } = req.body;
  const cursoId = await resolverCursoId(req.body);
  const anoSerieId = await resolverAnoSerieId(req.body);

  if (nome !== undefined) turma.nome = nome;
  if (cursoId !== undefined) turma.cursoId = cursoId;
  if (anoSerieId !== undefined) turma.anoSerieId = anoSerieId;
  if (anoLetivo !== undefined) turma.anoLetivo = anoLetivo;
  await turma.save();

  const completa = await Turma.findByPk(turma.id, { include: INCLUDES_PADRAO });
  res.json(completa);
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
