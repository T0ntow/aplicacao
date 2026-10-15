/**
 * Utilitários para montar avatares circulares com iniciais (pessoas) a partir de um nome,
 * reutilizados nas telas de listagem (Alunos, Distribuições, Topbar) no novo visual.
 */

/** Extrai as iniciais (até 2 letras) de um nome completo. */
export function obterIniciais(nome: string | null | undefined): string {
  if (!nome) {
    return '?';
  }
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) {
    return '?';
  }
  if (partes.length === 1) {
    return partes[0].substring(0, 2).toUpperCase();
  }
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

const TOTAL_CORES_AVATAR = 6;

/** Deriva, de forma determinística, um índice de 1 a 6 (classes .avatar-circle--N) a partir do nome. */
export function corAvatarClasse(nome: string | null | undefined): string {
  const texto = nome || '?';
  let hash = 0;
  for (let i = 0; i < texto.length; i++) {
    hash = (hash * 31 + texto.charCodeAt(i)) >>> 0;
  }
  const indice = (hash % TOTAL_CORES_AVATAR) + 1;
  return `avatar-circle--${indice}`;
}
