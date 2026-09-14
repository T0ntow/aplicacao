const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const turmaController = require('../controllers/turmaController');

const router = Router();

router.use(autenticar);

router.get('/', turmaController.listar);

router.post(
  '/',
  [
    body('nome').trim().notEmpty().withMessage('Nome da turma e obrigatorio'),
    body('cursoId').optional().isInt(),
    body('curso').optional().trim().notEmpty(),
    body('anoSerieId').optional().isInt(),
    body('anoSerie').optional().trim().notEmpty(),
    body('anoLetivo').isInt().withMessage('Ano letivo deve ser um numero inteiro'),
  ],
  validate,
  turmaController.criar
);

router.get('/:id', param('id').isInt(), validate, turmaController.obter);

router.put(
  '/:id',
  [
    param('id').isInt(),
    body('cursoId').optional().isInt(),
    body('anoSerieId').optional().isInt(),
    body('anoLetivo').optional().isInt(),
  ],
  validate,
  turmaController.atualizar
);

router.delete('/:id', autorizar('admin'), param('id').isInt(), validate, turmaController.remover);

router.get('/:id/alunos', param('id').isInt(), validate, turmaController.listarAlunos);

module.exports = router;
