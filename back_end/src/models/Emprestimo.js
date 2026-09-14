const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Cabecalho de um "evento" de emprestimo: um aluno recebe, de uma vez,
 * um ou mais livros (cada um virando uma Distribuicao com emprestimoId
 * apontando para este registro), com uma unica assinatura digital.
 *
 * Distribuicoes criadas pelos fluxos antigos (individual avulsa ou kit
 * por turma) continuam existindo com emprestimoId nulo — este cabecalho
 * e uma adicao para o novo fluxo "empréstimo por aluno" com assinatura.
 */
const Emprestimo = sequelize.define(
  'Emprestimo',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    alunoId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'aluno_id',
    },
    dataHora: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'data_hora',
    },
    usuarioResponsavelId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'usuario_responsavel_id',
    },
  },
  {
    tableName: 'emprestimos',
    timestamps: true,
  }
);

module.exports = Emprestimo;
