const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Assinatura digital capturada no tablet no momento do emprestimo.
 * A imagem (PNG, base64 recebido do canvas de assinatura) e salva em
 * disco (uploads/assinaturas); aqui guardamos apenas o caminho do arquivo.
 */
const Assinatura = sequelize.define(
  'Assinatura',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    emprestimoId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'emprestimo_id',
    },
    arquivo: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    dataHora: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'data_hora',
    },
  },
  {
    tableName: 'assinaturas',
    timestamps: true,
  }
);

module.exports = Assinatura;
