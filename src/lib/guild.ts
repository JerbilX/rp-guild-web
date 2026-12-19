export interface OrderedEntry {
  data: {
    orden: number;
  };
}

export interface EventEntry {
  data: {
    fecha: Date;
    estado: 'proximo' | 'en-curso' | 'finalizado';
  };
}

export const EVENT_STATUS_LABELS: Record<EventEntry['data']['estado'], string> = {
  proximo: 'Próximo',
  'en-curso': 'En curso',
  finalizado: 'Finalizado',
};

export const RULE_SEVERITY_LABELS = {
  obligatoria: 'Obligatoria',
  conducta: 'Conducta',
  interpretacion: 'Interpretación',
} as const;

export const ROSTER_STATUS_LABELS = {
  activo: 'Activo',
  ausente: 'Ausente',
  desaparecido: 'Desaparecido',
} as const;

export function sortByOrder<T extends OrderedEntry>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => a.data.orden - b.data.orden);
}

export function sortEventsByDate<T extends EventEntry>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime());
}

export function formatEventDate(date: Date, locale = 'es-ES'): string {
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid event date received in formatEventDate: ${String(date)}`);
  }

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function isNavActive(currentPath: string, targetPath: string): boolean {
  const normalize = (path: string): string => {
    if (path === '/') return '/';
    return path.endsWith('/') ? path.slice(0, -1) : path;
  };

  const current = normalize(currentPath);
  const target = normalize(targetPath);

  if (target === '/') {
    return current === '/';
  }

  return current === target || current.startsWith(`${target}/`);
}
