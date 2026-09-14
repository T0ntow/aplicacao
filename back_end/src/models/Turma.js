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
    curso: {
      type: DataTypes.STRING(150),
      allowNull: false,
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
