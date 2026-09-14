const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Usuario } = require('../models');

const SALT_ROUNDS = 10;

function gerarToken(usuario) {
  return jwt.sign({ id: usuario.id, perfil: usuario.perfil }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

function serializarUsuario(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    perfil: usuario.perfil,
  };
}

const login = asyncHandler(async (req, res) => {
  const { email, senha } = req.body;

  const usuario = await Usuario.findOne({ where: { email } });
  if (!usuario) {
    throw ApiError.unauthorized('Credenciais invalidas');
  }

  const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
  if (!senhaValida) {
    throw ApiError.unauthorized('Credenciais invalidas');
  }

  const token = gerarToken(usuario);
  res.json({ token, usuario: serializarUsuario(usuario) });
});

const register = asyncHandler(async (req, res) => {
  const { nome, email, senha, perfil } = req.body;

  const existente = await Usuario.findOne({ where: { email } });
  if (existente) {
    throw ApiError.conflict('Ja existe um usuario com este email');
  }

  const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);
  const usuario = await Usuario.create({ nome, email, senhaHash, perfil });

  res.status(201).json(serializarUsuario(usuario));
});

const me = asyncHandler(async (req, res) => {
  const usuario = await Usuario.findByPk(req.usuario.id);
  if (!usuario) {
    throw ApiError.notFound('Usuario nao encontrado');
  }
  res.json(serializarUsuario(usuario));
});

module.exports = { login, register, me };
