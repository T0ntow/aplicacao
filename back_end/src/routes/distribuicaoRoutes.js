const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const distribuicaoController = require('../controllers/distribuicaoController');

const router = Router();

router.use(autenticar);

router.post(
  '/',
  [
    body('alunoId').isInt().withMessage('alunoId deve ser um numero inteiro'),
    body('exemplarId').isInt().withMessage('exemplarId deve ser um numero inteiro'),
    body('dataPrevistaDevolucao').isISO8601().withMessage('dataPrevistaDevolucao deve ser uma data valida'),
  ],
  validate,
  distribuicaoController.criarIndividual
);

router.post(
  '/kit',
  [
    body('turmaId').isInt().withMessage('turmaId deve ser um numero inteiro'),
    body('livroIds').isArray({ min: 1 }).withMessage('livroIds deve ser uma lista com pelo menos um item'),
    body('livroIds.*').isInt().withMessage('livroIds deve conter apenas numeros inteiros'),
    body('dataPrevistaDevolucao').isISO8601().withMessage('dataPrevistaDevolucao deve ser uma data valida'),
  ],
  validate,
  distribuicaoController.criarKit
);

router.get('/', distribuicaoController.listar);

router.get('/:id', param('id').isInt(), validate, distribuicaoController.obter);

router.delete('/:id', autorizar('admin'), param('id').isInt(), validate, distribuicaoController.remover);

module.exports = router;
