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

    expect(existsSync(join(DIST_DIR, 'guild-icon.png'))).toBe(true);
  });

  it('renderiza los 9 rangos de la Dark Brotherhood en /roster sin valores HP', () => {
    const rosterHtml = readFileSync(join(DIST_DIR, 'roster/index.html'), 'utf8');
    expect(rosterHtml).toContain('from New Blade to Speaker');

    const ranksStart = rosterHtml.indexOf('<ol class="ranks-list');
    expect(
      ranksStart,
      'Falta la lista <ol class="ranks-list"> en roster/index.html',
    ).toBeGreaterThan(-1);
    const ranksEnd = rosterHtml.indexOf('</ol>', ranksStart);
    const ranksHtml = rosterHtml.slice(ranksStart, ranksEnd);
    const expectedRanks = [
      'New Blade',
      'Murderer',
      'Slayer',
      'Eliminator',
      'Assassin',
      'Dark Executioner',
      'Executioner',
      'Silencer',
      'Speaker',
    ];

    const renderedRanks = Array.from(ranksHtml.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g), (m) =>
      m[1].trim(),
    );
    expect(renderedRanks).toEqual(expectedRanks);

    const renderedRankBadges = Array.from(ranksHtml.matchAll(/Rank\s+(\d+)<\/span>/g), (m) =>
      Number(m[1]),
    );
    expect(renderedRankBadges).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);

    expect(ranksHtml).toMatch(/Night Mother[’']s Kin/);
    expect(ranksHtml).toMatch(/Night Mother[’']s Rest/);
    expect(ranksHtml).toContain('sanctioned directly by Sithis');
    expect(ranksHtml).toContain('Guild member for at least one month (30 days)');
    expect(ranksHtml).toContain('reveals a Black Sacrament');
    expect(ranksHtml).toContain('Hold the title of Silencer for at least 60 days');
    expect(rosterHtml).not.toMatch(/\b\d+\s*HP\b/);
  });

  it('renderiza los 5 fundadores con sus rangos confirmados y lore real de Discord', () => {
    const rosterHtml = readFileSync(join(DIST_DIR, 'roster/index.html'), 'utf8');
    const expectedFounders = [
      ['Bentaan', 'Speaker'],
      ['Jakeem Al-Abah', 'Dark Executioner'],
      ['Rualy Sharturus', 'Silencer'],
      ['Xander Jiv', 'Executioner'],
      ['Ja&#39;virro', 'Assassin'],
    ];

    for (const [name, rank] of expectedFounders) {
      expect(rosterHtml, `Falta fundador ${name} en /roster`).toContain(name);
      expect(rosterHtml, `Falta rango ${rank} en /roster`).toContain(rank);
    }
    expect(rosterHtml).not.toContain('Veyra Dask');
    expect(rosterHtml).not.toContain('Tomas Kael');
    expect(rosterHtml).not.toContain('Sela Orren');
    expect(rosterHtml).toContain('Matron');
    expect(rosterHtml).toContain('Askaros Bloodhowl, Madame Red');
    expect(rosterHtml).not.toContain('Ashrose');
    expect(rosterHtml).toContain('Quintus Valerius');
    expect(rosterHtml).not.toContain('Velarius');

    const loreHtml = readFileSync(join(DIST_DIR, 'lore/index.html'), 'utf8');
    expect(loreHtml).toContain('Gold Coast Sanctuary');
    expect(loreHtml).toMatch(/Alik(?:&#39;|'|’)r Desert/);
    expect(loreHtml).toContain('Five Tenets');
    expect(loreHtml).toContain('Sithis');
    expect(loreHtml).toContain('Decree of the Black Hand');
    expect(loreHtml).toContain('sister Ravila');
    expect(loreHtml).toContain('Bangkorai border');
    expect(loreHtml).not.toContain('Ash District');

    const reglasHtml = readFileSync(join(DIST_DIR, 'reglas/index.html'), 'utf8');
    expect(reglasHtml).toContain('2nd Era, Year 589');
    expect(reglasHtml).toContain('Blade of Woe');
    expect(reglasHtml).not.toContain('Three Houses of the Candle');

    const joinHtml = readFileSync(join(DIST_DIR, 'como-unirse/index.html'), 'utf8');
    expect(joinHtml).toContain('https://discord.gg/quyzhSC847');
    expect(joinHtml).not.toContain('your-invite-here');

    const indexHtml = readFileSync(join(DIST_DIR, 'index.html'), 'utf8');
    expect(indexHtml).toContain('Hammerfell Sanctuary of the Dark Brotherhood');
    expect(indexHtml).toContain('swear to uphold the 5 Tenets');

    const eventosHtml = readFileSync(join(DIST_DIR, 'eventos/index.html'), 'utf8');
    expect(eventosHtml).toContain('Guild Meeting');
    expect(eventosHtml).toContain('2026-12-23');
    expect(eventosHtml).toContain('7:30 PM US EST');
    expect(eventosHtml).not.toContain('The Three Seals Archive');
    expect(eventosHtml).not.toContain('Night of the Unlit Lantern');
    expect(indexHtml).not.toContain('The Three Seals Archive');
    expect(indexHtml).not.toContain('Night of the Unlit Lantern');
  });
});
