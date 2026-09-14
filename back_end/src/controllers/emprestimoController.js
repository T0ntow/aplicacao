const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Emprestimo, Distribuicao, Exemplar, Livro, Aluno, Turma, Usuario, Assinatura } = require('../models');
const emprestimoService = require('../services/emprestimoService');
const { caminhoPublico } = require('../utils/uploads');

const INCLUDES_PADRAO = [
  { model: Aluno, as: 'aluno', include: [{ model: Turma, as: 'turma' }] },
  { model: Usuario, as: 'usuarioResponsavel', attributes: ['id', 'nome'] },
  { model: Assinatura, as: 'assinatura' },
  {
    model: Distribuicao,
    as: 'itens',
    include: [{ model: Exemplar, as: 'exemplar', include: [{ model: Livro, as: 'livro' }] }],
  },
];

function serializar(emprestimo) {
  const json = emprestimo.toJSON();
  if (json.assinatura) {
    json.assinatura.url = caminhoPublico(json.assinatura.arquivo);
  }
  return json;
}

const criar = asyncHandler(async (req, res) => {
  const { alunoId, livroIds, dataPrevistaDevolucao, assinaturaBase64 } = req.body;

  const resultado = await emprestimoService.criarEmprestimo({
    alunoId,
    livroIds,
    dataPrevistaDevolucao,
    assinaturaBase64,
    usuarioResponsavelId: req.usuario.id,
  });

  const completo = await Emprestimo.findByPk(resultado.emprestimo.id, { include: INCLUDES_PADRAO });
  res.status(201).json({
    ...serializar(completo),
    sucesso: resultado.sucesso,
    falhas: resultado.falhas,
  });
});

const listar = asyncHandler(async (req, res) => {
  const { alunoId, turmaId } = req.query;
  const where = {};
  if (alunoId) where.alunoId = alunoId;

  const includeAluno = { model: Aluno, as: 'aluno', include: [{ model: Turma, as: 'turma' }] };
  if (turmaId) includeAluno.where = { turmaId };

  const { rows, count } = await Emprestimo.findAndCountAll({
    where,
    include: [
      includeAluno,
      { model: Usuario, as: 'usuarioResponsavel', attributes: ['id', 'nome'] },
      { model: Assinatura, as: 'assinatura' },
      { model: Distribuicao, as: 'itens' },
    ],
    order: [['dataHora', 'DESC']],
    distinct: true,
  });

  res.json({ data: rows.map(serializar), total: count });
});

const obter = asyncHandler(async (req, res) => {
  const emprestimo = await Emprestimo.findByPk(req.params.id, { include: INCLUDES_PADRAO });
  if (!emprestimo) throw ApiError.notFound('Emprestimo nao encontrado');
  res.json(serializar(emprestimo));
});

module.exports = { criar, listar, obter };
