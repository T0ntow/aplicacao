const { sequelize, Emprestimo, Distribuicao, Exemplar, Aluno, Assinatura } = require('../models');
const ApiError = require('../utils/ApiError');
const { salvarAssinaturaBase64 } = require('../utils/uploads');

/**
 * Fluxo principal de emprestimo no tablet: um aluno recebe, de uma vez, um
 * ou mais livros (cada um vira uma Distribuicao com emprestimoId apontando
 * para um Emprestimo comum), e assina digitalmente uma unica vez para o
 * conjunto. Permite emprestimo parcial: se algum livro nao tiver exemplar
 * disponivel, os demais ainda sao entregues e a falha e reportada.
 */
async function criarEmprestimo({ alunoId, livroIds, dataPrevistaDevolucao, assinaturaBase64, usuarioResponsavelId }) {
  const aluno = await Aluno.findByPk(alunoId);
  if (!aluno) throw ApiError.notFound('Aluno nao encontrado');

  if (!Array.isArray(livroIds) || livroIds.length === 0) {
    throw ApiError.badRequest('Informe ao menos um livro (livroIds)');
  }

  const emprestimo = await Emprestimo.create({ alunoId, usuarioResponsavelId });

  const sucesso = [];
  const falhas = [];

  for (const livroId of livroIds) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const distribuicao = await sequelize.transaction(async (t) => {
        const exemplar = await Exemplar.findOne({
          where: { livroId, status: 'disponivel' },
          order: [['id', 'ASC']],
          transaction: t,
          lock: t.LOCK.UPDATE,
          skipLocked: true,
        });

        if (!exemplar) {
          throw ApiError.conflict('Nenhum exemplar disponivel para este livro');
        }

        const novaDistribuicao = await Distribuicao.create(
          {
            alunoId,
            exemplarId: exemplar.id,
            dataPrevistaDevolucao,
            status: 'emAndamento',
            usuarioResponsavelId,
            emprestimoId: emprestimo.id,
          },
          { transaction: t }
        );

        exemplar.status = 'distribuido';
        await exemplar.save({ transaction: t });

        return novaDistribuicao;
      });

      sucesso.push({ livroId, distribuicaoId: distribuicao.id, exemplarId: distribuicao.exemplarId });
    } catch (err) {
      falhas.push({ livroId, motivo: err.message || 'Falha ao entregar o livro' });
    }
  }

  const caminhoAssinatura = salvarAssinaturaBase64(assinaturaBase64, emprestimo.id);
  const assinatura = await Assinatura.create({ emprestimoId: emprestimo.id, arquivo: caminhoAssinatura });

  return { emprestimo, assinatura, sucesso, falhas };
}

module.exports = { criarEmprestimo };
