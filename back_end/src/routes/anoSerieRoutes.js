const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const anoSerieController = require('../controllers/anoSerieController');

const router = Router();

router.use(autenticar);

router.get('/', anoSerieController.listar);

router.post(
  '/',
  [
    body('nome').trim().notEmpty().withMessage('Nome do ano/serie e obrigatorio'),
    body('ordem').optional().isInt(),
  ],
  validate,
  anoSerieController.criar
);

router.get('/:id', param('id').isInt(), validate, anoSerieController.obter);

router.put(
  '/:id',
  [param('id').isInt(), body('nome').optional().trim().notEmpty(), body('ordem').optional().isInt()],
  validate,
  anoSerieController.atualizar
);

router.delete('/:id', autorizar('admin'), param('id').isInt(), validate, anoSerieController.remover);

module.exports = router;
