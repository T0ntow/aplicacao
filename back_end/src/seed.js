/**
 * Script de seed: cria um usuario administrador padrao e um conjunto de
 * dados de exemplo (turmas, alunos, livros e exemplares) para facilitar
 * testes e a demonstracao do sistema no TCC.
 *
 * Uso: npm run seed
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Usuario, Turma, Aluno, Livro, Exemplar } = require('./models');

const SALT_ROUNDS = 10;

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

  const [turma1] = await Turma.findOrCreate({
    where: { nome: '1º Ano A - Informatica', anoLetivo: 2026 },
    defaults: { nome: '1º Ano A - Informatica', curso: 'Tecnico em Informatica', anoLetivo: 2026 },
  });

  const [turma2] = await Turma.findOrCreate({
    where: { nome: '2º Ano B - Eletrotecnica', anoLetivo: 2026 },
    defaults: { nome: '2º Ano B - Eletrotecnica', curso: 'Tecnico em Eletrotecnica', anoLetivo: 2026 },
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
    },
    {
      titulo: 'Introducao a Programacao',
      autor: 'Maria Fonseca',
      disciplina: 'Informatica',
      editora: 'Editora Tecnica',
      anoEdicao: 2023,
      quantidadeTotal: 5,
    },
    {
      titulo: 'Fisica Aplicada',
      autor: 'Carlos Pereira',
      disciplina: 'Fisica',
      editora: 'Editora IF',
      anoEdicao: 2022,
      quantidadeTotal: 4,
    },
  ];

  const livrosCriados = [];
  for (const dadosLivro of livrosSeed) {
    // eslint-disable-next-line no-await-in-loop
    const [livro] = await Livro.findOrCreate({ where: { titulo: dadosLivro.titulo }, defaults: dadosLivro });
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
