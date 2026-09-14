const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar } = require('../middlewares/auth');
const devolucaoController = require('../controllers/devolucaoController');

const router = Router();

router.use(autenticar);

router.post(
  '/',
  [
    body('distribuicaoId').isInt().withMessage('distribuicaoId deve ser um numero inteiro'),
    body('estadoFisicoDevolucao')
      .isIn(['novo', 'bom', 'regular', 'danificado'])
      .withMessage('estadoFisicoDevolucao invalido'),
    body('observacoes').optional().isString(),
    body('perdido').optional().isBoolean().withMessage('perdido deve ser um booleano'),
  ],
  validate,
  devolucaoController.criar
);

router.get('/', devolucaoController.listar);

router.get('/:id', param('id').isInt(), validate, devolucaoController.obter);

module.exports = router;
