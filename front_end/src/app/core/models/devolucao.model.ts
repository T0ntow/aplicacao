import { Distribuicao } from './distribuicao.model';
import { EstadoFisico } from './exemplar.model';

export interface Devolucao {
  id: number;
  distribuicaoId: number;
  dataDevolucao: string;
  estadoFisicoDevolucao: EstadoFisico;
  observacoes?: string;
  atrasada: boolean;
  perdido: boolean;
  usuarioResponsavelId: number;
  distribuicao?: Distribuicao;
  usuarioResponsavel?: { id: number; nome: string };
}

export interface DevolucaoPayload {
  distribuicaoId: number;
  estadoFisicoDevolucao: EstadoFisico;
  observacoes?: string;
  perdido?: boolean;
}
