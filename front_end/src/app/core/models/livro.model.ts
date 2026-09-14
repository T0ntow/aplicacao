export interface Livro {
  id: number;
  titulo: string;
  autor: string;
  disciplina: string;
  editora: string;
  anoEdicao: number;
  quantidadeTotal: number;
  contagemExemplares?: {
    disponivel?: number;
    distribuido?: number;
    perdido?: number;
    baixado?: number;
  };
}

export type LivroPayload = Omit<Livro, 'id' | 'contagemExemplares'>;
