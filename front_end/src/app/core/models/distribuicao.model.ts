import { Aluno } from './aluno.model';
import { Exemplar } from './exemplar.model';

export type StatusDistribuicao = 'emAndamento' | 'devolvido' | 'atrasado';

export interface Distribuicao {
  id: number;
  alunoId: number;
  exemplarId: number;
  dataDistribuicao: string;
  dataPrevistaDevolucao: string;
  status: StatusDistribuicao;
  usuarioResponsavelId: number;
  createdAt?: string;
  aluno?: Aluno;
  exemplar?: Exemplar;
  usuarioResponsavel?: { id: number; nome: string };
}

export interface DistribuicaoPayload {
  alunoId: number;
  exemplarId: number;
  dataPrevistaDevolucao: string;
}

export interface DistribuicaoKitPayload {
  turmaId: number;
  livroIds: number[];
  dataPrevistaDevolucao: string;
}

export interface DistribuicaoKitItemResultado {
  alunoId: number;
  alunoNome?: string;
  livroId: number;
  sucesso: boolean;
  mensagem?: string;
  distribuicaoId?: number;
}

export interface DistribuicaoKitResultado {
  sucesso?: DistribuicaoKitItemResultado[];
  falhas?: DistribuicaoKitItemResultado[];
  totalProcessado?: number;
}
