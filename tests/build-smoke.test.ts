import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST_DIR = join(process.cwd(), 'dist');

const EXPECTED_PAGES = [
  'index.html',
  'lore/index.html',
  'reglas/index.html',
  'roster/index.html',
  'eventos/index.html',
  'como-unirse/index.html',
  'galeria/index.html',
];

describe('build smoke test', () => {
  it('genera todas las páginas estáticas esperadas en dist/', () => {
    expect(
      existsSync(DIST_DIR),
      `No existe ${DIST_DIR}. Ejecutá "npm run build" antes del smoke test.`,
    ).toBe(true);

    for (const relPath of EXPECTED_PAGES) {
      const fullPath = join(DIST_DIR, relPath);
      expect(existsSync(fullPath), `Falta página generada: ${fullPath}`).toBe(true);

      const html = readFileSync(fullPath, 'utf8');
      expect(html).toContain('<main id="contenido">');
      expect(html).toContain('lang="en"');
      expect(html).toContain('Sentinel Black Candle');
    }

    expect(existsSync(join(DIST_DIR, 'favicon.svg'))).toBe(true);
  });

  it('renderiza los 7 rangos de la Dark Brotherhood en /roster sin valores HP', () => {
    const rosterHtml = readFileSync(join(DIST_DIR, 'roster/index.html'), 'utf8');
    const expectedRanks = [
      'New Blade',
      'Murderer',
      'Slayer',
      'Eliminator',
      'Assassin',
      'Executioner',
      'Silencer',
    ];

    let lastIndex = -1;
    for (const rankName of expectedRanks) {
      const idx = rosterHtml.indexOf(rankName, lastIndex + 1);
      expect(
        idx,
        `Falta o está desordenado el rango ${rankName} en roster/index.html`,
      ).toBeGreaterThan(lastIndex);
      lastIndex = idx;
    }

    expect(rosterHtml).toMatch(/Night Mother[’']s Kin/);
    expect(rosterHtml).toMatch(/Night Mother[’']s Rest/);
    expect(rosterHtml).toContain('Guild member for at least one month (30 days)');
    expect(rosterHtml).not.toMatch(/\b\d+\s*HP\b/);
  });
});
