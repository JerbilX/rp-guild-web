# rp-guild-web

Web pública de **Sentinel Black Candle**, gremio de roleplay de asesinos.

> **Idioma del sitio:** Todo el contenido público, la interfaz y el contenido editorial (`src/content/**`) deben escribirse **exclusivamente en inglés** (ver `AGENTS.md`).

En **Fase 1** es un sitio **estático, informativo y rápido** construido con **Astro 7**, TypeScript estricto, Content Collections en Markdown/Zod y CSS plano con estética oscura.

## Requisitos

- Node.js `>= 22.12.0`
- `npm` `>= 10`

## Comandos principales

| Comando           | Descripción                                                 |
| :---------------- | :---------------------------------------------------------- |
| `npm run dev`     | Levanta el servidor local de desarrollo de Astro            |
| `npm run build`   | Ejecuta `astro check` y genera el sitio estático en `dist/` |
| `npm run preview` | Sirve localmente la salida compilada de `dist/`             |
| `npm run lint`    | Ejecuta ESLint y verificación de formato Prettier           |
| `npm run format`  | Formatea el proyecto con Prettier                           |
| `npm run test`    | Ejecuta tests unitarios y smoke test del build con Vitest   |

> Nota: `npm run test` incluye un smoke test sobre `dist/`, por lo que conviene correr `npm run build` antes de ejecutar los tests.

## Estructura de carpetas

```text
.
├── .github/workflows/ci.yml   # CI opcional (lint, build, test en PRs a dev)
├── deploy/                    # Caddyfile, deploy.sh idempotente y guía para Debian
├── docs/adr/                  # Architecture Decision Records (MADR)
├── public/                    # Activos estáticos (favicon.svg, robots.txt)
├── src/
│   ├── components/            # Header, Footer y encabezado de página
│   ├── content/
│   │   ├── eventos/           # Eventos y crónicas en Markdown
│   │   ├── lore/              # Capítulos de lore en Markdown
│   │   ├── reglas/            # Reglas OOC y Credo IC en Markdown
│   │   └── roster/            # Fichas públicas de miembros en Markdown
│   ├── layouts/               # Layout base responsive y accesible
│   ├── lib/                   # Configuración del sitio y utilidades puras
│   ├── pages/                 # Una ruta por sección
│   ├── styles/global.css      # Tokens de color y estilos globales
│   └── content.config.ts      # Esquemas Zod de las Content Collections
└── tests/                     # Tests unitarios y smoke test del build
```

## Cómo agregar o editar contenido

Todo el contenido editorial vive en `src/content/` y se valida automáticamente durante `npm run build`:

- **Lore:** agregá o editá archivos `.md` en `src/content/lore/` con `titulo`, `resumen`, `orden` y opcionalmente `epoca`.
- **Reglas:** agregá o editá archivos `.md` en `src/content/reglas/` con `titulo`, `resumen`, `orden` y `severidad` (`obligatoria`, `conducta`, `interpretacion`).
- **Eventos:** agregá o editá archivos `.md` en `src/content/eventos/` con `titulo`, `resumen`, `fecha` (`YYYY-MM-DD`), `ubicacion` y `estado` (`proximo`, `en-curso`, `finalizado`).
- **Roster:** agregá o editá archivos `.md` en `src/content/roster/` con `nombre`, `alias`, `rango`, `especialidad`, `estado` y `orden`.
- **Enlace de Discord / nombre del gremio:** editá `src/lib/site.ts`.

## Decisiones de arquitectura (ADRs)

- [`ADR-0001`](docs/adr/0001-astro-estatico-y-ruta-ssr-fase-2.md): Astro estático, CSS plano y ruta de evolución a SSR con `@astrojs/node`.
- [`ADR-0002`](docs/adr/0002-hosting-debian-caddy-y-cloudflare-tunnel.md): Hosting en Debian con Caddy, Let's Encrypt y alternativa Cloudflare Tunnel.

## Roadmap — Fase 2 (no implementada todavía)

- Registro por cuenta de usuario.
- Múltiples personajes por cuenta (lore, descripción e historia editables).
- Elección de autenticación y base de datos (SQLite o PostgreSQL, documentada en futuro ADR).
- Integración con Discord.
