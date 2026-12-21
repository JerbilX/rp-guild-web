// Ref: docs/adr/0001-astro-estatico-y-ruta-ssr-fase-2.md
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lore = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/lore' }),
  schema: z.object({
    titulo: z.string().min(1),
    resumen: z.string().min(1),
    orden: z.number().int().positive(),
    epoca: z.string().min(1).optional(),
  }),
});

const reglas = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/reglas' }),
  schema: z.object({
    titulo: z.string().min(1),
    resumen: z.string().min(1),
    orden: z.number().int().positive(),
    severidad: z.enum(['obligatoria', 'conducta', 'interpretacion']),
  }),
});

const eventos = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/eventos' }),
  schema: z.object({
    titulo: z.string().min(1),
    resumen: z.string().min(1),
    fecha: z.coerce.date(),
    ubicacion: z.string().min(1),
    estado: z.enum(['proximo', 'en-curso', 'finalizado']),
  }),
});

const roster = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/roster' }),
  schema: z.object({
    nombre: z.string().min(1),
    alias: z.string().min(1),
    rango: z.enum([
      'Speaker',
      'Silencer',
      'Executioner',
      'Dark Executioner',
      'Assassin',
      'Eliminator',
      'Slayer',
      'Murderer',
      'New Blade',
    ]),
    especialidad: z.string().min(1),
    estado: z.enum(['activo', 'ausente', 'desaparecido']),
    orden: z.number().int().positive(),
  }),
});

const ranks = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/ranks' }),
  schema: z.object({
    name: z.string().min(1),
    orden: z.number().int().positive(),
    requirements: z.array(z.string().min(1)).default([]),
  }),
});

export const collections = { lore, reglas, eventos, roster, ranks };
