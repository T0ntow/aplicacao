const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const { autenticar, autorizar } = require('../middlewares/auth');
const alunoController = require('../controllers/alunoController');
const importacaoController = require('../controllers/importacaoController');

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

// Importacao de planilha (rotas fixas — precisam vir antes de "/:id" para nao colidir)
router.post('/importar/preview', autorizar('admin'), importacaoController.previewAlunos);
router.post('/importar/confirmar', autorizar('admin'), importacaoController.confirmarAlunos);

router.get('/:id', param('id').isInt(), validate, alunoController.obter);

router.put('/:id', param('id').isInt(), validate, alunoController.atualizar);

router.delete('/:id', autorizar('admin'), param('id').isInt(), validate, alunoController.remover);

router.get('/:id/livros-previstos', param('id').isInt(), validate, alunoController.livrosPrevistos);

router.post('/:id/foto', param('id').isInt(), validate, alunoController.uploadFotoHandler);

module.exports = router;
