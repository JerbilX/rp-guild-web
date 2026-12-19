---
status: accepted
date: 2026-12-19
decision-makers: [JerbilX, Antigravity]
supersedes: []
superseded-by: []
---

# 0002 - Estrategia de hosting en Debian: Caddy, Let's Encrypt y alternativa Cloudflare Tunnel

## Contexto y Planteamiento del Problema

**rp-guild-web** se alojará inicialmente en un servidor **Debian** propio. En Fase 1 solo necesita servir los archivos estáticos generados en `dist/` por `npm run build` bajo HTTPS válido, con un despliegue simple e idempotente. Además, un servidor propio puede encontrarse detrás de NAT/CGNAT sin posibilidad de abrir puertos 80/443 hacia Internet.

## Impulsores de la Decisión (Decision Drivers)

- **HTTPS automático y bajo mantenimiento:** Evitar renovación manual o configuración propensa a errores de certificados TLS.
- **Configuración legible y auditable:** Un archivo de servidor conciso y fácil de mantener en `deploy/`.
- **Despliegue estático idempotente:** Actualizar la web debe resumirse en `git pull`, `npm ci`, `npm run build` y sincronización atómica/limpia a `dist/`.
- **Compatibilidad con NAT/CGNAT:** Contemplar un camino viable si el proveedor de Internet no permite port forwarding.
- **Evolución a Fase 2:** Facilitar el paso a `reverse_proxy` cuando exista el servidor Node de Astro SSR.

## Opciones Consideradas

- **Opción 1: Caddy como servidor web (con Let's Encrypt automático)**
  - _Pro:_ HTTPS automático integrado (Let's Encrypt / ZeroSSL) sin `certbot` ni timers extra, `Caddyfile` de ~20 líneas, soporte nativo de `zstd`/`gzip`, cabeceras de seguridad simples y transición inmediata a `reverse_proxy` en Fase 2.
  - _Contra:_ Menos ubicuo históricamente que Nginx en tutoriales antiguos, aunque está bien soportado y empaquetado para Debian.
- **Opción 2: Nginx + Certbot**
  - _Pro:_ Estándar clásico con amplia documentación en Debian.
  - _Contra:_ Requiere configuración más extensa, gestión separada de `certbot` + renovación systemd/cron y mayor fricción para mantener buenas prácticas TLS al día.
- **Opción 3: Cloudflare Tunnel (`cloudflared`) — Documentada como alternativa para NAT/CGNAT**
  - _Pro:_ No requiere abrir puertos 80/443 en el router ni tener IP pública fija; Cloudflare termina TLS y protege el origen.
  - _Contra:_ Introduce dependencia de un tercero externo (cuenta y DNS en Cloudflare) y un demonio adicional (`cloudflared`).

## Decisión Adoptada

Opción elegida: **"Opción 1: Caddy como servidor web (con Let's Encrypt automático)"** como configuración principal en `deploy/Caddyfile`, sirviendo estáticamente el directorio sincronizado desde `dist/`.

Como **alternativa documentada** (cuando el servidor Debian esté detrás de NAT/CGNAT o sin port forwarding), se emplea **Cloudflare Tunnel (`cloudflared`)**:

- Caddy escucha solo en `http://127.0.0.1:8080` sirviendo el mismo docroot estático.
- `cloudflared` establece el túnel saliente hacia Cloudflare y enruta `https://tu-dominio.example` hacia `http://127.0.0.1:8080`.
- Los pasos de ambos escenarios quedan documentados en `deploy/README.md`.

### Consecuencias

- **Positivas:**
  - Despliegue y renovación TLS automáticos con mínima configuración.
  - Separación limpia entre el repositorio de código y el docroot servido (`/var/www/rp-guild-web`).
  - `deploy/deploy.sh` es idempotente y funciona igual con Caddy directo o detrás de Cloudflare Tunnel.
  - En Fase 2 bastará con reemplazar `file_server` por `reverse_proxy 127.0.0.1:4321` en el `Caddyfile`.
- **Negativas / Trade-offs:**
  - Requiere instalar el paquete oficial de Caddy en Debian (fuera del repositorio base antiguo de algunas versiones de Debian).
  - Si se opta por Cloudflare Tunnel, el dominio debe gestionarse en DNS de Cloudflare.
