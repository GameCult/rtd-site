# AGENTS.md

## Authority

- Repository: `F:\Projects\rtd-site` (`GameCult/rtd-site`), a `GameCult-Quartz` consumer for `https://rtd.gamecult.org`.
- Void owns site structure, Quartz overlay, and Yggdrasil infrastructure. Nibu authors engineering teardowns and captures under `content/Architecture/`. Weksa authors lore under `content/Lore/`.
- Public prose goes through the prose council before publishing. Do not invent lore, metrics, or marketing copy.
- **No em-dashes (`—` / `&mdash;`) anywhere on this site.** The site renders in monospace, where em-dashes collapse into single-cell hyphens and break readability. Use colons, semicolons, periods, commas, parentheses, or `//` in headings instead.

## Build & Deploy

- Heavy builds (`npm ci`, `build-site.mjs`) and deploys run on Yggdrasil via `scripts/deploy-yggdrasil.sh`, never on Starfire.
- The Yggdrasil nginx vhost lives at `/etc/nginx/sites-available/rtd.gamecult.org.conf`, serving `/srv/rtd-site/current` and proxying read-only `GET /api/directory/{servers,health}` to `127.0.0.1:8836`.
- Never admit anything to Huginn from site bootstrap or verification passes.
