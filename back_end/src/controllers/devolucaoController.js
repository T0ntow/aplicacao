const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Devolucao, Distribuicao, Aluno, Exemplar, Livro, Turma, Usuario } = require('../models');
const devolucaoService = require('../services/devolucaoService');

const INCLUDES_PADRAO = [
  {
    model: Distribuicao,
    as: 'distribuicao',
    include: [
      { model: Aluno, as: 'aluno', include: [{ model: Turma, as: 'turma' }] },
      { model: Exemplar, as: 'exemplar', include: [{ model: Livro, as: 'livro' }] },
    ],
  },
  { model: Usuario, as: 'usuarioResponsavel', attributes: ['id', 'nome'] },
];

const criar = asyncHandler(async (req, res) => {
  const { distribuicaoId, estadoFisicoDevolucao, observacoes, perdido } = req.body;

  const devolucao = await devolucaoService.registrar({
    distribuicaoId,
    estadoFisicoDevolucao,
    observacoes,
    perdido,
    usuarioResponsavelId: req.usuario.id,
  });

  const completa = await Devolucao.findByPk(devolucao.id, { include: INCLUDES_PADRAO });
  res.status(201).json(completa);
});

/**
 * Devolucao em lote: a bibliotecaria marca varios livros emprestados de um
 * aluno como devolvidos de uma vez (cada um pode ter estado fisico/observacoes
 * proprios). Nao falha tudo se um item der erro — reporta sucesso/falhas.
 */
const criarLote = asyncHandler(async (req, res) => {
  const { itens } = req.body;

  const sucesso = [];
  const falhas = [];

  for (const item of itens) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const devolucao = await devolucaoService.registrar({
        distribuicaoId: item.distribuicaoId,
        estadoFisicoDevolucao: item.estadoFisicoDevolucao,
        observacoes: item.observacoes,
        perdido: item.perdido,
        usuarioResponsavelId: req.usuario.id,
      });
      sucesso.push({ distribuicaoId: item.distribuicaoId, devolucaoId: devolucao.id });
    } catch (err) {
      falhas.push({ distribuicaoId: item.distribuicaoId, motivo: err.message || 'Falha ao registrar devolucao' });
    }
  }

  res.status(sucesso.length ? 201 : 409).json({ totalProcessado: itens.length, sucesso, falhas });
});

const listar = asyncHandler(async (req, res) => {
  const { turmaId, alunoId, atrasada } = req.query;

  const where = {};
  if (atrasada !== undefined) where.atrasada = atrasada === 'true' || atrasada === '1';

  const distribuicaoWhere = {};
  if (alunoId) distribuicaoWhere.alunoId = alunoId;

  const alunoInclude = { model: Aluno, as: 'aluno', include: [{ model: Turma, as: 'turma' }] };
  if (turmaId) alunoInclude.where = { turmaId };

  const include = [
    {
      model: Distribuicao,
      as: 'distribuicao',
      where: Object.keys(distribuicaoWhere).length ? distribuicaoWhere : undefined,
      include: [alunoInclude, { model: Exemplar, as: 'exemplar', include: [{ model: Livro, as: 'livro' }] }],
    },
  ];

  const { rows, count } = await Devolucao.findAndCountAll({
    where,
    include: [...include, { model: Usuario, as: 'usuarioResponsavel', attributes: ['id', 'nome'] }],
    order: [['dataDevolucao', 'DESC']],
    distinct: true,
  });

  res.json({ data: rows, total: count });
});

const obter = asyncHandler(async (req, res) => {
  const devolucao = await Devolucao.findByPk(req.params.id, { include: INCLUDES_PADRAO });
  if (!devolucao) throw ApiError.notFound('Devolucao nao encontrada');
  res.json(devolucao);
});

module.exports = { criar, criarLote, listar, obter };
