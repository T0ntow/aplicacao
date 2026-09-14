const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const STATUS_DISTRIBUICAO = ['emAndamento', 'devolvido', 'atrasado'];

const Distribuicao = sequelize.define(
  'Distribuicao',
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
    exemplarId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'exemplar_id',
    },
    dataDistribuicao: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'data_distribuicao',
    },
    dataPrevistaDevolucao: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'data_prevista_devolucao',
    },
    status: {
      type: DataTypes.ENUM(...STATUS_DISTRIBUICAO),
      allowNull: false,
      defaultValue: 'emAndamento',
    },
    usuarioResponsavelId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'usuario_responsavel_id',
    },
    emprestimoId: {
      // Agrupa esta distribuicao a um Emprestimo (varios livros entregues de
      // uma vez, com uma unica assinatura). Nulo para distribuicoes criadas
      // pelos fluxos antigos (individual avulsa ou kit por turma).
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'emprestimo_id',
    },
  },
  {
    tableName: 'distribuicoes',
    timestamps: true,
  }
);

Distribuicao.STATUS_DISTRIBUICAO = STATUS_DISTRIBUICAO;

module.exports = Distribuicao;
