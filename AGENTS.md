# Project Rules — Sentinel Black Candle

## Language & Identity

- **English only:** All public-facing website copy, UI labels, metadata, HTML `lang`, date formatting locales, and editorial content (`src/content/**`) MUST be written exclusively in **English**.
- **Guild name:** The official name of the guild is **Sentinel Black Candle** (configured in `src/lib/site.ts`). Do not use legacy placeholder names such as _La Hoja Velada_.
- **Hosting target (active):** Cloudflare Pages (`sentinelblackcandle.pages.dev`). Debian/Caddy docs in `deploy/` and `docs/adr/0002-hosting-debian-caddy-y-cloudflare-tunnel.md` are retained as historical reference.

## Discord Bot Integration (Read-Only)

- **Credentials & IDs:** Stored exclusively outside the repository in `~/.config/discord-lore.env` (`DISCORD_BOT_TOKEN`, `DISCORD_APP_ID`, `DISCORD_GUILD_ID`). Never commit, print, or hardcode these values.
- **Permissions & capabilities:** Read-only Discord REST API v10 access (`View Channels`, `Read Message History`, `Message Content Intent`). Can list channels/threads and read or export message history, attachments links, and embeds. No write, moderation, or member-list permissions are granted.
- **Export script:** Use `python3 scripts/export-discord-lore.py` to export lore/editorial channels (plus public active/archived threads and forum posts) to `~/.cache/sentinel-discord-lore/` (or pass a custom output directory as the first argument).

## Release & Promotion Workflow

- **No Carbon review prompts:** Do NOT suggest or offer the optional Carbon review during `dev -> main` promotions in this repository. Promote directly once requested; the Architect will ask explicitly if a Carbon review is ever needed.
