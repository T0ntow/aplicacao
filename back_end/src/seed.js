/**
 * Script de seed: cria um usuario administrador padrao e um conjunto de
 * dados de exemplo (cursos, anos/series, turmas, alunos, livros e
 * exemplares) para facilitar testes e a demonstracao do sistema.
 *
 * Uso: npm run seed
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const {
  sequelize,
  Usuario,
  Curso,
  AnoSerie,
  Turma,
  Aluno,
  Livro,
  Exemplar,
  Emprestimo,
  Assinatura,
  Distribuicao,
} = require('./models');

const SALT_ROUNDS = 10;

// PNG 1x1 transparente, usado apenas como assinatura de demonstracao.
const ASSINATURA_DEMO_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@ifba.edu.br';
  const adminSenha = process.env.SEED_ADMIN_SENHA || 'admin123';
  const adminNome = process.env.SEED_ADMIN_NOME || 'Administrador';

  const [admin, adminCriado] = await Usuario.findOrCreate({
    where: { email: adminEmail },
    defaults: {
      nome: adminNome,
      email: adminEmail,
      senhaHash: await bcrypt.hash(adminSenha, SALT_ROUNDS),
      perfil: 'admin',
    },
  });
  console.log(
    adminCriado
      ? `Usuario admin criado: ${admin.email} (senha: ${adminSenha})`
      : `Usuario admin ja existia: ${admin.email}`
  );

  const [servidor, servidorCriado] = await Usuario.findOrCreate({
    where: { email: 'servidor@ifba.edu.br' },
    defaults: {
      nome: 'Servidor Demonstracao',
      email: 'servidor@ifba.edu.br',
      senhaHash: await bcrypt.hash('servidor123', SALT_ROUNDS),
      perfil: 'servidor',
    },
  });
  console.log(
    servidorCriado
      ? `Usuario servidor criado: ${servidor.email} (senha: servidor123)`
      : `Usuario servidor ja existia: ${servidor.email}`
  );

  const [anoSerie1] = await AnoSerie.findOrCreate({ where: { nome: '1º Ano' }, defaults: { ordem: 1 } });
  const [anoSerie2] = await AnoSerie.findOrCreate({ where: { nome: '2º Ano' }, defaults: { ordem: 2 } });
  await AnoSerie.findOrCreate({ where: { nome: '3º Ano' }, defaults: { ordem: 3 } });
  console.log('Anos/series de demonstracao garantidos.');

  const [cursoInformatica] = await Curso.findOrCreate({ where: { nome: 'Tecnico em Informatica' } });
  const [cursoEletrotecnica] = await Curso.findOrCreate({ where: { nome: 'Tecnico em Eletrotecnica' } });
  console.log('Cursos de demonstracao garantidos.');

  const [turma1] = await Turma.findOrCreate({
    where: { nome: '1º Ano A - Informatica', anoLetivo: 2026 },
    defaults: { cursoId: cursoInformatica.id, anoSerieId: anoSerie1.id },
  });

  const [turma2] = await Turma.findOrCreate({
    where: { nome: '2º Ano B - Eletrotecnica', anoLetivo: 2026 },
    defaults: { cursoId: cursoEletrotecnica.id, anoSerieId: anoSerie2.id },
  });

  const alunosTurma1 = [
    { nome: 'Ana Beatriz Souza', matricula: '2026001', turmaId: turma1.id },
    { nome: 'Bruno Costa Lima', matricula: '2026002', turmaId: turma1.id },
    { nome: 'Carla Menezes', matricula: '2026003', turmaId: turma1.id },
  ];
  const alunosTurma2 = [
    { nome: 'Daniel Ferreira', matricula: '2026004', turmaId: turma2.id },
    { nome: 'Eduarda Ramos', matricula: '2026005', turmaId: turma2.id },
  ];

  for (const dadosAluno of [...alunosTurma1, ...alunosTurma2]) {
    // eslint-disable-next-line no-await-in-loop
    await Aluno.findOrCreate({ where: { matricula: dadosAluno.matricula }, defaults: dadosAluno });
  }
  console.log('Alunos de demonstracao garantidos.');

  const livrosSeed = [
    {
      titulo: 'Matematica Basica Integrada',
      autor: 'Joao Alves',
      disciplina: 'Matematica',
      editora: 'Editora IF',
      anoEdicao: 2024,
      quantidadeTotal: 5,
      anoSerieId: anoSerie1.id,
    },
    {
      titulo: 'Introducao a Programacao',
      autor: 'Maria Fonseca',
      disciplina: 'Informatica',
      editora: 'Editora Tecnica',
      anoEdicao: 2023,
      quantidadeTotal: 5,
      anoSerieId: anoSerie1.id,
    },
    {
      titulo: 'Fisica Aplicada',
      autor: 'Carlos Pereira',
      disciplina: 'Fisica',
      editora: 'Editora IF',
      anoEdicao: 2022,
      quantidadeTotal: 4,
      anoSerieId: anoSerie2.id,
    },
  ];

  const livrosCriados = [];
  for (const dadosLivro of livrosSeed) {
    // eslint-disable-next-line no-await-in-loop
    const [livro] = await Livro.findOrCreate({ where: { titulo: dadosLivro.titulo }, defaults: dadosLivro });
    // findOrCreate so aplica "defaults" na criacao; garante o vinculo ao
    // ano/serie tambem para livros que ja existiam de uma seed anterior.
    if (livro.anoSerieId !== dadosLivro.anoSerieId) {
      livro.anoSerieId = dadosLivro.anoSerieId;
      // eslint-disable-next-line no-await-in-loop
      await livro.save();
    }
    livrosCriados.push(livro);
  }
  console.log('Livros de demonstracao garantidos.');

  for (const livro of livrosCriados) {
    for (let i = 1; i <= livro.quantidadeTotal; i += 1) {
      const codigoPatrimonial = `PAT-${livro.id}-${String(i).padStart(3, '0')}`;
      // eslint-disable-next-line no-await-in-loop
      await Exemplar.findOrCreate({
        where: { codigoPatrimonial },
        defaults: {
          livroId: livro.id,
          codigoPatrimonial,
          estadoFisico: 'novo',
          status: 'disponivel',
        },
      });
    }
  }
  console.log('Exemplares de demonstracao garantidos.');

  // Exemplo do fluxo de emprestimo com assinatura digital: a primeira aluna
  // da turma 1 recebe o livro de Matematica, se ainda nao houver esse registro.
  const alunaExemplo = await Aluno.findOne({ where: { matricula: '2026001' } });
  const livroMatematica = livrosCriados[0];
  const emprestimoExistente = await Emprestimo.findOne({ where: { alunoId: alunaExemplo.id } });
  if (alunaExemplo && livroMatematica && !emprestimoExistente) {
    const exemplarDisponivel = await Exemplar.findOne({
      where: { livroId: livroMatematica.id, status: 'disponivel' },
    });
    if (exemplarDisponivel) {
      const emprestimo = await Emprestimo.create({ alunoId: alunaExemplo.id, usuarioResponsavelId: admin.id });
      await Distribuicao.create({
        alunoId: alunaExemplo.id,
        exemplarId: exemplarDisponivel.id,
        dataPrevistaDevolucao: `${new Date().getFullYear()}-12-20`,
        status: 'emAndamento',
        usuarioResponsavelId: admin.id,
        emprestimoId: emprestimo.id,
      });
      exemplarDisponivel.status = 'distribuido';
      await exemplarDisponivel.save();

      const fs = require('fs');
      const path = require('path');
      const pastaAssinaturas = path.join(__dirname, '..', 'uploads', 'assinaturas');
      fs.mkdirSync(pastaAssinaturas, { recursive: true });
      const nomeArquivo = `emprestimo-${emprestimo.id}-demo.png`;
      fs.writeFileSync(path.join(pastaAssinaturas, nomeArquivo), Buffer.from(ASSINATURA_DEMO_BASE64, 'base64'));
      await Assinatura.create({ emprestimoId: emprestimo.id, arquivo: `assinaturas/${nomeArquivo}` });

      console.log('Emprestimo de demonstracao (com assinatura) garantido.');
    }
  }

  console.log('\nSeed concluido com sucesso.');
  console.log(`Login admin: ${adminEmail} / ${adminSenha}`);
  console.log('Login servidor: servidor@ifba.edu.br / servidor123');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Falha ao executar o seed:', err);
    process.exit(1);
  });
