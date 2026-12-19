// Ref: docs/adr/0001-astro-estatico-y-ruta-ssr-fase-2.md
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://tu-dominio.example',
  trailingSlash: 'ignore',
});
