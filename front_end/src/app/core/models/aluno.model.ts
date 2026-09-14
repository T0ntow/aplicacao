import { Turma } from './turma.model';

export interface Aluno {
  id: number;
  nome: string;
  matricula: string;
  turmaId: number;
  turma?: Turma;
}

export type AlunoPayload = Omit<Aluno, 'id' | 'turma'>;
