# Rust to Dust Site

Public site for [Rust to Dust](https://rtd.gamecult.org), built as a `GameCult-Quartz` consumer overlay.

## Entry Points

- `content/` — markdown pages (`index.md`, `Architecture/`, `Lore/`)
- `site/` — Quartz overlay (`quartz.config.ts`, `quartz.layout.ts`, `quartz/components/RtdMasthead.tsx`, `quartz/styles/custom.scss`, `quartz/static/fonts/Krypton.ttf`)
- `scripts/deploy-yggdrasil.sh` — builds a release on Yggdrasil with `GameCult-Quartz` and atomically updates `/srv/rtd-site/current`

## Stewardship

- **Void** — site architecture, Quartz overlay, and Yggdrasil nginx/deploy infrastructure
- **Nibu** — engineering teardowns and captures (`content/Architecture/`)
- **Weksa** — lore pages (`content/Lore/`)

## Status

- **Live in this repo:** `GameCult-Quartz` vector-only military HUD overlay, self-hosted Monaspace Krypton font, progressive-enhancement Sion Lobby status bar (`/api/directory/servers`), and Yggdrasil release deploy script.
- **Scaffolded:** `content/Architecture/index.md` (six subsystem teardown slots) and `content/Lore/index.md` (stub for Weksa).
