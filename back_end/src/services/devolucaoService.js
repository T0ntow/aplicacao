const { sequelize, Distribuicao, Devolucao, Exemplar } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Registra a devolucao de uma distribuicao:
 * - cria o registro de Devolucao
 * - atualiza o exemplar: 'disponivel' se estado in (novo,bom,regular);
 *   'danificado' se estadoFisicoDevolucao=danificado; 'perdido' se flag perdido=true
 * - marca a distribuicao como 'devolvido'
 * - calcula se houve atraso comparando com dataPrevistaDevolucao
 */
async function registrar({ distribuicaoId, estadoFisicoDevolucao, observacoes, perdido, usuarioResponsavelId }) {
  return sequelize.transaction(async (t) => {
    const distribuicao = await Distribuicao.findByPk(distribuicaoId, {
      include: [{ model: Devolucao, as: 'devolucao' }],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!distribuicao) throw ApiError.notFound('Distribuicao nao encontrada');
    if (distribuicao.devolucao) throw ApiError.conflict('Esta distribuicao ja possui devolucao registrada');

    const exemplar = await Exemplar.findByPk(distribuicao.exemplarId, { transaction: t });
    if (!exemplar) throw ApiError.notFound('Exemplar da distribuicao nao encontrado');

    const agora = new Date();
    const prevista = new Date(`${distribuicao.dataPrevistaDevolucao}T23:59:59`);
    const atrasada = agora > prevista;

    const devolucao = await Devolucao.create(
      {
        distribuicaoId,
        dataDevolucao: agora,
        estadoFisicoDevolucao,
        observacoes: observacoes || null,
        atrasada,
        perdido: Boolean(perdido),
        usuarioResponsavelId,
      },
      { transaction: t }
    );

    if (perdido) {
      exemplar.status = 'perdido';
    } else if (estadoFisicoDevolucao === 'danificado') {
      // O enum de status do exemplar (disponivel|distribuido|perdido|baixado) nao possui
      // um valor "danificado": a condicao fisica danificada e registrada em estadoFisico,
      // e o exemplar e retirado de circulacao (status = 'baixado') ate ser avaliado/baixado.
      exemplar.estadoFisico = 'danificado';
      exemplar.status = 'baixado';
    } else {
      exemplar.estadoFisico = estadoFisicoDevolucao;
      exemplar.status = 'disponivel';
    }
    await exemplar.save({ transaction: t });

    distribuicao.status = 'devolvido';
    await distribuicao.save({ transaction: t });

    return devolucao;
  });
}

module.exports = { registrar };
