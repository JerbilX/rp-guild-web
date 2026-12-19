# Deploy en Debian (`rp-guild-web`)

Guía para desplegar la **Fase 1** (sitio estático en `dist/`) sobre un servidor **Debian** con **Caddy** y HTTPS automático (Let's Encrypt). Decisión documentada en [`docs/adr/0002-hosting-debian-caddy-y-cloudflare-tunnel.md`](../docs/adr/0002-hosting-debian-caddy-y-cloudflare-tunnel.md).

## Requisitos previos

- Servidor Debian 12 o superior con acceso SSH y `sudo`.
- Node.js >= 22.12 y `npm` instalados.
- `git` y `rsync`:
  ```bash
  sudo apt update && sudo apt install -y git rsync
  ```
- Dominio apuntando (registro DNS `A`/`AAAA`) a la IP pública del servidor (o cuenta en Cloudflare si se usa la alternativa con Tunnel).

## Opción principal: Caddy + Let's Encrypt

1. **Instalar Caddy** siguiendo el repositorio oficial de Caddy para Debian.
2. **Clonar el repositorio** (por ejemplo en `/srv/rp-guild-web`):
   ```bash
   sudo mkdir -p /srv/rp-guild-web /var/www/rp-guild-web
   sudo chown -R "$USER":"$USER" /srv/rp-guild-web /var/www/rp-guild-web
   git clone -b dev https://github.com/JerbilX/rp-guild-web.git /srv/rp-guild-web
   ```
3. **Configurar el `Caddyfile`**:
   - Copiar `/srv/rp-guild-web/deploy/Caddyfile` a `/etc/caddy/Caddyfile`.
   - Reemplazar `tu-dominio.example` por tu dominio real.
   - Validar y recargar:
     ```bash
     sudo caddy validate --config /etc/caddy/Caddyfile
     sudo systemctl reload caddy
     ```
4. **Abrir puertos 80 y 443** en el firewall (`ufw allow 80,443/tcp` o equivalente) y en el router hacia el servidor Debian.
5. **Ejecutar el primer deploy**:
   ```bash
   /srv/rp-guild-web/deploy/deploy.sh
   ```

### Actualizaciones posteriores

El script `deploy/deploy.sh` es idempotente. Para publicar cambios nuevos en la rama `dev` (o `main` usando `DEPLOY_BRANCH=main`):

```bash
DEPLOY_BRANCH=main /srv/rp-guild-web/deploy/deploy.sh
```

Variables opcionales:

- `DEPLOY_BRANCH` (por defecto: `dev`)
- `DEPLOY_DOCROOT` (por defecto: `/var/www/rp-guild-web`)

## Alternativa detrás de NAT/CGNAT: Cloudflare Tunnel

Si el servidor Debian no puede exponer los puertos `80`/`443` hacia Internet:

1. En `/etc/caddy/Caddyfile`, usar el bloque comentado `http://127.0.0.1:8080` sirviendo `/var/www/rp-guild-web`.
2. Instalar y autenticar `cloudflared` en Debian.
3. Crear un túnel y mapear `tu-dominio.example` hacia `http://127.0.0.1:8080`.
4. Habilitar el servicio `cloudflared` con `systemd` (`sudo cloudflared service install`).

El flujo de `deploy/deploy.sh` no cambia en absoluto: sigue compilando `dist/` y sincronizándolo a `/var/www/rp-guild-web`.

## Evolución a Fase 2 (SSR)

Cuando se incorpore `@astrojs/node`, el servidor Caddy pasará de `file_server` a `reverse_proxy 127.0.0.1:4321` gestionando el proceso Node con `systemd`.
