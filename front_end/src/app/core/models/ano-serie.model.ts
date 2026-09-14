export interface AnoSerie {
  id: number;
  nome: string;
  ordem: number;
}

export type AnoSeriePayload = Partial<Omit<AnoSerie, 'id'>> & { nome: string };
