---
title: Rust to Dust
description: Engineering architecture, live Sion lobby telemetry, and setting notes for Rust to Dust.
---

<section class="rtd-hero">
  <div class="rtd-hero-rail">
    <span>SECTOR // SION · 46.2331N 7.3606E · 0.5M DEM · VULKAN</span>
    <span class="rtd-hero-rail-tag">HUD // VECTOR-ONLY</span>
  </div>
  <div class="rtd-hero-grid">
    <div class="rtd-hero-copy">
      <h1>RUST TO DUST</h1>
      <p>Technical documentation, subsystem teardowns, and setting notes for Rust to Dust. Built on GameCult-Quartz with self-hosted Monaspace Krypton and zero external font requests.</p>
      <dl class="rtd-spec-strip">
        <div>
          <dt>RENDER</dt>
          <dd>HB-GPU VULKAN</dd>
        </div>
        <div>
          <dt>TERRAIN</dt>
          <dd>0.5M SWISSTOPO</dd>
        </div>
        <div>
          <dt>PORT</dt>
          <dd>UDP 3076</dd>
        </div>
      </dl>
    </div>
    <div class="rtd-hero-schematic">
      <svg class="rtd-radar-svg" viewBox="0 0 280 220" fill="none" role="img" aria-label="Sion tactical radar reticle schematic">
        <rect x="0.5" y="0.5" width="279" height="219" fill="#0d100d" stroke="#3e4638" stroke-width="1"/>
        <path d="M0.5 9V0.5H9M271 0.5H279.5V9M0.5 211V219.5H9M271 219.5H279.5V211" stroke="#9bb06a" stroke-width="1.5"/>
        <text x="10" y="15" class="rtd-svg-muted">RADAR // SION</text>
        <text x="270" y="15" text-anchor="end" class="rtd-svg-olive">RNG 1200M</text>
        <line x1="1" y1="22.5" x2="279" y2="22.5" stroke="#3e4638" stroke-width="1"/>
        <circle cx="114" cy="116" r="74" stroke="#3e4638" stroke-width="1"/>
        <circle cx="114" cy="116" r="49" stroke="#3e4638" stroke-width="1" stroke-dasharray="2 3"/>
        <circle cx="114" cy="116" r="24" stroke="#3e4638" stroke-width="1"/>
        <circle cx="122" cy="111" r="40" stroke="#9bb06a" stroke-width="1.2" stroke-dasharray="5 3"/>
        <path d="M114 38V106M114 126V194M36 116H104M124 116H192" stroke="#3e4638" stroke-width="1"/>
        <path d="M163.5 66.5L166.3 63.7M163.5 165.5L166.3 168.3M64.5 165.5L61.7 168.3M64.5 66.5L61.7 63.7" stroke="#5c6852" stroke-width="1"/>
        <line x1="114" y1="38" x2="114" y2="45" stroke="#e08a4a" stroke-width="1.2"/>
        <line x1="185" y1="116" x2="192" y2="116" stroke="#9bb06a" stroke-width="1"/>
        <line x1="114" y1="187" x2="114" y2="194" stroke="#9bb06a" stroke-width="1"/>
        <line x1="36" y1="116" x2="43" y2="116" stroke="#9bb06a" stroke-width="1"/>
        <text x="114" y="34" text-anchor="middle" class="rtd-svg-orange">N</text>
        <text x="200" y="119" text-anchor="middle" class="rtd-svg-muted">E</text>
        <text x="114" y="203" text-anchor="middle" class="rtd-svg-muted">S</text>
        <text x="28" y="119" text-anchor="middle" class="rtd-svg-muted">W</text>
        <line x1="114" y1="116" x2="144" y2="92" stroke="#44d9e8" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 2"/>
        <rect x="141.5" y="89.5" width="5" height="5" stroke="#44d9e8" stroke-width="1"/>
        <rect x="97" y="131" width="4" height="4" fill="#52e3a8"/>
        <path d="M108 112V108H112M116 108H120V112M108 120V124H112M116 124H120V120" stroke="#9bb06a" stroke-width="1"/>
        <rect x="112.5" y="114.5" width="3" height="3" fill="#e08a4a"/>
        <line x1="216.5" y1="23" x2="216.5" y2="200" stroke="#3e4638" stroke-width="1"/>
        <text x="248" y="36" text-anchor="middle" class="rtd-svg-muted">ELEV M</text>
        <line x1="230.5" y1="46" x2="230.5" y2="186" stroke="#3e4638" stroke-width="1"/>
        <path d="M225 46H235M225 81H235M225 116H235M225 151H235M225 186H235" stroke="#9bb06a" stroke-width="1"/>
        <path d="M227 63.5H233M227 98.5H233M227 133.5H233M227 168.5H233" stroke="#3e4638" stroke-width="1"/>
        <text x="240" y="49" class="rtd-svg-muted">1500</text>
        <text x="240" y="84" class="rtd-svg-muted">1200</text>
        <text x="240" y="119" class="rtd-svg-muted">900</text>
        <text x="240" y="154" class="rtd-svg-muted">600</text>
        <text x="240" y="189" class="rtd-svg-muted">500</text>
        <polygon points="221,178 227,181 221,184" fill="#e08a4a"/>
        <line x1="1" y1="200.5" x2="279" y2="200.5" stroke="#3e4638" stroke-width="1"/>
        <text x="10" y="213" class="rtd-svg-muted">46.2331N 7.3606E</text>
        <text x="270" y="213" text-anchor="end" class="rtd-svg-olive">SAFE-C // 0.5M</text>
      </svg>
    </div>
  </div>
</section>

<div class="rtd-telemetry" data-rtd-lobby-status>
  <div class="rtd-telemetry-cell rtd-telemetry-link">
    <span class="rtd-telemetry-label">LINK</span>
    <span class="rtd-telemetry-value"><span class="rtd-telemetry-pip" aria-hidden="true"></span>STANDBY</span>
  </div>
  <div class="rtd-telemetry-cell">
    <span class="rtd-telemetry-label">NODE</span>
    <span class="rtd-telemetry-value">SION LOBBY</span>
  </div>
  <div class="rtd-telemetry-cell">
    <span class="rtd-telemetry-label">CREW</span>
    <span class="rtd-telemetry-value">--/--</span>
  </div>
  <div class="rtd-telemetry-cell">
    <span class="rtd-telemetry-label">SECTOR</span>
    <span class="rtd-telemetry-value">SION</span>
  </div>
  <div class="rtd-telemetry-cell">
    <span class="rtd-telemetry-label">STATE</span>
    <span class="rtd-telemetry-value">DIRECT</span>
  </div>
  <div class="rtd-telemetry-cell rtd-telemetry-endpoint">
    <span class="rtd-telemetry-label">ENDPOINT</span>
    <span class="rtd-telemetry-value"><code>rtd.gamecult.org:3076</code></span>
  </div>
</div>

## Sections

<div class="rtd-index-grid">
  <a class="rtd-index-card" href="/Architecture/">
    <span class="rtd-index-kicker">01 // ARCHITECTURE</span>
    <span class="rtd-index-title">Subsystem Teardowns</span>
    <span class="rtd-index-desc">Engineering teardowns and captures authored by Nibu: hb-gpu Vulkan HUD, 0.5 m swisstopo DEM + Box3D + CultCache scar ledger, watertight CGA Sion city, SDFGI volumetrics, upright mech walkers, and Win64 release.</span>
    <span class="rtd-index-cue">ACCESS CHANNEL -&gt;</span>
  </a>
  <a class="rtd-index-card" href="/Lore/">
    <span class="rtd-index-kicker">02 // LORE</span>
    <span class="rtd-index-title">Setting &amp; World Notes</span>
    <span class="rtd-index-desc">Setting notes and world documentation authored by Weksa. Scaffold awaiting prose-council-reviewed lore pages.</span>
    <span class="rtd-index-cue">ACCESS CHANNEL -&gt;</span>
  </a>
</div>
