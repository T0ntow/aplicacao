import { AnoSerie } from './ano-serie.model';

export interface Livro {
  id: number;
  titulo: string;
  autor: string;
  disciplina: string;
  editora: string;
  anoEdicao: number;
  quantidadeTotal: number;
  anoSerieId?: number | null;
  anoSerie?: AnoSerie | null;
  contagemExemplares?: {
    disponivel?: number;
    distribuido?: number;
    perdido?: number;
    baixado?: number;
  };
}

export type LivroPayload = Omit<Livro, 'id' | 'contagemExemplares' | 'anoSerie'>;
