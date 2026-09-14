const ExcelJS = require('exceljs');
const { Aluno, Turma, Curso, AnoSerie } = require('../models');
const ApiError = require('../utils/ApiError');

const COLUNAS_ACEITAS = {
  nome: ['nome', 'nome completo', 'aluno'],
  matricula: ['matricula', 'matrícula', 'nº matricula', 'numero matricula'],
  turma: ['turma'],
  curso: ['curso'],
  anoSerie: ['ano/serie', 'ano/série', 'anoserie', 'ano', 'serie', 'série'],
  anoLetivo: ['ano letivo', 'anoletivo'],
};

function normalizarCabecalho(texto) {
  return String(texto || '')
    .trim()
    .toLowerCase();
}

function mapearColunas(linhaCabecalho) {
  const indicePorCampo = {};
  linhaCabecalho.eachCell((cell, colNumber) => {
    const valor = normalizarCabecalho(cell.value);
    for (const [campo, aliases] of Object.entries(COLUNAS_ACEITAS)) {
      if (aliases.includes(valor)) {
        indicePorCampo[campo] = colNumber;
      }
    }
  });
  return indicePorCampo;
}

/**
 * Le a planilha (buffer .xlsx) e retorna as linhas cruas, uma por aluno,
 * usando a primeira aba e a primeira linha como cabecalho.
 */
async function lerPlanilhaAlunos(buffer) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const planilha = workbook.worksheets[0];
  if (!planilha) {
    throw ApiError.badRequest('Planilha vazia ou em formato invalido');
  }

  const cabecalho = planilha.getRow(1);
  const colunas = mapearColunas(cabecalho);
  if (!colunas.nome || !colunas.matricula) {
    throw ApiError.badRequest(
      'A planilha precisa ter, no minimo, as colunas "Nome" e "Matricula" (ver cabecalhos aceitos na documentacao).'
    );
  }

  const linhas = [];
  for (let numeroLinha = 2; numeroLinha <= planilha.rowCount; numeroLinha++) {
    const linha = planilha.getRow(numeroLinha);
    if (linha.actualCellCount === 0) continue;

    const valor = (campo) => {
      const indice = colunas[campo];
      if (!indice) return null;
      const conteudo = linha.getCell(indice).value;
      if (conteudo === null || conteudo === undefined) return null;
      return String(conteudo).trim() || null;
    };

    linhas.push({
      numeroLinha,
      nome: valor('nome'),
      matricula: valor('matricula'),
      turma: valor('turma'),
      curso: valor('curso'),
      anoSerie: valor('anoSerie'),
      anoLetivo: valor('anoLetivo') ? Number(valor('anoLetivo')) : null,
    });
  }

  return linhas;
}

function inferirAnoSerieDoNomeDaTurma(nomeTurma) {
  const match = /(\d+)\s*[ºo°]?\s*ano/i.exec(nomeTurma || '');
  return match ? `${match[1]}º Ano` : null;
}

/**
 * Valida as linhas lidas da planilha: campos obrigatorios, matriculas
 * duplicadas dentro do proprio arquivo, e se a matricula ja existe no banco
 * (para indicar se a linha vai criar ou atualizar um aluno).
 */
async function validarLinhasAlunos(linhas) {
  const matriculasNoArquivo = new Map();
  const matriculasExistentes = await Aluno.findAll({ attributes: ['matricula'] }).then(
    (rows) => new Set(rows.map((r) => r.matricula))
  );

  const linhasValidadas = linhas.map((linha) => {
    const erros = [];

    if (!linha.nome) erros.push('Nome e obrigatorio');
    if (!linha.matricula) erros.push('Matricula e obrigatoria');

    if (linha.matricula) {
      if (matriculasNoArquivo.has(linha.matricula)) {
        erros.push(`Matricula duplicada na planilha (tambem aparece na linha ${matriculasNoArquivo.get(linha.matricula)})`);
      } else {
        matriculasNoArquivo.set(linha.matricula, linha.numeroLinha);
      }
    }

    if (!linha.turma) erros.push('Turma e obrigatoria');
    if (!linha.curso) erros.push('Curso e obrigatorio');

    const anoSerieResolvido = linha.anoSerie || inferirAnoSerieDoNomeDaTurma(linha.turma);
    if (!anoSerieResolvido) {
      erros.push('Nao foi possivel determinar o ano/serie (informe a coluna Ano/Serie ou inclua o ano no nome da turma)');
    }

    const acao = linha.matricula && matriculasExistentes.has(linha.matricula) ? 'atualizar' : 'criar';

    return {
      ...linha,
      anoSerie: anoSerieResolvido,
      anoLetivo: linha.anoLetivo || new Date().getFullYear(),
      erros,
      valida: erros.length === 0,
      acao,
    };
  });

  return {
    linhas: linhasValidadas,
    resumo: {
      total: linhasValidadas.length,
      validas: linhasValidadas.filter((l) => l.valida).length,
      comErro: linhasValidadas.filter((l) => !l.valida).length,
      novos: linhasValidadas.filter((l) => l.valida && l.acao === 'criar').length,
      atualizacoes: linhasValidadas.filter((l) => l.valida && l.acao === 'atualizar').length,
    },
  };
}

/**
 * Efetiva a importacao: cria/atualiza Curso, AnoSerie e Turma conforme
 * necessario (por nome) e cria ou atualiza cada Aluno pela matricula.
 * So processa linhas marcadas como validas (o front-end deve reenviar
 * apenas as linhas que o usuario confirmou apos a previa).
 */
async function confirmarImportacaoAlunos(linhas) {
  const criados = [];
  const atualizados = [];
  const falhas = [];

  for (const linha of linhas) {
    if (!linha.valida) continue;

    try {
      // eslint-disable-next-line no-await-in-loop
      const [curso] = await Curso.findOrCreate({ where: { nome: linha.curso.trim() } });
      // eslint-disable-next-line no-await-in-loop
      const [anoSerie] = await AnoSerie.findOrCreate({ where: { nome: linha.anoSerie.trim() } });
      // eslint-disable-next-line no-await-in-loop
      const [turma] = await Turma.findOrCreate({
        where: { nome: linha.turma.trim(), cursoId: curso.id, anoLetivo: linha.anoLetivo },
        defaults: { anoSerieId: anoSerie.id },
      });

      // eslint-disable-next-line no-await-in-loop
      const [aluno, criado] = await Aluno.findOrCreate({
        where: { matricula: linha.matricula.trim() },
        defaults: { nome: linha.nome.trim(), turmaId: turma.id },
      });

      if (!criado) {
        aluno.nome = linha.nome.trim();
        aluno.turmaId = turma.id;
        // eslint-disable-next-line no-await-in-loop
        await aluno.save();
        atualizados.push({ linha: linha.numeroLinha, matricula: aluno.matricula });
      } else {
        criados.push({ linha: linha.numeroLinha, matricula: aluno.matricula });
      }
    } catch (err) {
      falhas.push({ linha: linha.numeroLinha, matricula: linha.matricula, motivo: err.message });
    }
  }

  return { criados, atualizados, falhas };
}

module.exports = { lerPlanilhaAlunos, validarLinhasAlunos, confirmarImportacaoAlunos };
