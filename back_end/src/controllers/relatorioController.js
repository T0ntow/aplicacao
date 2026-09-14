const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Livro, Exemplar, Distribuicao, Devolucao, Aluno, Turma } = require('../models');
const { gerarCsv, gerarPdf } = require('../services/relatorioService');
const distribuicaoService = require('../services/distribuicaoService');

function validarFormato(formato) {
  if (!['csv', 'pdf'].includes(formato)) {
    throw ApiError.badRequest('Parametro "formato" deve ser "csv" ou "pdf"');
  }
}

async function enviarArquivo(res, formato, nomeArquivo, titulo, colunas, linhas) {
  if (formato === 'csv') {
    const buffer = gerarCsv(colunas, linhas);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}.csv"`);
    return res.send(buffer);
  }

  const buffer = await gerarPdf(titulo, colunas, linhas);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}.pdf"`);
  return res.send(buffer);
}

const acervo = asyncHandler(async (req, res) => {
  const formato = req.query.formato || 'csv';
  validarFormato(formato);

  const livros = await Livro.findAll({ order: [['titulo', 'ASC']] });
  const linhas = await Promise.all(
    livros.map(async (livro) => {
      const [disponivel, distribuido, perdido, baixado] = await Promise.all([
        Exemplar.count({ where: { livroId: livro.id, status: 'disponivel' } }),
        Exemplar.count({ where: { livroId: livro.id, status: 'distribuido' } }),
        Exemplar.count({ where: { livroId: livro.id, status: 'perdido' } }),
        Exemplar.count({ where: { livroId: livro.id, status: 'baixado' } }),
      ]);
      return {
        titulo: livro.titulo,
        autor: livro.autor,
        disciplina: livro.disciplina,
        editora: livro.editora,
        anoEdicao: livro.anoEdicao,
        quantidadeTotal: livro.quantidadeTotal,
        disponivel,
        distribuido,
        perdido,
        baixado,
      };
    })
  );

  const colunas = [
    { header: 'Titulo', key: 'titulo' },
    { header: 'Autor', key: 'autor' },
    { header: 'Disciplina', key: 'disciplina' },
    { header: 'Editora', key: 'editora' },
    { header: 'Ano Edicao', key: 'anoEdicao' },
    { header: 'Qtd. Total', key: 'quantidadeTotal' },
    { header: 'Disponiveis', key: 'disponivel' },
    { header: 'Distribuidos', key: 'distribuido' },
    { header: 'Perdidos', key: 'perdido' },
    { header: 'Baixados', key: 'baixado' },
  ];

  await enviarArquivo(res, formato, 'relatorio-acervo', 'Relatorio de Acervo', colunas, linhas);
});

const distribuicoes = asyncHandler(async (req, res) => {
  const formato = req.query.formato || 'csv';
  validarFormato(formato);

  await distribuicaoService.atualizarStatusEmAberto();

  const { turmaId, status } = req.query;
  const where = {};
  if (status) where.status = status;

  const alunoInclude = { model: Aluno, as: 'aluno', include: [{ model: Turma, as: 'turma' }] };
  if (turmaId) alunoInclude.where = { turmaId };

  const registros = await Distribuicao.findAll({
    where,
    include: [alunoInclude, { model: Exemplar, as: 'exemplar', include: [{ model: Livro, as: 'livro' }] }],
    order: [['dataDistribuicao', 'DESC']],
  });

  const linhas = registros.map((d) => ({
    aluno: d.aluno ? d.aluno.nome : '',
    matricula: d.aluno ? d.aluno.matricula : '',
    turma: d.aluno && d.aluno.turma ? d.aluno.turma.nome : '',
    livro: d.exemplar && d.exemplar.livro ? d.exemplar.livro.titulo : '',
    codigoPatrimonial: d.exemplar ? d.exemplar.codigoPatrimonial : '',
    dataDistribuicao: d.dataDistribuicao,
    dataPrevistaDevolucao: d.dataPrevistaDevolucao,
    status: d.status,
  }));

  const colunas = [
    { header: 'Aluno', key: 'aluno' },
    { header: 'Matricula', key: 'matricula' },
    { header: 'Turma', key: 'turma' },
    { header: 'Livro', key: 'livro' },
    { header: 'Cod. Patrimonial', key: 'codigoPatrimonial' },
    { header: 'Data Distribuicao', key: 'dataDistribuicao' },
    { header: 'Data Prevista Devolucao', key: 'dataPrevistaDevolucao' },
    { header: 'Status', key: 'status' },
  ];

  await enviarArquivo(res, formato, 'relatorio-distribuicoes', 'Relatorio de Distribuicoes', colunas, linhas);
});

const atrasos = asyncHandler(async (req, res) => {
  const formato = req.query.formato || 'csv';
  validarFormato(formato);

  await distribuicaoService.atualizarStatusEmAberto();

  const registros = await Distribuicao.findAll({
    where: { status: 'atrasado' },
    include: [
      { model: Aluno, as: 'aluno', include: [{ model: Turma, as: 'turma' }] },
      { model: Exemplar, as: 'exemplar', include: [{ model: Livro, as: 'livro' }] },
    ],
    order: [['dataPrevistaDevolucao', 'ASC']],
  });

  const hoje = new Date();
  const linhas = registros.map((d) => {
    const prevista = new Date(`${d.dataPrevistaDevolucao}T00:00:00`);
    const diasAtraso = Math.max(0, Math.floor((hoje - prevista) / (1000 * 60 * 60 * 24)));
    return {
      aluno: d.aluno ? d.aluno.nome : '',
      matricula: d.aluno ? d.aluno.matricula : '',
      turma: d.aluno && d.aluno.turma ? d.aluno.turma.nome : '',
      livro: d.exemplar && d.exemplar.livro ? d.exemplar.livro.titulo : '',
      codigoPatrimonial: d.exemplar ? d.exemplar.codigoPatrimonial : '',
      dataPrevistaDevolucao: d.dataPrevistaDevolucao,
      diasAtraso,
    };
  });

  const colunas = [
    { header: 'Aluno', key: 'aluno' },
    { header: 'Matricula', key: 'matricula' },
    { header: 'Turma', key: 'turma' },
    { header: 'Livro', key: 'livro' },
    { header: 'Cod. Patrimonial', key: 'codigoPatrimonial' },
    { header: 'Data Prevista Devolucao', key: 'dataPrevistaDevolucao' },
    { header: 'Dias de Atraso', key: 'diasAtraso' },
  ];

  await enviarArquivo(res, formato, 'relatorio-atrasos', 'Relatorio de Atrasos', colunas, linhas);
});

module.exports = { acervo, distribuicoes, atrasos };
