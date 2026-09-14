const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const alunoController = require('../controllers/alunoController');

const router = Router();

router.use(autenticar);

router.get('/', alunoController.listar);

router.post(
  '/',
  [
    body('nome').trim().notEmpty().withMessage('Nome do aluno e obrigatorio'),
    body('matricula').trim().notEmpty().withMessage('Matricula e obrigatoria'),
    body('turmaId').isInt().withMessage('turmaId deve ser um numero inteiro'),
  ],
  validate,
  alunoController.criar
);

router.get('/:id', param('id').isInt(), validate, alunoController.obter);

router.put('/:id', param('id').isInt(), validate, alunoController.atualizar);

router.delete('/:id', autorizar('admin'), param('id').isInt(), validate, alunoController.remover);

module.exports = router;
