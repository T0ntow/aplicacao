import { environment } from '../../../environments/environment';

/** Base de arquivos estáticos do backend (mesma origem da API, sem o sufixo /api). */
const UPLOADS_BASE_URL = environment.apiUrl.replace(/\/api\/?$/, '');

/**
 * Monta a URL completa de um arquivo servido em /uploads/... (foto de aluno, assinatura de
 * empréstimo etc.), a partir do caminho relativo retornado pela API (ex: "/uploads/alunos/x.png").
 * Retorna null quando o caminho de entrada é nulo/vazio.
 */
export function uploadUrl(caminho: string | null | undefined): string | null {
  if (!caminho) {
    return null;
  }
  if (/^https?:\/\//i.test(caminho)) {
    return caminho;
  }
  return `${UPLOADS_BASE_URL}${caminho.startsWith('/') ? '' : '/'}${caminho}`;
}
