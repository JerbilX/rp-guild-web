import { describe, expect, it } from 'vitest';
import { formatEventDate, isNavActive, sortByOrder, sortEventsByDate } from '../src/lib/guild';

describe('sortByOrder', () => {
  it('ordena entradas ascendentemente sin mutar el arreglo original', () => {
    const input = [{ data: { orden: 3 } }, { data: { orden: 1 } }, { data: { orden: 2 } }];
    const result = sortByOrder(input);

    expect(result.map((item) => item.data.orden)).toEqual([1, 2, 3]);
    expect(input.map((item) => item.data.orden)).toEqual([3, 1, 2]);
  });
});

describe('sortEventsByDate', () => {
  it('ordena eventos del más reciente al más antiguo', () => {
    const input = [
      { data: { fecha: new Date('2026-05-01T00:00:00Z'), estado: 'finalizado' as const } },
      { data: { fecha: new Date('2027-01-16T00:00:00Z'), estado: 'proximo' as const } },
      { data: { fecha: new Date('2026-12-05T00:00:00Z'), estado: 'finalizado' as const } },
    ];

    const result = sortEventsByDate(input);
    expect(result.map((item) => item.data.fecha.toISOString().slice(0, 10))).toEqual([
      '2027-01-16',
      '2026-12-05',
      '2026-05-01',
    ]);
  });
});

describe('formatEventDate', () => {
  it('formatea una fecha válida en español UTC', () => {
    const formatted = formatEventDate(new Date('2027-01-16T00:00:00Z'));
    expect(formatted).toContain('2027');
    expect(formatted.toLowerCase()).toContain('enero');
  });

  it('lanza error explícito ante fecha inválida', () => {
    expect(() => formatEventDate(new Date('invalid-date'))).toThrow(/Invalid event date/);
  });
});

describe('isNavActive', () => {
  it('detecta correctamente la ruta activa con y sin slash final', () => {
    expect(isNavActive('/', '/')).toBe(true);
    expect(isNavActive('/lore', '/')).toBe(false);
    expect(isNavActive('/lore/', '/lore')).toBe(true);
    expect(isNavActive('/eventos/detalle', '/eventos')).toBe(true);
    expect(isNavActive('/reglas', '/roster')).toBe(false);
  });
});
