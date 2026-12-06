import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative } from "../util/path"

const routes = [
  { label: "Overview", slug: "index" as FullSlug, prefix: "index" },
  { label: "Architecture", slug: "Architecture/index" as FullSlug, prefix: "Architecture" },
  { label: "Lore", slug: "Lore/index" as FullSlug, prefix: "Lore" },
]

function isActive(currentSlug: string, prefix: string) {
  return prefix === "index"
    ? currentSlug === "index"
    : currentSlug === prefix || currentSlug.startsWith(`${prefix}/`)
}

const lobbyStatusScript = `
(() => {
  const targets = document.querySelectorAll("[data-rtd-lobby-status]");
  if (!targets.length) return;

  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), 4000) : null;

  fetch("/api/directory/servers", {
    headers: { Accept: "application/json" },
    signal: controller ? controller.signal : undefined,
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((servers) => {
      if (!Array.isArray(servers) || servers.length === 0) return;
      const srv = servers[0];
      if (!srv || typeof srv !== "object") return;

      const name = typeof srv.name === "string" && srv.name.trim() ? srv.name.trim() : "Sion Lobby";
      const humans = Number.isFinite(srv.humans) ? String(srv.humans) : "?";
      const maxHumans = Number.isFinite(srv.maxHumans) ? String(srv.maxHumans) : "?";
      const map = typeof srv.map === "string" && srv.map.trim() ? srv.map.trim() : "unknown";
      const phase = typeof srv.phase === "string" && srv.phase.trim() ? srv.phase.trim() : "unknown";
      const endpoint =
        typeof srv.publicHost === "string" && srv.publicHost.trim() && Number.isFinite(srv.udpPort)
          ? srv.publicHost.trim() + ":" + String(srv.udpPort)
          : "rtd.gamecult.org:3076";

      for (const el of targets) {
        const dot = document.createElement("span");
        dot.className = "rtd-telemetry-dot";
        dot.setAttribute("aria-hidden", "true");

        const summary = document.createElement("span");
        summary.textContent =
          name + " · " + humans + "/" + maxHumans + " · " + map + " · " + phase + " · ";

        const code = document.createElement("code");
        code.textContent = endpoint;

        el.replaceChildren(dot, summary, code);
        el.setAttribute("data-rtd-lobby-live", "true");
      }
    })
    .catch(() => {})
    .finally(() => {
      if (timer !== null) window.clearTimeout(timer);
    });
})();
`

export default (() => {
  const RtdMasthead: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
    const currentSlug = fileData.slug ?? ("index" as FullSlug)

    return (
      <section class="rtd-masthead">
        <a
          class="rtd-wordmark"
          href={resolveRelative(currentSlug, "index" as FullSlug)}
          aria-label="Rust to Dust home"
        >
          RUST TO DUST
        </a>
        <nav class="rtd-nav" aria-label="Rust to Dust sections">
          {routes.map((route) => {
            const active = isActive(currentSlug, route.prefix)
            return (
              <a
                href={resolveRelative(currentSlug, route.slug)}
                class={active ? "active" : undefined}
                aria-current={active ? "page" : undefined}
              >
                {route.label}
              </a>
            )
          })}
          <a class="rtd-nav-quiet" href="https://gamecult.org">
            GameCult
          </a>
        </nav>
      </section>
    )
  }

  RtdMasthead.afterDOMLoaded = lobbyStatusScript
  return RtdMasthead
}) satisfies QuartzComponentConstructor
