const { Op } = require('sequelize');
const {
  sequelize,
  Distribuicao,
  Exemplar,
  Aluno,
  Turma,
  Devolucao,
} = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Recalcula (e persiste, se necessario) o status de uma distribuicao:
 * - 'devolvido' se ja existe Devolucao associada
 * - 'atrasado' se hoje > dataPrevistaDevolucao e ainda nao devolvido
 * - 'emAndamento' caso contrario
 */
async function recalcularStatus(distribuicao) {
  if (distribuicao.status === 'devolvido') {
    return distribuicao;
  }

  const hoje = new Date();
  const prevista = new Date(`${distribuicao.dataPrevistaDevolucao}T23:59:59`);
  const novoStatus = hoje > prevista ? 'atrasado' : 'emAndamento';

  if (novoStatus !== distribuicao.status) {
    distribuicao.status = novoStatus;
    await distribuicao.save();
  }

  return distribuicao;
}

/**
 * Atualiza o status de todas as distribuicoes ainda nao devolvidas
 * (usado antes de listagens/relatorios/dashboard para refletir atrasos em tempo real).
 */
async function atualizarStatusEmAberto() {
  const emAberto = await Distribuicao.findAll({
    where: { status: { [Op.ne]: 'devolvido' } },
  });
  await Promise.all(emAberto.map((d) => recalcularStatus(d)));
}

async function criarIndividual({ alunoId, exemplarId, dataPrevistaDevolucao, usuarioResponsavelId }) {
  return sequelize.transaction(async (t) => {
    const aluno = await Aluno.findByPk(alunoId, { transaction: t });
    if (!aluno) throw ApiError.notFound('Aluno nao encontrado');

    const exemplar = await Exemplar.findByPk(exemplarId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!exemplar) throw ApiError.notFound('Exemplar nao encontrado');

    if (exemplar.status !== 'disponivel') {
      throw ApiError.conflict(`Exemplar nao esta disponivel (status atual: ${exemplar.status})`);
    }

    const distribuicao = await Distribuicao.create(
      {
        alunoId,
        exemplarId,
        dataPrevistaDevolucao,
        status: 'emAndamento',
        usuarioResponsavelId,
      },
      { transaction: t }
    );

    exemplar.status = 'distribuido';
    await exemplar.save({ transaction: t });

    return distribuicao;
  });
}

/**
 * Distribuicao em lote (kit) por turma: para cada livro informado, tenta
 * alocar um exemplar 'disponivel' para cada aluno da turma. Retorna um
 * relatorio detalhado de sucessos e falhas (ex.: falta de exemplares).
 */
async function criarKit({ turmaId, livroIds, dataPrevistaDevolucao, usuarioResponsavelId }) {
  const turma = await Turma.findByPk(turmaId);
  if (!turma) throw ApiError.notFound('Turma nao encontrada');

  const alunos = await Aluno.findAll({ where: { turmaId }, order: [['nome', 'ASC']] });
  if (alunos.length === 0) {
    throw ApiError.badRequest('A turma nao possui alunos cadastrados');
  }

  const sucesso = [];
  const falhas = [];

  for (const livroId of livroIds) {
    for (const aluno of alunos) {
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
              alunoId: aluno.id,
              exemplarId: exemplar.id,
              dataPrevistaDevolucao,
              status: 'emAndamento',
              usuarioResponsavelId,
            },
            { transaction: t }
          );

          exemplar.status = 'distribuido';
          await exemplar.save({ transaction: t });

          return novaDistribuicao;
        });

        sucesso.push({
          alunoId: aluno.id,
          alunoNome: aluno.nome,
          livroId,
          distribuicaoId: distribuicao.id,
          exemplarId: distribuicao.exemplarId,
        });
      } catch (err) {
        falhas.push({
          alunoId: aluno.id,
          alunoNome: aluno.nome,
          livroId,
          motivo: err.message || 'Falha ao distribuir exemplar',
        });
      }
    }
  }

  return {
    turmaId,
    totalAlunos: alunos.length,
    totalLivros: livroIds.length,
    totalDistribuido: sucesso.length,
    totalFalhas: falhas.length,
    sucesso,
    falhas,
  };
}

async function cancelar(id) {
  const distribuicao = await Distribuicao.findByPk(id, { include: [{ model: Devolucao, as: 'devolucao' }] });
  if (!distribuicao) throw ApiError.notFound('Distribuicao nao encontrada');

  if (distribuicao.devolucao) {
    throw ApiError.conflict('Nao e possivel cancelar uma distribuicao ja devolvida');
  }

  return sequelize.transaction(async (t) => {
    const exemplar = await Exemplar.findByPk(distribuicao.exemplarId, { transaction: t });
    if (exemplar && exemplar.status === 'distribuido') {
      exemplar.status = 'disponivel';
      await exemplar.save({ transaction: t });
    }
    await distribuicao.destroy({ transaction: t });
  });
}

module.exports = {
  recalcularStatus,
  atualizarStatusEmAberto,
  criarIndividual,
  criarKit,
  cancelar,
};
