const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const authController = require('../controllers/authController');

const router = Router();

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email invalido'),
    body('senha').notEmpty().withMessage('Senha e obrigatoria'),
  ],
  validate,
  authController.login
);

router.post(
  '/register',
  autenticar,
  autorizar('admin'),
  [
    body('nome').trim().notEmpty().withMessage('Nome e obrigatorio'),
    body('email').isEmail().withMessage('Email invalido'),
    body('senha').isLength({ min: 6 }).withMessage('Senha deve ter no minimo 6 caracteres'),
    body('perfil').isIn(['admin', 'servidor']).withMessage('Perfil deve ser "admin" ou "servidor"'),
  ],
  validate,
  authController.register
);

router.get('/me', autenticar, authController.me);

module.exports = router;
