const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Aluno, Turma, Curso, AnoSerie, Livro, Distribuicao, Exemplar, Emprestimo } = require('../models');
const { uploadFoto, caminhoPublico, PASTA_UPLOADS } = require('../utils/uploads');

/** Remove do disco um arquivo de foto anterior (ignora se ja nao existir). */
function removerFotoAnterior(fotoUrlRelativa) {
  if (!fotoUrlRelativa) return;
  const caminhoAbsoluto = path.join(PASTA_UPLOADS, fotoUrlRelativa);
  fs.unlink(caminhoAbsoluto, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Falha ao remover foto anterior do aluno:', err.message);
    }
  });
}

const INCLUDE_TURMA = {
  model: Turma,
  as: 'turma',
  include: [
    { model: Curso, as: 'curso' },
    { model: AnoSerie, as: 'anoSerie' },
  ],
};

function serializar(aluno) {
  const json = aluno.toJSON();
  json.fotoUrl = caminhoPublico(json.fotoUrl);
  return json;
}

const listar = asyncHandler(async (req, res) => {
  const { turmaId, nome, matricula } = req.query;
  const where = {};
  if (turmaId) where.turmaId = turmaId;
  if (nome) where.nome = { [Op.like]: `%${nome}%` };
  if (matricula) where.matricula = { [Op.like]: `%${matricula}%` };

  const { rows, count } = await Aluno.findAndCountAll({
    where,
    include: [INCLUDE_TURMA],
    order: [['nome', 'ASC']],
  });
  res.json({ data: rows.map(serializar), total: count });
});

const obter = asyncHandler(async (req, res) => {
  const aluno = await Aluno.findByPk(req.params.id, { include: [INCLUDE_TURMA] });
  if (!aluno) throw ApiError.notFound('Aluno nao encontrado');
  res.json(serializar(aluno));
});

const criar = asyncHandler(async (req, res) => {
  const { nome, matricula, turmaId } = req.body;

  const turma = await Turma.findByPk(turmaId);
  if (!turma) throw ApiError.badRequest('Turma informada nao existe');

  const aluno = await Aluno.create({ nome, matricula, turmaId });
  res.status(201).json(serializar(aluno));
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

  res.json(serializar(aluno));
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

  const possuiHistoricoEmprestimo = await Emprestimo.count({ where: { alunoId: aluno.id } });
  if (possuiHistoricoEmprestimo > 0) {
    throw ApiError.conflict(
      'Este aluno ja possui historico de emprestimos e nao pode ser excluido, para preservar a rastreabilidade.'
    );
  }

  const fotoAnterior = aluno.fotoUrl;
  await aluno.destroy();
  removerFotoAnterior(fotoAnterior);
  res.status(204).send();
});

/**
 * Lista os livros previstos para o aluno (todos os livros vinculados ao
 * ano/serie da turma dele) com o status de cada um: 'pendente' (nunca
 * recebeu), 'emprestado' (com um exemplar em maos agora) ou 'devolvido'
 * (recebeu e ja devolveu, sem pendencia atual).
 */
const livrosPrevistos = asyncHandler(async (req, res) => {
  const aluno = await Aluno.findByPk(req.params.id, { include: [INCLUDE_TURMA] });
  if (!aluno) throw ApiError.notFound('Aluno nao encontrado');

  if (!aluno.turma?.anoSerieId) {
    return res.json({ data: [], total: 0 });
  }

  const livros = await Livro.findAll({
    where: { anoSerieId: aluno.turma.anoSerieId },
    order: [['disciplina', 'ASC'], ['titulo', 'ASC']],
  });

  const distribuicoes = await Distribuicao.findAll({
    where: { alunoId: aluno.id },
    include: [{ model: Exemplar, as: 'exemplar', attributes: ['id', 'livroId'] }],
    order: [['dataDistribuicao', 'DESC']],
  });

  const data = livros.map((livro) => {
    const relacionadas = distribuicoes.filter((d) => d.exemplar?.livroId === livro.id);
    const emAberto = relacionadas.find((d) => d.status !== 'devolvido');

    let status = 'pendente';
    let distribuicaoId = null;
    if (emAberto) {
      status = 'emprestado';
      distribuicaoId = emAberto.id;
    } else if (relacionadas.length > 0) {
      status = 'devolvido';
      distribuicaoId = relacionadas[0].id;
    }

    return { livro, status, distribuicaoId };
  });

  res.json({ data, total: data.length });
});

const uploadFotoHandler = [
  uploadFoto,
  asyncHandler(async (req, res) => {
    const aluno = await Aluno.findByPk(req.params.id);
    if (!aluno) throw ApiError.notFound('Aluno nao encontrado');
    if (!req.file) throw ApiError.badRequest('Arquivo de foto nao enviado (campo "foto")');

    const fotoAnterior = aluno.fotoUrl;
    aluno.fotoUrl = `alunos/${req.file.filename}`;
    await aluno.save();
    removerFotoAnterior(fotoAnterior);

    res.json(serializar(aluno));
  }),
];

module.exports = {
  listar,
  obter,
  criar,
  atualizar,
  remover,
  livrosPrevistos,
  uploadFotoHandler,
};
