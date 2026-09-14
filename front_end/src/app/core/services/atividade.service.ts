import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AtividadeRecente } from '../models';
import { Distribuicao } from '../models/distribuicao.model';
import { Devolucao } from '../models/devolucao.model';
import { DistribuicaoService } from './distribuicao.service';
import { DevolucaoService } from './devolucao.service';

/**
 * Monta o feed de "atividades recentes" a partir de dados reais de
 * distribuições e devoluções já existentes na API (sem endpoint dedicado).
 */
@Injectable({ providedIn: 'root' })
export class AtividadeService {
  private readonly distribuicaoService = inject(DistribuicaoService);
  private readonly devolucaoService = inject(DevolucaoService);

  listar(limite?: number): Observable<AtividadeRecente[]> {
    return forkJoin({
      distribuicoes: this.distribuicaoService
        .listar()
        .pipe(catchError(() => of({ data: [] as Distribuicao[], total: 0 }))),
      devolucoes: this.devolucaoService.listar().pipe(catchError(() => of({ data: [] as Devolucao[], total: 0 })))
    }).pipe(
      map(({ distribuicoes, devolucoes }) => {
        const itensDistribuicao: AtividadeRecente[] = distribuicoes.data.map((d) => ({
          tipo: 'distribuicao',
          titulo: 'Nova Distribuição',
          descricao: `${d.exemplar?.livro?.titulo ?? 'Exemplar'} entregue a ${d.aluno?.nome ?? 'aluno'}${
            d.aluno?.turma ? ` (${d.aluno.turma.nome})` : ''
          }.`,
          data: new Date(d.dataDistribuicao),
          autor: d.usuarioResponsavel?.nome
        }));

        const itensDevolucao: AtividadeRecente[] = devolucoes.data.map((dv) => {
          let tipo: AtividadeRecente['tipo'] = 'devolucao-ok';
          let titulo = 'Devolução processada';
          if (dv.perdido) {
            tipo = 'devolucao-perda';
            titulo = 'Registro de Extravio';
          } else if (dv.estadoFisicoDevolucao === 'danificado') {
            tipo = 'devolucao-dano';
            titulo = 'Registro de Dano';
          } else if (dv.atrasada) {
            titulo = 'Devolução processada (atrasada)';
          }

          const livro = dv.distribuicao?.exemplar?.livro?.titulo ?? 'Exemplar';
          const aluno = dv.distribuicao?.aluno?.nome ?? 'aluno';
          const turma = dv.distribuicao?.aluno?.turma?.nome;

          return {
            tipo,
            titulo,
            descricao: `${livro} devolvido por ${aluno}${turma ? ` (${turma})` : ''}.`,
            data: new Date(dv.dataDevolucao),
            autor: dv.usuarioResponsavel?.nome
          };
        });

        const todas = [...itensDistribuicao, ...itensDevolucao].sort((a, b) => b.data.getTime() - a.data.getTime());
        return limite ? todas.slice(0, limite) : todas;
      })
    );
  }
}
