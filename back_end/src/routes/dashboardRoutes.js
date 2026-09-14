const { Router } = require('express');
const { autenticar } = require('../middlewares/auth');
const dashboardController = require('../controllers/dashboardController');

const router = Router();

router.use(autenticar);

router.get('/resumo', dashboardController.resumo);

module.exports = router;
