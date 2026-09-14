export interface Curso {
  id: number;
  nome: string;
}

export type CursoPayload = Omit<Curso, 'id'>;
