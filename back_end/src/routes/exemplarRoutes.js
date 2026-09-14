const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const exemplarController = require('../controllers/exemplarController');

const router = Router();

router.use(autenticar);

router.get('/:id', param('id').isInt(), validate, exemplarController.obter);

router.put(
  '/:id',
  [
    param('id').isInt(),
    body('estadoFisico').optional().isIn(['novo', 'bom', 'regular', 'danificado']).withMessage('estadoFisico invalido'),
    body('status')
      .optional()
      .isIn(['disponivel', 'distribuido', 'perdido', 'baixado'])
      .withMessage('status invalido'),
  ],
  validate,
  exemplarController.atualizar
);

router.delete('/:id', autorizar('admin'), param('id').isInt(), validate, exemplarController.remover);

module.exports = router;
