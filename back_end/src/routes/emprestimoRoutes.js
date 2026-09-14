const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar } = require('../middlewares/auth');
const emprestimoController = require('../controllers/emprestimoController');

const router = Router();

router.use(autenticar);

router.get('/', emprestimoController.listar);

router.post(
  '/',
  [
    body('alunoId').isInt().withMessage('alunoId e obrigatorio'),
    body('livroIds').isArray({ min: 1 }).withMessage('livroIds deve ser uma lista com ao menos 1 item'),
    body('livroIds.*').isInt().withMessage('livroIds deve conter apenas numeros inteiros'),
    body('dataPrevistaDevolucao').isISO8601().withMessage('dataPrevistaDevolucao invalida'),
    body('assinaturaBase64').notEmpty().withMessage('assinaturaBase64 e obrigatoria'),
  ],
  validate,
  emprestimoController.criar
);

router.get('/:id', param('id').isInt(), validate, emprestimoController.obter);

module.exports = router;
