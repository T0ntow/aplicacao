const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Livro = sequelize.define(
  'Livro',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    titulo: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    autor: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    disciplina: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    editora: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    anoEdicao: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'ano_edicao',
    },
    quantidadeTotal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'quantidade_total',
    },
    anoSerieId: {
      // Vincula o titulo a um ano/serie especifico (ex: "Historia - 1 Ano").
      // Nulo para livros ainda nao classificados (ex: acervo legado a migrar).
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'ano_serie_id',
    },
  },
  {
    tableName: 'livros',
    timestamps: true,
  }
);

module.exports = Livro;
