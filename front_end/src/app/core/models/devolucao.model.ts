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

export interface DevolucaoLoteItemPayload {
  distribuicaoId: number;
  estadoFisicoDevolucao: EstadoFisico;
  perdido?: boolean;
  observacoes?: string;
}

export interface DevolucaoLotePayload {
  itens: DevolucaoLoteItemPayload[];
}

export interface DevolucaoLoteItemResultadoSucesso {
  distribuicaoId: number;
  devolucaoId: number;
}

export interface DevolucaoLoteItemResultadoFalha {
  distribuicaoId: number;
  motivo: string;
}

export interface DevolucaoLoteResultado {
  totalProcessado: number;
  sucesso: DevolucaoLoteItemResultadoSucesso[];
  falhas: DevolucaoLoteItemResultadoFalha[];
}
