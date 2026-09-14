const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Curso = sequelize.define(
  'Curso',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nome: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: 'cursos',
    timestamps: true,
  }
);

module.exports = Curso;
