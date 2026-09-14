import { TipoAtividade } from '../../core/models';

export function tempoRelativo(data: Date): string {
  const diffMs = Date.now() - data.getTime();
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return 'Agora mesmo';
  if (diffMin < 60) return `Há ${diffMin} min`;
  const diffHoras = Math.round(diffMin / 60);
  if (diffHoras < 24) return `Há ${diffHoras} hora${diffHoras > 1 ? 's' : ''}`;
  const diffDias = Math.round(diffHoras / 24);
  return `Há ${diffDias} dia${diffDias > 1 ? 's' : ''}`;
}

export function atividadeDotClass(tipo: TipoAtividade): string {
  switch (tipo) {
    case 'devolucao-dano':
    case 'devolucao-perda':
      return 'atividade-dot--danger';
    default:
      return 'atividade-dot--info';
  }
}

export function atividadeChipClass(tipo: TipoAtividade): string {
  switch (tipo) {
    case 'devolucao-dano':
    case 'devolucao-perda':
      return 'status-chip--danger';
    case 'devolucao-ok':
      return 'status-chip--success';
    default:
      return 'status-chip--info';
  }
}

export function atividadeTipoLabel(tipo: TipoAtividade): string {
  switch (tipo) {
    case 'distribuicao':
      return 'Distribuição';
    case 'devolucao-dano':
      return 'Dano';
    case 'devolucao-perda':
      return 'Extravio';
    default:
      return 'Devolução';
  }
}
