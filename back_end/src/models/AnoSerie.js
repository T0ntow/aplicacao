const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Ano/serie (ex: "1 Ano", "2 Ano"). Determina quais livros (Livro.anoSerieId)
 * sao previstos para os alunos de turmas vinculadas a este ano/serie.
 */
const AnoSerie = sequelize.define(
  'AnoSerie',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nome: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    ordem: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: 'anos_series',
    timestamps: true,
  }
);

module.exports = AnoSerie;
