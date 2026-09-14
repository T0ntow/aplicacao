const { Router } = require('express');

const authRoutes = require('./authRoutes');
const turmaRoutes = require('./turmaRoutes');
const alunoRoutes = require('./alunoRoutes');
const livroRoutes = require('./livroRoutes');
const exemplarRoutes = require('./exemplarRoutes');
const distribuicaoRoutes = require('./distribuicaoRoutes');
const devolucaoRoutes = require('./devolucaoRoutes');
const relatorioRoutes = require('./relatorioRoutes');
const dashboardRoutes = require('./dashboardRoutes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/turmas', turmaRoutes);
router.use('/alunos', alunoRoutes);
router.use('/livros', livroRoutes);
router.use('/exemplares', exemplarRoutes);
router.use('/distribuicoes', distribuicaoRoutes);
router.use('/devolucoes', devolucaoRoutes);
router.use('/relatorios', relatorioRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
