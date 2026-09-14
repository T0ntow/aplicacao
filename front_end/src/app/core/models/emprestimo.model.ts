import { Aluno } from './aluno.model';
import { Distribuicao } from './distribuicao.model';
import { Livro } from './livro.model';

export type StatusLivroPrevisto = 'pendente' | 'emprestado' | 'devolvido';

export interface LivroPrevisto {
  livro: Livro;
  status: StatusLivroPrevisto;
  distribuicaoId: number | null;
}

export interface EmprestimoPayload {
  alunoId: number;
  livroIds: number[];
  dataPrevistaDevolucao: string;
  assinaturaBase64: string;
}

export interface EmprestimoItemSucesso {
  livroId: number;
  distribuicaoId: number;
  exemplarId: number;
}

export interface EmprestimoItemFalha {
  livroId: number;
  motivo: string;
}

export interface Emprestimo {
  id: number;
  alunoId: number;
  dataPrevistaDevolucao: string;
  createdAt?: string;
  itens: Distribuicao[];
  assinatura?: { url: string } | null;
  aluno?: Aluno;
  sucesso?: EmprestimoItemSucesso[];
  falhas?: EmprestimoItemFalha[];
}

export interface EmprestimoFiltro {
  alunoId?: number;
  turmaId?: number;
}
