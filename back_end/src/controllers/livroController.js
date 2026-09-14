const { Op } = require('sequelize');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Livro, Exemplar, AnoSerie, sequelize } = require('../models');

const CONTAGEM_VAZIA = { disponivel: 0, distribuido: 0, perdido: 0, baixado: 0 };

const listar = asyncHandler(async (req, res) => {
  const { disciplina, titulo, anoSerieId } = req.query;
  const where = {};
  if (disciplina) where.disciplina = { [Op.like]: `%${disciplina}%` };
  if (titulo) where.titulo = { [Op.like]: `%${titulo}%` };
  if (anoSerieId) where.anoSerieId = anoSerieId;

  const { rows, count } = await Livro.findAndCountAll({
    where,
    include: [{ model: AnoSerie, as: 'anoSerie' }],
    order: [['titulo', 'ASC']],
  });

  const livroIds = rows.map((livro) => livro.id);
  const contagens = livroIds.length
    ? await Exemplar.findAll({
        where: { livroId: livroIds },
        attributes: ['livroId', 'status', [sequelize.fn('COUNT', sequelize.col('id')), 'quantidade']],
        group: ['livroId', 'status'],
        raw: true,
      })
    : [];

  const contagemPorLivro = {};
  contagens.forEach((linha) => {
    const atual = contagemPorLivro[linha.livroId] || { ...CONTAGEM_VAZIA };
    atual[linha.status] = Number(linha.quantidade);
    contagemPorLivro[linha.livroId] = atual;
  });

  const data = rows.map((livro) => ({
    ...livro.toJSON(),
    contagemExemplares: contagemPorLivro[livro.id] || { ...CONTAGEM_VAZIA },
  }));

  res.json({ data, total: count });
});

const obter = asyncHandler(async (req, res) => {
  const livro = await Livro.findByPk(req.params.id, { include: [{ model: AnoSerie, as: 'anoSerie' }] });
  if (!livro) throw ApiError.notFound('Livro nao encontrado');

  const contagemPorStatus = await Exemplar.findAll({
    where: { livroId: livro.id },
    attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'quantidade']],
    group: ['status'],
    raw: true,
  });

  const contagemExemplares = { ...CONTAGEM_VAZIA };
  contagemPorStatus.forEach((linha) => {
    contagemExemplares[linha.status] = Number(linha.quantidade);
  });

  res.json({ ...livro.toJSON(), contagemExemplares });
});

const criar = asyncHandler(async (req, res) => {
  const { titulo, autor, disciplina, editora, anoEdicao, quantidadeTotal, anoSerieId } = req.body;
  const livro = await Livro.create({
    titulo,
    autor,
    disciplina,
    editora,
    anoEdicao,
    quantidadeTotal: quantidadeTotal || 0,
    anoSerieId: anoSerieId || null,
  });
  res.status(201).json(livro);
});

const atualizar = asyncHandler(async (req, res) => {
  const livro = await Livro.findByPk(req.params.id);
  if (!livro) throw ApiError.notFound('Livro nao encontrado');

  const campos = ['titulo', 'autor', 'disciplina', 'editora', 'anoEdicao', 'quantidadeTotal', 'anoSerieId'];
  campos.forEach((campo) => {
    if (req.body[campo] !== undefined) livro[campo] = req.body[campo];
  });
  await livro.save();

  res.json(livro);
});

const remover = asyncHandler(async (req, res) => {
  const livro = await Livro.findByPk(req.params.id);
  if (!livro) throw ApiError.notFound('Livro nao encontrado');

  const exemplaresDistribuidos = await Exemplar.count({
    where: { livroId: livro.id, status: 'distribuido' },
  });
  if (exemplaresDistribuidos > 0) {
    throw ApiError.conflict('Nao e possivel excluir livro com exemplares distribuidos');
  }

  await livro.destroy();
  res.status(204).send();
});

module.exports = { listar, obter, criar, atualizar, remover };
