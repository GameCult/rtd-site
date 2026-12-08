import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative } from "../util/path"

const routes = [
  { code: "01", label: "OVERVIEW", slug: "index" as FullSlug, prefix: "index" },
  { code: "02", label: "ARCHITECTURE", slug: "Architecture/index" as FullSlug, prefix: "Architecture" },
  { code: "03", label: "LORE", slug: "Lore/index" as FullSlug, prefix: "Lore" },
  { code: "04", label: "ROADMAP", slug: "Roadmap/index" as FullSlug, prefix: "Roadmap" },
]

const compassDegrees = Array.from({ length: 73 }, (_, i) => i * 5)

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

  function makeCell(label, value, extraClass, withPip, asCode) {
    const cell = document.createElement("div");
    cell.className = extraClass ? "rtd-telemetry-cell " + extraClass : "rtd-telemetry-cell";

    const lbl = document.createElement("span");
    lbl.className = "rtd-telemetry-label";
    lbl.textContent = label;

    const val = document.createElement("span");
    val.className = "rtd-telemetry-value";

    if (withPip) {
      const pip = document.createElement("span");
      pip.className = "rtd-telemetry-pip";
      pip.setAttribute("aria-hidden", "true");
      val.appendChild(pip);
      val.appendChild(document.createTextNode(value));
    } else if (asCode) {
      const code = document.createElement("code");
      code.textContent = value;
      val.appendChild(code);
    } else {
      val.textContent = value;
    }

    cell.appendChild(lbl);
    cell.appendChild(val);
    return cell;
  }

  fetch("/api/directory/servers", {
    headers: { Accept: "application/json" },
    signal: controller ? controller.signal : undefined,
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((servers) => {
      if (!Array.isArray(servers) || servers.length === 0) return;
      const srv = servers[0];
      if (!srv || typeof srv !== "object") return;

      const name = typeof srv.name === "string" && srv.name.trim() ? srv.name.trim() : "SION LOBBY";
      const humans = Number.isFinite(srv.humans) ? String(srv.humans) : "--";
      const maxHumans = Number.isFinite(srv.maxHumans) ? String(srv.maxHumans) : "--";
      const map = typeof srv.map === "string" && srv.map.trim() ? srv.map.trim().toUpperCase() : "SION";
      const phase = typeof srv.phase === "string" && srv.phase.trim() ? srv.phase.trim().toUpperCase() : "DIRECT";
      const endpoint =
        typeof srv.publicHost === "string" && srv.publicHost.trim() && Number.isFinite(srv.udpPort)
          ? srv.publicHost.trim() + ":" + String(srv.udpPort)
          : "rtd.gamecult.org:3076";

      for (const el of targets) {
        el.replaceChildren(
          makeCell("LINK", "LIVE", "rtd-telemetry-link", true, false),
          makeCell("NODE", name, "", false, false),
          makeCell("CREW", humans + "/" + maxHumans, "", false, false),
          makeCell("SECTOR", map, "", false, false),
          makeCell("STATE", phase, "", false, false),
          makeCell("ENDPOINT", endpoint, "rtd-telemetry-endpoint", false, true)
        );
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
        <div class="rtd-masthead-top">
          <div class="rtd-brand">
            <a
              class="rtd-wordmark"
              href={resolveRelative(currentSlug, "index" as FullSlug)}
              aria-label="Rust to Dust home"
            >
              <svg
                class="rtd-emblem"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 5.5V2H5.5M18.5 2H22V5.5M2 18.5V22H5.5M18.5 22H22V18.5"
                  stroke="#3e4638"
                  stroke-width="1"
                />
                <circle cx="12" cy="12" r="7.5" stroke="#9bb06a" stroke-width="1" />
                <path
                  d="M12 1V6.5M12 17.5V23M1 12H6.5M17.5 12H23"
                  stroke="#9bb06a"
                  stroke-width="1"
                />
                <rect x="10.5" y="10.5" width="3" height="3" fill="#e08a4a" />
              </svg>
              <span>RUST TO DUST</span>
            </a>
            <span class="rtd-sys-tag">SYS // RTD-01</span>
          </div>

          <nav class="rtd-nav" aria-label="Rust to Dust sections">
            {routes.map((route) => {
              const active = isActive(currentSlug, route.prefix)
              return (
                <a
                  href={resolveRelative(currentSlug, route.slug)}
                  class={active ? "active" : undefined}
                  aria-current={active ? "page" : undefined}
                >
                  <span class="rtd-nav-idx">{route.code}</span>
                  <span class="rtd-nav-label">{route.label}</span>
                </a>
              )
            })}
            <a class="rtd-nav-quiet" href="https://gamecult.org">
              <span class="rtd-nav-idx">00</span>
              <span class="rtd-nav-label">GAMECULT</span>
            </a>
          </nav>
        </div>

        <div class="rtd-compass" aria-hidden="true">
          <svg
            class="rtd-compass-svg"
            viewBox="0 0 960 22"
            preserveAspectRatio="xMidYMid meet"
            fill="none"
          >
            <line x1="0" y1="0.5" x2="960" y2="0.5" stroke="#3e4638" stroke-width="1" />
            {compassDegrees.map((deg) => {
              const x = 30 + (deg / 5) * 12.5
              const isMajor = deg % 45 === 0
              const isMedium = !isMajor && deg % 15 === 0
              const y2 = isMajor ? 10 : isMedium ? 7 : 4
              const stroke = isMajor ? "#9bb06a" : isMedium ? "#5c6852" : "#3e4638"
              const label = String(deg).padStart(3, "0")
              return (
                <g key={deg}>
                  <line x1={x} y1="1" x2={x} y2={y2} stroke={stroke} stroke-width="1" />
                  {isMajor && (
                    <text
                      x={x}
                      y="20"
                      text-anchor="middle"
                      class={deg === 180 ? "rtd-compass-center-label" : "rtd-compass-label"}
                    >
                      {label}
                    </text>
                  )}
                </g>
              )
            })}
            <polygon points="476,1 484,1 480,6.5" fill="#e08a4a" />
          </svg>
        </div>
      </section>
    )
  }

  RtdMasthead.afterDOMLoaded = lobbyStatusScript
  return RtdMasthead
}) satisfies QuartzComponentConstructor
