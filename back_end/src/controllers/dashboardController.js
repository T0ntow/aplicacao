const asyncHandler = require('../utils/asyncHandler');
const { Livro, Exemplar, Turma, Distribuicao } = require('../models');
const distribuicaoService = require('../services/distribuicaoService');

const resumo = asyncHandler(async (req, res) => {
  // Garante que distribuicoes vencidas ja estejam marcadas como 'atrasado' antes de contar
  await distribuicaoService.atualizarStatusEmAberto();

  const [totalLivros, totalExemplares, disponiveis, distribuidos, perdidos, danificados, atrasados, turmasAtivas] =
    await Promise.all([
      Livro.count(),
      Exemplar.count(),
      Exemplar.count({ where: { status: 'disponivel' } }),
      Exemplar.count({ where: { status: 'distribuido' } }),
      Exemplar.count({ where: { status: 'perdido' } }),
      Exemplar.count({ where: { estadoFisico: 'danificado' } }),
      Distribuicao.count({ where: { status: 'atrasado' } }),
      Turma.count(),
    ]);

  res.json({
    totalLivros,
    totalExemplares,
    disponiveis,
    distribuidos,
    atrasados,
    perdidos,
    danificados,
    turmasAtivas,
  });
});

module.exports = { resumo };
