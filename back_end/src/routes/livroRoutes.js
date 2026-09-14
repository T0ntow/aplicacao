const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const livroController = require('../controllers/livroController');
const exemplarController = require('../controllers/exemplarController');

const router = Router();

router.use(autenticar);

router.get('/', livroController.listar);

router.post(
  '/',
  [
    body('titulo').trim().notEmpty().withMessage('Titulo e obrigatorio'),
    body('autor').trim().notEmpty().withMessage('Autor e obrigatorio'),
    body('disciplina').trim().notEmpty().withMessage('Disciplina e obrigatoria'),
    body('quantidadeTotal').optional().isInt({ min: 0 }).withMessage('quantidadeTotal deve ser um inteiro >= 0'),
    body('anoSerieId').optional({ nullable: true }).isInt().withMessage('anoSerieId deve ser um numero inteiro'),
  ],
  validate,
  livroController.criar
);

router.get('/:id', param('id').isInt(), validate, livroController.obter);

router.put(
  '/:id',
  [param('id').isInt(), body('anoSerieId').optional({ nullable: true }).isInt()],
  validate,
  livroController.atualizar
);

router.delete('/:id', autorizar('admin'), param('id').isInt(), validate, livroController.remover);

// Exemplares aninhados sob livros
router.get('/:livroId/exemplares', param('livroId').isInt(), validate, exemplarController.listarPorLivro);

router.post(
  '/:livroId/exemplares',
  [
    param('livroId').isInt(),
    body('codigoPatrimonial').trim().notEmpty().withMessage('codigoPatrimonial e obrigatorio'),
    body('estadoFisico')
      .optional()
      .isIn(['novo', 'bom', 'regular', 'danificado'])
      .withMessage('estadoFisico invalido'),
  ],
  validate,
  exemplarController.criarPorLivro
);

module.exports = router;
