const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Distribuicao, Aluno, Exemplar, Livro, Turma, Devolucao, Usuario } = require('../models');
const distribuicaoService = require('../services/distribuicaoService');

const INCLUDES_PADRAO = [
  { model: Aluno, as: 'aluno', include: [{ model: Turma, as: 'turma' }] },
  { model: Exemplar, as: 'exemplar', include: [{ model: Livro, as: 'livro' }] },
  { model: Devolucao, as: 'devolucao' },
  { model: Usuario, as: 'usuarioResponsavel', attributes: ['id', 'nome'] },
];

const criarIndividual = asyncHandler(async (req, res) => {
  const { alunoId, exemplarId, dataPrevistaDevolucao } = req.body;

  const distribuicao = await distribuicaoService.criarIndividual({
    alunoId,
    exemplarId,
    dataPrevistaDevolucao,
    usuarioResponsavelId: req.usuario.id,
  });

  const completa = await Distribuicao.findByPk(distribuicao.id, { include: INCLUDES_PADRAO });
  res.status(201).json(completa);
});

const criarKit = asyncHandler(async (req, res) => {
  const { turmaId, livroIds, dataPrevistaDevolucao } = req.body;

  const relatorio = await distribuicaoService.criarKit({
    turmaId,
    livroIds,
    dataPrevistaDevolucao,
    usuarioResponsavelId: req.usuario.id,
  });

  res.status(201).json(relatorio);
});

const listar = asyncHandler(async (req, res) => {
  await distribuicaoService.atualizarStatusEmAberto();

  const { turmaId, alunoId, livroId, status } = req.query;
  const where = {};
  if (alunoId) where.alunoId = alunoId;
  if (status) where.status = status;

  const includeAluno = { model: Aluno, as: 'aluno', include: [{ model: Turma, as: 'turma' }] };
  if (turmaId) includeAluno.where = { turmaId };

  const includeExemplar = { model: Exemplar, as: 'exemplar', include: [{ model: Livro, as: 'livro' }] };
  if (livroId) includeExemplar.where = { livroId };

  const { rows, count } = await Distribuicao.findAndCountAll({
    where,
    include: [
      includeAluno,
      includeExemplar,
      { model: Devolucao, as: 'devolucao' },
      { model: Usuario, as: 'usuarioResponsavel', attributes: ['id', 'nome'] },
    ],
    order: [['dataDistribuicao', 'DESC']],
    distinct: true,
  });

  res.json({ data: rows, total: count });
});

const obter = asyncHandler(async (req, res) => {
  const distribuicao = await Distribuicao.findByPk(req.params.id, { include: INCLUDES_PADRAO });
  if (!distribuicao) throw ApiError.notFound('Distribuicao nao encontrada');

  await distribuicaoService.recalcularStatus(distribuicao);
  res.json(distribuicao);
});

const remover = asyncHandler(async (req, res) => {
  await distribuicaoService.cancelar(req.params.id);
  res.status(204).send();
});

module.exports = { criarIndividual, criarKit, listar, obter, remover };
