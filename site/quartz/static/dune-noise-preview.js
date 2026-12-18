(() => {
  const ROOT_SELECTOR = "[data-dune-lab]";
  const ACTIVE_CLEANUPS = new Set();

  function drainCleanups() {
    for (const cleanup of Array.from(ACTIVE_CLEANUPS)) {
      ACTIVE_CLEANUPS.delete(cleanup);
      cleanup();
    }
  }

  const DEFAULTS = {
    mode: 0, // 0: 2x2 compare, 1: baseline, 2: wind-biased erg, 3: reg 1-oct, 4: reg 2-oct, 5: erg<->reg blend
    windBias: 0.72,
    sandDepth: 0.52,
    crestCurve: 1.65,
    sunAzimuth: 315.0,
    sunAltitude: 24.0,
    panX: 3.0,
    panY: 7.0,
    zoom: 1.0,
  };

  const MODE_LABELS = {
    0: "2X2 COMPARE",
    1: "BASELINE RIDGED",
    2: "WIND-BIASED ERG",
    3: "CELL-COLLISION REG (1-OCT)",
    4: "CELL-COLLISION REG (2-OCT)",
    5: "ERG <-> REG BLEND",
  };

  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif

    varying vec2 v_uv;

    uniform vec2 u_res;
    uniform vec2 u_pan;
    uniform float u_zoom;
    uniform int u_mode;
    uniform float u_windBias;
    uniform float u_sandDepth;
    uniform float u_crestCurve;
    uniform float u_sunAzimuth;
    uniform float u_sunAltitude;

    const float PI = 3.14159265359;
    const float F2 = 0.36602540378;
    const float G2 = 0.21132486541;

    struct SimplexCell {
      float n;
      float dnx;
      float dny;
      float w0;
      float w1;
      float w2;
      float d0;
      float d1;
      float d2;
      float g01;
      float g12;
      float g20;
    };

    float hash256(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
      p3 += dot(p3, p3.yzx + 33.33);
      return floor(fract((p3.x + p3.y) * p3.z) * 256.0);
    }

    vec2 gradFromHash(float h, float windBias) {
      float ang = (h / 256.0) * (2.0 * PI);
      if (windBias > 0.001) {
        float signVal = mod(h, 2.0) < 0.5 ? 1.0 : -1.0;
        float upper = floor(h * 0.5);
        float jitter = (upper / 128.0 - 0.5) * 2.0 * (PI * 0.5 * (1.0 - windBias));
        ang = signVal * (PI * 0.5) + jitter;
      }
      return vec2(cos(ang), sin(ang));
    }

    SimplexCell simplexCell(vec2 p, float windBias) {
      float s = (p.x + p.y) * F2;
      vec2 ij = floor(p + s);
      float t = (ij.x + ij.y) * G2;
      vec2 x0y0 = p - (ij - t);

      vec2 off1 = x0y0.x > x0y0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec2 x1y1 = x0y0 - off1 + G2;
      vec2 x2y2 = x0y0 - 1.0 + 2.0 * G2;

      float h0 = hash256(ij);
      float h1 = hash256(ij + off1);
      float h2 = hash256(ij + 1.0);

      vec2 g0 = gradFromHash(h0, windBias);
      vec2 g1 = gradFromHash(h1, windBias);
      vec2 g2 = gradFromHash(h2, windBias);

      float t0 = max(0.0, 0.5 - dot(x0y0, x0y0));
      float t1 = max(0.0, 0.5 - dot(x1y1, x1y1));
      float t2 = max(0.0, 0.5 - dot(x2y2, x2y2));

      float t0_2 = t0 * t0;
      float t1_2 = t1 * t1;
      float t2_2 = t2 * t2;

      float w0 = t0_2 * t0_2;
      float w1 = t1_2 * t1_2;
      float w2 = t2_2 * t2_2;

      float d0 = dot(g0, x0y0);
      float d1 = dot(g1, x1y1);
      float d2 = dot(g2, x2y2);

      float n = 70.0 * (w0 * d0 + w1 * d1 + w2 * d2);

      vec2 dn = 70.0 * (
        -8.0 * t0_2 * t0 * x0y0 * d0 + w0 * g0 +
        -8.0 * t1_2 * t1 * x1y1 * d1 + w1 * g1 +
        -8.0 * t2_2 * t2 * x2y2 * d2 + w2 * g2
      );

      SimplexCell cell;
      cell.n = n;
      cell.dnx = dn.x;
      cell.dny = dn.y;
      cell.w0 = w0;
      cell.w1 = w1;
      cell.w2 = w2;
      cell.d0 = d0;
      cell.d1 = d1;
      cell.d2 = d2;
      cell.g01 = dot(g0, g1);
      cell.g12 = dot(g1, g2);
      cell.g20 = dot(g2, g0);
      return cell;
    }

    vec2 domainWarp(vec2 p) {
      SimplexCell tw = simplexCell(p * 0.35 + vec2(11.3, 7.1), 0.0);
      return p + vec2(0.25, 0.20) * tw.n;
    }

    float evalBaseline(vec2 pw, float crestCurve) {
      SimplexCell c = simplexCell(pw, 0.0);
      float ridge = pow(max(1.0 - abs(c.n), 1e-5), crestCurve);
      return clamp((ridge - 0.135) / 0.865, 0.0, 1.0);
    }

    float evalErg(vec2 pw, float windBias, float crestCurve) {
      SimplexCell c = simplexCell(pw, windBias);
      float normDenom = mix(3.2, 4.2, windBias);
      float gradMod = clamp(abs(c.dny) / normDenom, 0.0, 1.3);
      float ridge = pow(max(1.0 - abs(c.n), 1e-5), crestCurve);
      float h = ridge * (0.15 + 0.85 * gradMod);
      return clamp((h - 0.02) / 1.12, 0.0, 1.0);
    }

    float cellCollision(vec2 pw, float windBias) {
      SimplexCell c = simplexCell(pw, windBias);
      float opp01 = clamp(0.5 * (1.0 - c.g01), 0.0, 1.0);
      float opp12 = clamp(0.5 * (1.0 - c.g12), 0.0, 1.0);
      float opp20 = clamp(0.5 * (1.0 - c.g20), 0.0, 1.0);

      float r01 = max(0.0, min(0.45 + c.d0, 0.45 + c.d1)) * opp01 * sqrt(c.w0 * c.w1 + 1e-9);
      float r12 = max(0.0, min(0.45 + c.d1, 0.45 + c.d2)) * opp12 * sqrt(c.w1 * c.w2 + 1e-9);
      float r20 = max(0.0, min(0.45 + c.d2, 0.45 + c.d0)) * opp20 * sqrt(c.w2 * c.w0 + 1e-9);
      return r01 + r12 + r20;
    }

    float evalReg1(vec2 pw, float windBias, float crestCurve) {
      float h = clamp(cellCollision(pw, windBias) * 92.0, 0.0, 1.0);
      return h > 0.0 ? pow(h, crestCurve / 1.65) : 0.0;
    }

    float evalReg2(vec2 pw, float windBias, float crestCurve) {
      float bias2 = max(0.0, windBias - 0.05);
      float raw = cellCollision(pw, windBias) +
        0.28 * cellCollision(pw * vec2(1.9, 2.1) + vec2(5.1, 3.7), bias2);
      float h = clamp(raw * 80.0, 0.0, 1.0);
      return h > 0.0 ? pow(h, crestCurve / 1.65) : 0.0;
    }

    float evalBlend(vec2 pw, float windBias, float sandDepth, float crestCurve) {
      SimplexCell dm = simplexCell(pw * vec2(0.18, 0.14) + vec2(3.7, 9.2), 0.0);
      float mask = clamp(0.5 + 0.55 * dm.n + (sandDepth - 0.5) * 1.75, 0.0, 1.0);
      mask = smoothstep(0.18, 0.82, mask);
      float erg = 0.08 + 0.92 * evalErg(pw, windBias, crestCurve);
      float reg = evalReg2(pw, windBias, crestCurve);
      return mix(reg, erg, mask);
    }

    float sampleMode(vec2 p, int mode) {
      vec2 pw = domainWarp(p);
      if (mode == 1) return evalBaseline(pw, u_crestCurve);
      if (mode == 2) return evalErg(pw, u_windBias, u_crestCurve);
      if (mode == 3) return evalReg1(pw, u_windBias, u_crestCurve);
      if (mode == 4) return evalReg2(pw, u_windBias, u_crestCurve);
      return evalBlend(pw, u_windBias, u_sandDepth, u_crestCurve);
    }

    void main() {
      vec2 fragPx = v_uv * u_res;
      int activeMode = u_mode;
      vec2 localUv = v_uv;
      vec2 panelRes = u_res;

      if (u_mode == 0) {
        if (abs(fragPx.x - u_res.x * 0.5) < 1.25 || abs(fragPx.y - u_res.y * 0.5) < 1.25) {
          gl_FragColor = vec4(0.243, 0.275, 0.220, 1.0);
          return;
        }
        bool right = v_uv.x >= 0.5;
        bool top = v_uv.y >= 0.5;
        if (top && !right) activeMode = 1;
        else if (top && right) activeMode = 2;
        else if (!top && !right) activeMode = 3;
        else activeMode = 4;

        localUv = vec2(fract(v_uv.x * 2.0), fract(v_uv.y * 2.0));
        panelRes = u_res * 0.5;
      }

      float aspect = panelRes.x / max(panelRes.y, 1.0);
      vec2 span = vec2(6.0 * aspect, 14.0) / u_zoom;
      vec2 p = u_pan + (localUv - 0.5) * span;

      float eps = max(0.0025, 0.010 / u_zoom);
      float h = sampleMode(p, activeMode);
      float hx0 = sampleMode(p - vec2(eps, 0.0), activeMode);
      float hx1 = sampleMode(p + vec2(eps, 0.0), activeMode);
      float hy0 = sampleMode(p - vec2(0.0, eps), activeMode);
      float hy1 = sampleMode(p + vec2(0.0, eps), activeMode);

      float dhdx = (hx1 - hx0) / (2.0 * eps);
      float dhdy = (hy1 - hy0) / (2.0 * eps);

      float zScale = 0.45;
      vec3 normal = normalize(vec3(-dhdx * zScale, -dhdy * zScale, 1.0));

      float az = radians(u_sunAzimuth);
      float alt = radians(u_sunAltitude);
      vec3 lightDir = vec3(
        cos(alt) * sin(az),
        cos(alt) * cos(az),
        sin(alt)
      );

      float shade = clamp(dot(normal, lightDir), 0.0, 1.0);

      vec3 col = vec3(
        (0.28 + 0.72 * shade) * (0.85 + 0.15 * h),
        (0.20 + 0.62 * shade) * (0.78 + 0.22 * h),
        (0.12 + 0.42 * shade) * (0.68 + 0.22 * h)
      );

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl, vertSrc, fragSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return null;
    }
    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return null;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  function mountLab(root) {
    const prevCleanup = ACTIVE_CLEANUPS.get(root);
    if (typeof prevCleanup === "function") {
      prevCleanup();
    }

    const canvas = root.querySelector("[data-dune-canvas]");
    const fallback = root.querySelector("[data-dune-fallback]");
    const compareOverlay = root.querySelector("[data-dune-compare-labels]");
    const telemetryEl = root.querySelector("[data-dune-telemetry]");
    const modeButtons = Array.from(root.querySelectorAll("[data-dune-mode]"));
    const sliderInputs = Array.from(root.querySelectorAll("[data-dune-param]"));
    const resetViewBtn = root.querySelector("[data-dune-reset-view]");
    const resetParamsBtn = root.querySelector("[data-dune-reset-params]");

    if (!canvas) return;

    const gl =
      canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false }) ||
      canvas.getContext("experimental-webgl", { antialias: false, alpha: false, depth: false, stencil: false });

    const program = gl ? createProgram(gl, VERT_SRC, FRAG_SRC) : null;
    if (!gl || !program) {
      canvas.style.display = "none";
      if (compareOverlay) compareOverlay.hidden = true;
      if (fallback) fallback.hidden = false;
      return;
    }

    if (fallback) fallback.hidden = true;
    canvas.style.display = "block";

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "a_pos");
    const uRes = gl.getUniformLocation(program, "u_res");
    const uPan = gl.getUniformLocation(program, "u_pan");
    const uZoom = gl.getUniformLocation(program, "u_zoom");
    const uMode = gl.getUniformLocation(program, "u_mode");
    const uWindBias = gl.getUniformLocation(program, "u_windBias");
    const uSandDepth = gl.getUniformLocation(program, "u_sandDepth");
    const uCrestCurve = gl.getUniformLocation(program, "u_crestCurve");
    const uSunAzimuth = gl.getUniformLocation(program, "u_sunAzimuth");
    const uSunAltitude = gl.getUniformLocation(program, "u_sunAltitude");

    const state = Object.assign({}, DEFAULTS);
    let rafId = 0;
    let destroyed = false;
    let dragging = false;
    let activePointerId = null;
    let lastClientX = 0;
    let lastClientY = 0;

    function syncUI() {
      for (const btn of modeButtons) {
        const m = Number(btn.getAttribute("data-dune-mode"));
        const active = m === state.mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      }

      if (compareOverlay) {
        compareOverlay.hidden = state.mode !== 0;
      }

      for (const input of sliderInputs) {
        const key = input.getAttribute("data-dune-param");
        if (!key || !(key in state)) continue;
        input.value = String(state[key]);
        const out = root.querySelector('[data-dune-readout="' + key + '"]');
        if (out) {
          if (key === "sunAzimuth" || key === "sunAltitude") {
            out.textContent = Math.round(state[key]) + " deg";
          } else {
            out.textContent = state[key].toFixed(2);
          }
        }
      }

      if (telemetryEl) {
        const label = MODE_LABELS[state.mode] || "CUSTOM";
        telemetryEl.textContent =
          label +
          " // ZOOM " +
          state.zoom.toFixed(2) +
          "x // PAN (" +
          state.panX.toFixed(2) +
          ", " +
          state.panY.toFixed(2) +
          ")";
      }
    }

    function render() {
      rafId = 0;
      if (destroyed) return;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uPan, state.panX, state.panY);
      gl.uniform1f(uZoom, state.zoom);
      gl.uniform1i(uMode, state.mode);
      gl.uniform1f(uWindBias, state.windBias);
      gl.uniform1f(uSandDepth, state.sandDepth);
      gl.uniform1f(uCrestCurve, state.crestCurve);
      gl.uniform1f(uSunAzimuth, state.sunAzimuth);
      gl.uniform1f(uSunAltitude, state.sunAltitude);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function scheduleRender() {
      if (destroyed || rafId !== 0) return;
      rafId = window.requestAnimationFrame(render);
    }

    function getPanelGeometry() {
      const rect = canvas.getBoundingClientRect();
      const panelW = state.mode === 0 ? rect.width * 0.5 : rect.width;
      const panelH = state.mode === 0 ? rect.height * 0.5 : rect.height;
      const aspect = panelW / Math.max(panelH, 1);
      const spanX = (6.0 * aspect) / state.zoom;
      const spanY = 14.0 / state.zoom;
      return { rect, panelW, panelH, spanX, spanY };
    }

    const onModeClick = (e) => {
      const btn = e.currentTarget;
      const nextMode = Number(btn.getAttribute("data-dune-mode"));
      if (!Number.isFinite(nextMode)) return;
      state.mode = nextMode;
      syncUI();
      scheduleRender();
    };

    const onSliderInput = (e) => {
      const input = e.currentTarget;
      const key = input.getAttribute("data-dune-param");
      const val = Number(input.value);
      if (!key || !Number.isFinite(val)) return;
      state[key] = val;
      syncUI();
      scheduleRender();
    };

    const onResetView = () => {
      state.panX = DEFAULTS.panX;
      state.panY = DEFAULTS.panY;
      state.zoom = DEFAULTS.zoom;
      syncUI();
      scheduleRender();
    };

    const onResetParams = () => {
      state.windBias = DEFAULTS.windBias;
      state.sandDepth = DEFAULTS.sandDepth;
      state.crestCurve = DEFAULTS.crestCurve;
      state.sunAzimuth = DEFAULTS.sunAzimuth;
      state.sunAltitude = DEFAULTS.sunAltitude;
      syncUI();
      scheduleRender();
    };

    const onPointerDown = (e) => {
      if (e.button !== 0) return;
      dragging = true;
      activePointerId = e.pointerId;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      canvas.classList.add("is-dragging");
      if (typeof canvas.setPointerCapture === "function") {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    };

    const onPointerMove = (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastClientX;
      const dy = e.clientY - lastClientY;
      lastClientX = e.clientX;
      lastClientY = e.clientY;

      const geom = getPanelGeometry();
      if (geom.panelW <= 0 || geom.panelH <= 0) return;

      state.panX -= (dx / geom.panelW) * geom.spanX;
      state.panY += (dy / geom.panelH) * geom.spanY;
      syncUI();
      scheduleRender();
    };

    const stopDrag = (e) => {
      if (!dragging || (e.pointerId !== undefined && e.pointerId !== activePointerId)) return;
      dragging = false;
      activePointerId = null;
      canvas.classList.remove("is-dragging");
    };

    const onWheel = (e) => {
      e.preventDefault();
      const geom = getPanelGeometry();
      if (geom.rect.width <= 0 || geom.rect.height <= 0) return;

      const normX = Math.min(0.999999, Math.max(0.0, (e.clientX - geom.rect.left) / geom.rect.width));
      const normY = Math.min(0.999999, Math.max(0.0, 1.0 - (e.clientY - geom.rect.top) / geom.rect.height));

      const localU = state.mode === 0 ? (normX * 2.0) - Math.floor(normX * 2.0) : normX;
      const localV = state.mode === 0 ? (normY * 2.0) - Math.floor(normY * 2.0) : normY;

      const factor = Math.exp(-e.deltaY * 0.0014);
      const nextZoom = Math.min(8.0, Math.max(0.25, state.zoom * factor));
      if (Math.abs(nextZoom - state.zoom) < 1e-5) return;

      const aspect = geom.panelW / Math.max(geom.panelH, 1);
      const oldSpanX = (6.0 * aspect) / state.zoom;
      const oldSpanY = 14.0 / state.zoom;
      const newSpanX = (6.0 * aspect) / nextZoom;
      const newSpanY = 14.0 / nextZoom;

      const cursorWorldX = state.panX + (localU - 0.5) * oldSpanX;
      const cursorWorldY = state.panY + (localV - 0.5) * oldSpanY;

      state.zoom = nextZoom;
      state.panX = cursorWorldX - (localU - 0.5) * newSpanX;
      state.panY = cursorWorldY - (localV - 0.5) * newSpanY;

      syncUI();
      scheduleRender();
    };

    for (const btn of modeButtons) btn.addEventListener("click", onModeClick);
    for (const input of sliderInputs) input.addEventListener("input", onSliderInput);
    if (resetViewBtn) resetViewBtn.addEventListener("click", onResetView);
    if (resetParamsBtn) resetParamsBtn.addEventListener("click", onResetParams);

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    let resizeObserver = null;
    const onResize = () => scheduleRender();
    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", onResize);
    }

    syncUI();
    scheduleRender();

    const cleanup = () => {
      destroyed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      for (const btn of modeButtons) btn.removeEventListener("click", onModeClick);
      for (const input of sliderInputs) input.removeEventListener("input", onSliderInput);
      if (resetViewBtn) resetViewBtn.removeEventListener("click", onResetView);
      if (resetParamsBtn) resetParamsBtn.removeEventListener("click", onResetParams);

      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", stopDrag);
      canvas.removeEventListener("pointercancel", stopDrag);
      canvas.removeEventListener("wheel", onWheel);

      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", onResize);
      }

      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
    };

    ACTIVE_CLEANUPS.add(cleanup);
    if (typeof window.addCleanup === "function") {
      window.addCleanup(() => {
        if (ACTIVE_CLEANUPS.delete(cleanup)) {
          cleanup();
        }
      });
    }
  }

  function mountAll() {
    drainCleanups();
    const roots = document.querySelectorAll(ROOT_SELECTOR);
    for (const root of roots) {
      mountLab(root);
    }
  }

  if (!window.__rtdDuneNoiseNavBound) {
    window.__rtdDuneNoiseNavBound = true;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mountAll);
    } else {
      mountAll();
    }
    document.addEventListener("nav", mountAll);
  } else {
    mountAll();
  }
})();
