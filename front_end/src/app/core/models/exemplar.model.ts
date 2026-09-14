import { Livro } from './livro.model';

export type EstadoFisico = 'novo' | 'bom' | 'regular' | 'danificado';
export type StatusExemplar = 'disponivel' | 'distribuido' | 'perdido' | 'baixado';

export interface Exemplar {
  id: number;
  livroId: number;
  codigoPatrimonial: string;
  estadoFisico: EstadoFisico;
  status: StatusExemplar;
  livro?: Livro;
}

export interface ExemplarPayload {
  codigoPatrimonial: string;
  estadoFisico: EstadoFisico;
}
