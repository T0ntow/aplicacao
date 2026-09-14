const sequelize = require('../config/database');

const Usuario = require('./Usuario');
const Turma = require('./Turma');
const Aluno = require('./Aluno');
const Livro = require('./Livro');
const Exemplar = require('./Exemplar');
const Distribuicao = require('./Distribuicao');
const Devolucao = require('./Devolucao');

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

module.exports = {
  sequelize,
  Usuario,
  Turma,
  Aluno,
  Livro,
  Exemplar,
  Distribuicao,
  Devolucao,
};
