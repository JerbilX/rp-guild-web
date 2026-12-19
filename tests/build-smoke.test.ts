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
});
