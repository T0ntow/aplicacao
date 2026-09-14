import { AnoSerie } from './ano-serie.model';
import { Curso } from './curso.model';

export interface Turma {
  id: number;
  nome: string;
  cursoId: number;
  anoSerieId: number;
  anoLetivo: number;
  curso: Curso;
  anoSerie: AnoSerie;
}

/** Payload de criação/edição: aceita cursoId/anoSerieId (recomendado) ou curso/anoSerie (nome livre, o backend cria automaticamente). */
export interface TurmaPayload {
  nome: string;
  anoLetivo: number;
  cursoId?: number;
  curso?: string;
  anoSerieId?: number;
  anoSerie?: string;
}
