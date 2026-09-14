const sequelize = require('../config/database');

const Usuario = require('./Usuario');
const Curso = require('./Curso');
const AnoSerie = require('./AnoSerie');
const Turma = require('./Turma');
const Aluno = require('./Aluno');
const Livro = require('./Livro');
const Exemplar = require('./Exemplar');
const Distribuicao = require('./Distribuicao');
const Devolucao = require('./Devolucao');
const Emprestimo = require('./Emprestimo');
const Assinatura = require('./Assinatura');

// Curso 1:N Turma
Curso.hasMany(Turma, { foreignKey: 'cursoId', as: 'turmas', onDelete: 'RESTRICT' });
Turma.belongsTo(Curso, { foreignKey: 'cursoId', as: 'curso' });

// AnoSerie 1:N Turma
AnoSerie.hasMany(Turma, { foreignKey: 'anoSerieId', as: 'turmas', onDelete: 'RESTRICT' });
Turma.belongsTo(AnoSerie, { foreignKey: 'anoSerieId', as: 'anoSerie' });

// AnoSerie 1:N Livro (livros previstos para aquele ano/serie)
AnoSerie.hasMany(Livro, { foreignKey: 'anoSerieId', as: 'livros' });
Livro.belongsTo(AnoSerie, { foreignKey: 'anoSerieId', as: 'anoSerie' });

// Turma 1:N Aluno
Turma.hasMany(Aluno, { foreignKey: 'turmaId', as: 'alunos', onDelete: 'RESTRICT' });
Aluno.belongsTo(Turma, { foreignKey: 'turmaId', as: 'turma' });

// Livro 1:N Exemplar
Livro.hasMany(Exemplar, { foreignKey: 'livroId', as: 'exemplares', onDelete: 'CASCADE' });
Exemplar.belongsTo(Livro, { foreignKey: 'livroId', as: 'livro' });

// Aluno 1:N Distribuicao
Aluno.hasMany(Distribuicao, { foreignKey: 'alunoId', as: 'distribuicoes' });
Distribuicao.belongsTo(Aluno, { foreignKey: 'alunoId', as: 'aluno' });

// Exemplar 1:N Distribuicao (historico); 1 exemplar pode ter varias distribuicoes ao longo do tempo
Exemplar.hasMany(Distribuicao, { foreignKey: 'exemplarId', as: 'distribuicoes' });
Distribuicao.belongsTo(Exemplar, { foreignKey: 'exemplarId', as: 'exemplar' });

// Usuario 1:N Distribuicao (responsavel pelo registro)
Usuario.hasMany(Distribuicao, { foreignKey: 'usuarioResponsavelId', as: 'distribuicoesRegistradas' });
Distribuicao.belongsTo(Usuario, { foreignKey: 'usuarioResponsavelId', as: 'usuarioResponsavel' });

// Distribuicao 1:1 Devolucao
Distribuicao.hasOne(Devolucao, { foreignKey: 'distribuicaoId', as: 'devolucao' });
Devolucao.belongsTo(Distribuicao, { foreignKey: 'distribuicaoId', as: 'distribuicao' });

// Usuario 1:N Devolucao (responsavel pelo registro)
Usuario.hasMany(Devolucao, { foreignKey: 'usuarioResponsavelId', as: 'devolucoesRegistradas' });
Devolucao.belongsTo(Usuario, { foreignKey: 'usuarioResponsavelId', as: 'usuarioResponsavel' });

// Aluno 1:N Emprestimo (RESTRICT: preserva o historico de emprestimos do aluno)
Aluno.hasMany(Emprestimo, { foreignKey: 'alunoId', as: 'emprestimos', onDelete: 'RESTRICT' });
Emprestimo.belongsTo(Aluno, { foreignKey: 'alunoId', as: 'aluno' });

// Usuario 1:N Emprestimo (responsavel pelo registro)
Usuario.hasMany(Emprestimo, { foreignKey: 'usuarioResponsavelId', as: 'emprestimosRegistrados' });
Emprestimo.belongsTo(Usuario, { foreignKey: 'usuarioResponsavelId', as: 'usuarioResponsavel' });

// Emprestimo 1:N Distribuicao (varios livros entregues de uma vez)
Emprestimo.hasMany(Distribuicao, { foreignKey: 'emprestimoId', as: 'itens' });
Distribuicao.belongsTo(Emprestimo, { foreignKey: 'emprestimoId', as: 'emprestimo' });

// Emprestimo 1:1 Assinatura
Emprestimo.hasOne(Assinatura, { foreignKey: 'emprestimoId', as: 'assinatura', onDelete: 'CASCADE' });
Assinatura.belongsTo(Emprestimo, { foreignKey: 'emprestimoId', as: 'emprestimo' });

module.exports = {
  sequelize,
  Usuario,
  Curso,
  AnoSerie,
  Turma,
  Aluno,
  Livro,
  Exemplar,
  Distribuicao,
  Devolucao,
  Emprestimo,
  Assinatura,
};
