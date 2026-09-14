const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ESTADOS_FISICOS = ['novo', 'bom', 'regular', 'danificado'];
const STATUS_EXEMPLAR = ['disponivel', 'distribuido', 'perdido', 'baixado'];

const Exemplar = sequelize.define(
  'Exemplar',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    livroId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'livro_id',
    },
    codigoPatrimonial: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      field: 'codigo_patrimonial',
    },
    estadoFisico: {
      type: DataTypes.ENUM(...ESTADOS_FISICOS),
      allowNull: false,
      defaultValue: 'novo',
      field: 'estado_fisico',
    },
    status: {
      type: DataTypes.ENUM(...STATUS_EXEMPLAR),
      allowNull: false,
      defaultValue: 'disponivel',
    },
  },
  {
    tableName: 'exemplares',
    timestamps: true,
  }
);

Exemplar.ESTADOS_FISICOS = ESTADOS_FISICOS;
Exemplar.STATUS_EXEMPLAR = STATUS_EXEMPLAR;

module.exports = Exemplar;
