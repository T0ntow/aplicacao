export interface Turma {
  id: number;
  nome: string;
  curso: string;
  anoLetivo: number;
}

export type TurmaPayload = Omit<Turma, 'id'>;
