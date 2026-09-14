/**
 * Migracao unica (fase 2 - biblioteca escolar):
 * - Cria as tabelas novas: cursos, anos_series, emprestimos, assinaturas.
 * - Adiciona colunas novas em turmas (curso_id, ano_serie_id), livros
 *   (ano_serie_id), alunos (foto_url) e distribuicoes (emprestimo_id).
 * - Faz o backfill dos dados existentes: cria um Curso para cada valor
 *   distinto de turmas.curso, e infere o AnoSerie a partir do nome da
 *   turma (ex: "1 Ano A" -> AnoSerie "1 Ano"); turmas cujo nome nao
 *   permitir inferir o ano/serie ficam associadas a um AnoSerie generico
 *   "Nao classificado", para o administrador ajustar manualmente depois.
 * - Por fim, torna turma.curso_id/ano_serie_id NOT NULL e remove a
 *   antiga coluna turmas.curso (string livre).
 *
 * Uso (uma unica vez, com o banco ja criado e as tabelas antigas no
 * estado da fase 1):
 *   node src/migrateFase2.js
 *
 * E seguro rodar mais de uma vez (todos os passos sao idempotentes).
 */
require('dotenv').config();
const { sequelize, Curso, AnoSerie } = require('./models');

const ANOS_SERIE_PADRAO = [
  { nome: '1º Ano', ordem: 1 },
  { nome: '2º Ano', ordem: 2 },
  { nome: '3º Ano', ordem: 3 },
  { nome: '4º Ano', ordem: 4 },
];

const ANO_SERIE_FALLBACK = { nome: 'Não classificado', ordem: 99 };

function inferirNomeAnoSerie(nomeTurma) {
  const match = /(\d+)\s*[ºo°]?\s*ano/i.exec(nomeTurma);
  if (!match) return null;
  return `${match[1]}º Ano`;
}

async function colunaExiste(tabela, coluna) {
  const [linhas] = await sequelize.query(
    `SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :tabela AND COLUMN_NAME = :coluna`,
    { replacements: { tabela, coluna } }
  );
  return Number(linhas[0].total) > 0;
}

async function adicionarColunaSeNaoExiste(tabela, coluna, definicaoSql) {
  if (await colunaExiste(tabela, coluna)) {
    console.log(`  - coluna ${tabela}.${coluna} ja existe, pulando`);
    return;
  }
  await sequelize.query(`ALTER TABLE ${tabela} ADD COLUMN ${coluna} ${definicaoSql}`);
  console.log(`  + coluna ${tabela}.${coluna} adicionada`);
}

async function migrar() {
  console.log('1) Criando tabelas novas (cursos, anos_series, emprestimos, assinaturas)...');
  const { AnoSerie: AnoSerieModel, Curso: CursoModel, Emprestimo, Assinatura } = require('./models');
  await CursoModel.sync();
  await AnoSerieModel.sync();
  await Emprestimo.sync();
  await Assinatura.sync();

  console.log('2) Adicionando colunas novas (nullable) em tabelas existentes...');
  await adicionarColunaSeNaoExiste('turmas', 'curso_id', 'INT NULL');
  await adicionarColunaSeNaoExiste('turmas', 'ano_serie_id', 'INT NULL');
  await adicionarColunaSeNaoExiste('livros', 'ano_serie_id', 'INT NULL');
  await adicionarColunaSeNaoExiste('alunos', 'foto_url', 'VARCHAR(255) NULL');
  await adicionarColunaSeNaoExiste('distribuicoes', 'emprestimo_id', 'INT NULL');

  console.log('3) Garantindo anos/series padrao (1º a 4º Ano + fallback)...');
  for (const item of [...ANOS_SERIE_PADRAO, ANO_SERIE_FALLBACK]) {
    await AnoSerie.findOrCreate({ where: { nome: item.nome }, defaults: item });
  }
  const fallback = await AnoSerie.findOne({ where: { nome: ANO_SERIE_FALLBACK.nome } });

  console.log('4) Migrando turmas existentes (curso string -> Curso; nome -> AnoSerie)...');
  const [turmas] = await sequelize.query('SELECT id, nome, curso FROM turmas');
  let turmasAtualizadas = 0;
  for (const turma of turmas) {
    if (!turma.curso) continue; // ja migrada (coluna antiga pode ja ter sido removida em execucao anterior)

    const [curso] = await Curso.findOrCreate({ where: { nome: turma.curso.trim() } });

    const nomeAnoSerie = inferirNomeAnoSerie(turma.nome);
    const anoSerie = nomeAnoSerie
      ? await AnoSerie.findOne({ where: { nome: nomeAnoSerie } })
      : fallback;

    await sequelize.query(
      'UPDATE turmas SET curso_id = :cursoId, ano_serie_id = :anoSerieId WHERE id = :id',
      {
        replacements: {
          cursoId: curso.id,
          anoSerieId: (anoSerie || fallback).id,
          id: turma.id,
        },
      }
    );
    turmasAtualizadas++;
  }
  console.log(`  turmas atualizadas: ${turmasAtualizadas}`);

  console.log('5) Tornando turmas.curso_id/ano_serie_id obrigatorios e removendo turmas.curso...');
  const semCursoId = await sequelize.query(
    'SELECT COUNT(*) AS total FROM turmas WHERE curso_id IS NULL OR ano_serie_id IS NULL',
    { type: sequelize.QueryTypes.SELECT }
  );
  if (Number(semCursoId[0].total) > 0) {
    throw new Error(
      `Existem ${semCursoId[0].total} turma(s) sem curso_id/ano_serie_id preenchido — migracao abortada antes de tornar as colunas obrigatorias.`
    );
  }
  await sequelize.query('ALTER TABLE turmas MODIFY COLUMN curso_id INT NOT NULL');
  await sequelize.query('ALTER TABLE turmas MODIFY COLUMN ano_serie_id INT NOT NULL');

  if (await colunaExiste('turmas', 'curso')) {
    await sequelize.query('ALTER TABLE turmas DROP COLUMN curso');
    console.log('  - coluna turmas.curso (legado) removida');
  }

  console.log('6) Adicionando chaves estrangeiras (se ainda nao existirem)...');
  const fks = [
    {
      nome: 'fk_turmas_curso',
      sql: 'ALTER TABLE turmas ADD CONSTRAINT fk_turmas_curso FOREIGN KEY (curso_id) REFERENCES cursos(id) ON DELETE RESTRICT ON UPDATE CASCADE',
    },
    {
      nome: 'fk_turmas_ano_serie',
      sql: 'ALTER TABLE turmas ADD CONSTRAINT fk_turmas_ano_serie FOREIGN KEY (ano_serie_id) REFERENCES anos_series(id) ON DELETE RESTRICT ON UPDATE CASCADE',
    },
    {
      nome: 'fk_livros_ano_serie',
      sql: 'ALTER TABLE livros ADD CONSTRAINT fk_livros_ano_serie FOREIGN KEY (ano_serie_id) REFERENCES anos_series(id) ON DELETE SET NULL ON UPDATE CASCADE',
    },
    {
      nome: 'fk_distribuicoes_emprestimo',
      sql: 'ALTER TABLE distribuicoes ADD CONSTRAINT fk_distribuicoes_emprestimo FOREIGN KEY (emprestimo_id) REFERENCES emprestimos(id) ON DELETE SET NULL ON UPDATE CASCADE',
    },
    {
      nome: 'fk_emprestimos_aluno',
      sql: 'ALTER TABLE emprestimos ADD CONSTRAINT fk_emprestimos_aluno FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE RESTRICT ON UPDATE CASCADE',
    },
    {
      nome: 'fk_emprestimos_usuario',
      sql: 'ALTER TABLE emprestimos ADD CONSTRAINT fk_emprestimos_usuario FOREIGN KEY (usuario_responsavel_id) REFERENCES usuarios(id) ON DELETE SET NULL ON UPDATE CASCADE',
    },
    {
      nome: 'fk_assinaturas_emprestimo',
      sql: 'ALTER TABLE assinaturas ADD CONSTRAINT fk_assinaturas_emprestimo FOREIGN KEY (emprestimo_id) REFERENCES emprestimos(id) ON DELETE CASCADE ON UPDATE CASCADE',
    },
  ];
  for (const fk of fks) {
    const [existentes] = await sequelize.query(
      `SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE() AND CONSTRAINT_NAME = :nome`,
      { replacements: { nome: fk.nome } }
    );
    if (Number(existentes[0].total) > 0) {
      console.log(`  - FK ${fk.nome} ja existe, pulando`);
      continue;
    }
    await sequelize.query(fk.sql);
    console.log(`  + FK ${fk.nome} criada`);
  }

  console.log('\nMigracao concluida com sucesso.');
}

migrar()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Falha na migracao:', err);
    process.exit(1);
  });
