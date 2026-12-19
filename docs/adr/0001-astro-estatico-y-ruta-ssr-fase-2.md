---
status: accepted
date: 2026-12-19
decision-makers: [JerbilX, Antigravity]
supersedes: []
superseded-by: []
---

# 0001 - Elección de Astro estático, CSS plano y ruta de evolución a SSR (Fase 2)

## Contexto y Planteamiento del Problema

**rp-guild-web** nace en **Fase 1** como un sitio web público e informativo para un gremio de roleplay de asesinos (Inicio, Lore, Reglas, Roster, Eventos, Cómo unirse y Galería), cuyos contenidos deben poder editarse en Markdown sin tocar código.

En **Fase 2** (fuera de alcance hoy) el sitio incorporará cuentas de usuario y múltiples personajes por cuenta (con lore, descripción e historia propios). Necesitamos un stack simple y liviano hoy (YAGNI) que no obligue a reescribir la base del proyecto cuando llegue la Fase 2.

## Impulsores de la Decisión (Decision Drivers)

- **Simplicidad y YAGNI:** Cero JavaScript innecesario en el cliente, sin base de datos ni autenticación en Fase 1.
- **Contenido editable sin código:** Lore, reglas, eventos y roster deben vivir en Markdown con validación de esquema.
- **TypeScript estricto:** Detección temprana de errores en esquemas, plantillas y utilidades.
- **Evolución incremental a Fase 2:** Poder agregar rutas dinámicas/API y renderizado en servidor sin reescribir layouts, estilos ni colecciones existentes.
- **Mantenimiento reducido:** Pocas dependencias y configuración clara para un servidor Debian propio.

## Opciones Consideradas

- **Opción 1: Astro 7 con salida estática + Content Collections + CSS plano**
  - _Pro:_ HTML estático puro por defecto (excelente rendimiento y SEO), `src/content.config.ts` con `glob` loader y validación Zod (`astro/zod`) integrado, y migración directa a SSR agregando `@astrojs/node` en Fase 2. CSS plano con variables (`:root`) evita dependencias extra y configuración de Tailwind para un diseño editorial oscuro acotado.
  - _Contra:_ Para la Fase 2 habrá que instalar `@astrojs/node` y elegir explícitamente auth/DB (documentado en backlog).
- **Opción 2: Astro + Tailwind CSS**
  - _Pro:_ Utilidades CSS rápidas para prototipado de múltiples vistas complejas.
  - _Contra:_ Añade dependencias de compilación y clases extensas en el markup que no aportan valor real en un sitio informativo de 7 secciones con un único tema oscuro coherente.
- **Opción 3: Framework SPA / Full-stack (Next.js, SvelteKit, Nuxt)**
  - _Pro:_ SSR y rutas de API desde el primer día.
  - _Contra:_ Sobredimensionado para Fase 1 (bundle JS en cliente, runtime Node permanente aunque no haya usuarios ni DB todavía).

## Decisión Adoptada

Opción elegida: **"Opción 1: Astro 7 con salida estática + Content Collections + CSS plano"**, porque entrega un sitio estático rápido, accesible y tipado en Fase 1 con el mínimo de dependencias, mantiene el contenido desacoplado en Markdown con Zod, y conserva una ruta de evolución limpia a Fase 2:

1. **Estilos (CSS plano):** Se centralizan los tokens visuales (paleta oscura, tipografía, espaciados, bordes) en `src/styles/global.css` con _custom properties_. Si en el futuro la complejidad de UI lo justifica, se puede incorporar Tailwind de forma aditiva sin romper el diseño base.
2. **Ruta a Fase 2 (SSR con `@astrojs/node`):**
   - Instalar `@astrojs/node` en modo `standalone`.
   - Configurar `output: 'server'` (o mantener prerendering por defecto con `export const prerender = false` en rutas dinámicas) y el adaptador Node en `astro.config.mjs`.
   - Mantener las páginas de Fase 1 (Inicio, Lore, Reglas, Galería) prerenderizadas y sumar endpoints/rutas de cuentas y personajes (`/api/*`, `/cuenta/*`, `/personajes/*`) reutilizando `BaseLayout.astro`, componentes y tokens CSS existentes.

### Consecuencias

- **Positivas:**
  - Despliegue trivial en Fase 1: solo archivos estáticos en `dist/`.
  - Validación en tiempo de build de todos los Markdown de lore, reglas, eventos y roster mediante Zod (`astro/zod`).
  - Cero dependencias de auth, DB o runtime de servidor mientras no se necesiten.
  - Migración a SSR sin reescritura de UI ni contenido.
- **Negativas / Trade-offs:**
  - Las clases CSS requieren disciplina de nombres semánticos (mitigado con estilos scoped en `.astro` y tokens globales en `src/styles/global.css`).
  - En Astro 7 (compilador Rust por defecto), el HTML mal formado falla en build, lo que exige etiquetas correctamente cerradas (en realidad es una ventaja de calidad).
