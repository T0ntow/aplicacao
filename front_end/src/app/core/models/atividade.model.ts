export type TipoAtividade = 'distribuicao' | 'devolucao-ok' | 'devolucao-dano' | 'devolucao-perda';

export interface AtividadeRecente {
  tipo: TipoAtividade;
  titulo: string;
  descricao: string;
  data: Date;
  autor?: string;
}
