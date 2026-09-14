const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Turma = sequelize.define(
  'Turma',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    cursoId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'curso_id',
    },
    anoSerieId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'ano_serie_id',
    },
    anoLetivo: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'turmas',
    timestamps: true,
  }
);

module.exports = Turma;
