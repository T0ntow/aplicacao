const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const cursoController = require('../controllers/cursoController');

const router = Router();

router.use(autenticar);

router.get('/', cursoController.listar);

router.post(
  '/',
  [body('nome').trim().notEmpty().withMessage('Nome do curso e obrigatorio')],
  validate,
  cursoController.criar
);

router.get('/:id', param('id').isInt(), validate, cursoController.obter);

router.put(
  '/:id',
  [param('id').isInt(), body('nome').optional().trim().notEmpty()],
  validate,
  cursoController.atualizar
);

router.delete('/:id', autorizar('admin'), param('id').isInt(), validate, cursoController.remover);

module.exports = router;
