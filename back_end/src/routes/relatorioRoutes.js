const { Router } = require('express');
const { autenticar } = require('../middlewares/auth');
const relatorioController = require('../controllers/relatorioController');

const router = Router();

router.use(autenticar);

router.get('/acervo', relatorioController.acervo);
router.get('/distribuicoes', relatorioController.distribuicoes);
router.get('/atrasos', relatorioController.atrasos);

module.exports = router;
