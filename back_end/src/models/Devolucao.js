const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { ESTADOS_FISICOS } = require('./Exemplar');

const Devolucao = sequelize.define(
  'Devolucao',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    distribuicaoId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'distribuicao_id',
    },
    dataDevolucao: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'data_devolucao',
    },
    estadoFisicoDevolucao: {
      type: DataTypes.ENUM('novo', 'bom', 'regular', 'danificado'),
      allowNull: false,
      field: 'estado_fisico_devolucao',
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    atrasada: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    perdido: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    usuarioResponsavelId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'usuario_responsavel_id',
    },
  },
  {
    tableName: 'devolucoes',
    timestamps: true,
  }
);

module.exports = Devolucao;
