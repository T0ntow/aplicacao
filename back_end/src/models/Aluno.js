const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Aluno = sequelize.define(
  'Aluno',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nome: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    matricula: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    turmaId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'turma_id',
    },
    fotoUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'foto_url',
    },
  },
  {
    tableName: 'alunos',
    timestamps: true,
  }
);

module.exports = Aluno;
