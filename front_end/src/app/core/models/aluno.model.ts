import { Turma } from './turma.model';

export interface Aluno {
  id: number;
  nome: string;
  matricula: string;
  turmaId: number;
  turma?: Turma;
  fotoUrl: string | null;
}

export type AlunoPayload = Omit<Aluno, 'id' | 'turma' | 'fotoUrl'>;

export interface ImportacaoLinha {
  numeroLinha: number;
  nome: string | null;
  matricula: string | null;
  turma: string | null;
  curso: string | null;
  anoSerie: string | null;
  anoLetivo: number;
  erros: string[];
  valida: boolean;
  acao: 'criar' | 'atualizar';
  /** Uso apenas no front-end: permite ao usuário desmarcar uma linha válida antes de confirmar. */
  selecionada?: boolean;
}

export interface ImportacaoResumo {
  total: number;
  validas: number;
  comErro: number;
  novos: number;
  atualizacoes: number;
}

export interface ImportacaoPreviewResposta {
  linhas: ImportacaoLinha[];
  resumo: ImportacaoResumo;
}

export interface ImportacaoConfirmarResposta {
  criados: { linha: number; matricula: string }[];
  atualizados: { linha: number; matricula: string }[];
  falhas: { linha: number; motivo: string }[];
}
