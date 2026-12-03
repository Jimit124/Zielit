/* ==========================================================================
   ZIELIT — Hero 3D signal constellation (Three.js, self-hosted)
   Progressive enhancement: the SVG constellation stays in the HTML and is
   used automatically if WebGL is unavailable or this module fails to load.
   ========================================================================== */
import * as THREE from "./assets/vendor/three.module.min.js";

const host = document.querySelector(".constellation");
if (host) init(host).catch(() => host.classList.remove("has-3d"));

async function init(host) {
  // --- capability check ---------------------------------------------------
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2") || probe.getContext("webgl");
  if (!gl) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = window.matchMedia("(max-width: 700px)").matches;

  const C = {
    void: 0x14111f, voidSoft: 0x1d1a2b, ember: 0xff5a3c,
    cobalt: 0x4d479a, cobaltSoft: 0x8f87e6, chalk: 0xf5f5fa, signal: 0x2fd68c,
  };

  // --- renderer / scene ---------------------------------------------------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = "const-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.8, 15.5);

  scene.add(new THREE.AmbientLight(0xb9b4ff, 0.55));
  const key = new THREE.PointLight(C.ember, 40, 30, 1.6);
  key.position.set(0, 0, 0);
  scene.add(key);
  const rimLight = new THREE.DirectionalLight(C.cobaltSoft, 1.1);
  rimLight.position.set(-6, 5, 6);
  scene.add(rimLight);

  const rig = new THREE.Group();
  scene.add(rig);

  // --- helpers --------------------------------------------------------------
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.45)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();

  function glow(color, size, opacity) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    s.scale.set(size, size, 1);
    return s;
  }

  function label(text, hex) {
    const dpr = 2, w = 220, h = 64;
    const c = document.createElement("canvas"); c.width = w * dpr; c.height = h * dpr;
    const g = c.getContext("2d"); g.scale(dpr, dpr);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = '600 20px "IBM Plex Mono", "Courier New", monospace';
    g.fillStyle = "rgba(245,245,250,.92)";
    if (g.letterSpacing !== undefined) g.letterSpacing = "2px";
    g.fillText(text, w / 2, h / 2);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
    s.renderOrder = 10;
    s.scale.set(w / 100 * 1.25, h / 100 * 1.25, 1);
    return s;
  }

  // --- shape helpers ---------------------------------------------------------
  function rr(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  const ext = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 10 });
  const mat = (color, e = 0.15, rough = 0.4, metal = 0.15) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: e, roughness: rough, metalness: metal });
  const part = (geo, m, x = 0, y = 0, z = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; return o; };

  // --- hub: a megaphone broadcasting campaign waves -----------------------------
  const hub = new THREE.Group();
  rig.add(hub);
  const mega = new THREE.Group();
  const emberM = mat(C.ember, 0.55, 0.35, 0.2), chalkM = mat(C.chalk, 0.12, 0.4, 0.1), cobM = mat(C.cobaltSoft, 0.4, 0.35, 0.3);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.24, 1.3, 40), emberM);
  cone.rotation.z = -Math.PI / 2; cone.position.x = 0.35;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 14, 56), cobM);
  rim.rotation.y = Math.PI / 2; rim.position.x = 1.0;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.55, 28), chalkM);
  back.rotation.z = -Math.PI / 2; back.position.x = -0.5;
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.2), cobM);
  handle.position.set(-0.1, -0.62, 0); handle.rotation.z = 0.25;
  mega.add(cone, rim, back, handle);
  mega.position.x = -0.55; mega.scale.setScalar(1.25);
  hub.add(mega);
  const hubGlow = glow(C.ember, 5.2, 0.5);
  hub.add(hubGlow);

  // broadcast waves leaving the megaphone mouth
  const waves = [0, 1, 2].map((i) => {
    const w = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.035, 8, 56, 1.9),
      new THREE.MeshBasicMaterial({ color: i % 2 ? C.cobaltSoft : C.ember, transparent: true, opacity: 0.8, depthWrite: false })
    );
    w.rotation.z = -0.95;
    w.position.x = 0.95;
    hub.add(w);
    return { w, off: i / 3 };
  });

  // --- channel tiles (app-icon style, each with its own marketing glyph) ------------
  function iconFor(name, accent) {
    const g = new THREE.Group();
    const A = mat(accent, 0.7, 0.35, 0.2), W = mat(C.chalk, 0.18, 0.4, 0.1), D = mat(C.void, 0.0, 0.6, 0.2), B = mat(C.cobaltSoft, 0.45, 0.35, 0.2);
    if (name === "EMAIL") {
      g.add(part(ext(rr(0.68, 0.46, 0.06), 0.05), W, 0, 0, 0));
      const tri = new THREE.Shape(); tri.moveTo(-0.34, 0.23); tri.lineTo(0.34, 0.23); tri.lineTo(0, -0.07); tri.closePath();
      g.add(part(ext(tri, 0.02), A, 0, 0, 0.065));
    } else if (name === "PHONE") {
      g.add(part(ext(rr(0.38, 0.66, 0.08), 0.06), W));
      g.add(part(ext(rr(0.3, 0.5, 0.04), 0.02), D, 0, 0.02, 0.07));
      g.add(part(ext(rr(0.2, 0.06, 0.02), 0.02), A, 0, 0.12, 0.1));
      g.add(part(ext(rr(0.14, 0.06, 0.02), 0.02), B, -0.03, 0.0, 0.1));
    } else if (name === "DM") {
      g.add(part(ext(rr(0.72, 0.48, 0.12), 0.05), W, 0, 0.05));
      const tail = new THREE.Shape(); tail.moveTo(-0.24, -0.18); tail.lineTo(-0.04, -0.18); tail.lineTo(-0.3, -0.38); tail.closePath();
      g.add(part(ext(tail, 0.05), W));
      [-0.18, 0, 0.18].forEach((x) => g.add(part(new THREE.SphereGeometry(0.052, 14, 14), A, x, 0.05, 0.1)));
    } else if (name === "AI") {
      const star = (o, ii) => { const s = new THREE.Shape(); for (let k = 0; k < 8; k++) { const r = k % 2 ? ii : o, a = (k * Math.PI) / 4 + Math.PI / 2; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
      g.add(part(ext(star(0.36, 0.09), 0.06), A, -0.05, -0.03));
      const small = part(ext(star(0.17, 0.045), 0.05), B, 0.25, 0.25); g.add(small);
    } else if (name === "PRIVACY") {
      const s = new THREE.Shape(); s.moveTo(0, 0.38); s.lineTo(0.3, 0.28); s.lineTo(0.3, 0); s.bezierCurveTo(0.3, -0.2, 0.15, -0.32, 0, -0.4); s.bezierCurveTo(-0.15, -0.32, -0.3, -0.2, -0.3, 0); s.lineTo(-0.3, 0.28); s.closePath();
      g.add(part(ext(s, 0.06), W));
      g.add(part(new THREE.BoxGeometry(0.14, 0.06, 0.04), A, -0.1, -0.03, 0.09, -Math.PI / 4));
      g.add(part(new THREE.BoxGeometry(0.3, 0.06, 0.04), A, 0.04, 0.02, 0.09, 0.83));
    } else { // GOVERN: checklist clipboard
      g.add(part(ext(rr(0.5, 0.68, 0.06), 0.05), W));
      g.add(part(new THREE.BoxGeometry(0.2, 0.09, 0.05), A, 0, 0.32, 0.06));
      [0.1, -0.04, -0.18].forEach((y, i) => { g.add(part(new THREE.BoxGeometry(0.06, 0.06, 0.03), A, -0.14, y, 0.07)); g.add(part(new THREE.BoxGeometry(0.22, 0.04, 0.03), i === 2 ? B : D, 0.07, y, 0.07)); });
    }
    g.position.z = 0.16;
    return g;
  }

  const names = ["EMAIL", "PHONE", "DM", "AI", "PRIVACY", "GOVERN"];
  const nodes = [];
  const R = 3.8;
  names.forEach((name, i) => {
    const a = (i / names.length) * Math.PI * 2 - Math.PI / 2;
    const y = Math.sin(i * 1.7) * 0.55;
    const pos = new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R);
    const accent = i % 2 === 0 ? C.ember : C.cobaltSoft;

    const g = new THREE.Group(); g.position.copy(pos);
    const tile = part(ext(rr(1.05, 1.05, 0.26), 0.14), new THREE.MeshStandardMaterial({ color: C.voidSoft, roughness: 0.35, metalness: 0.5, emissive: accent, emissiveIntensity: 0.16 }), 0, 0, 0);
    const edge = part(ext(rr(1.12, 1.12, 0.29), 0.04), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.55 }), 0, 0, -0.04);
    const g1 = glow(accent, 2.3, 0.28);
    const lab = label(name); lab.position.set(0, -0.98, 0.2);
    g.add(edge, tile, iconFor(name, accent), g1, lab);
    rig.add(g);
    nodes.push({ g, tile, base: pos.clone(), phase: i * 1.1, accent });

    // dashed link to the megaphone
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]),
      new THREE.LineDashedMaterial({ color: C.chalk, transparent: true, opacity: 0.28, dashSize: 0.14, gapSize: 0.12 })
    );
    line.computeLineDistances();
    rig.add(line);

    // outbound campaign pulses (ember/cobalt) and inbound leads (green)
    nodes[i].pulses = [0, 0.5].map((off, k) => {
      const p = glow(k ? C.signal : accent, k ? 0.8 : 0.95, 0.95);
      rig.add(p);
      return { sprite: p, off, dir: k ? -1 : 1 };
    });
  });

  // --- particle field ---------------------------------------------------------
  const COUNT = isSmall ? 260 : 520;
  const pPos = new Float32Array(COUNT * 3), pCol = new Float32Array(COUNT * 3);
  const cA = new THREE.Color(C.cobaltSoft), cB = new THREE.Color(C.ember), cC = new THREE.Color(C.chalk);
  for (let i = 0; i < COUNT; i++) {
    const r = 5.2 + Math.random() * 5.5, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pPos[i * 3 + 1] = (r * Math.cos(ph)) * 0.7;
    pPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    const pick = Math.random(); const col = pick < 0.12 ? cB : pick < 0.5 ? cA : cC;
    pCol.set([col.r, col.g, col.b], i * 3);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.055, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
  }));
  scene.add(particles);

  // --- sizing -----------------------------------------------------------------
  function resize() {
    const w = host.clientWidth || 480, h = host.clientHeight || w;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 380 ? 42 : 36;       // keep the full system in frame on phones
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(host);

  // --- interaction --------------------------------------------------------------
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    const r = host.getBoundingClientRect();
    target.x = THREE.MathUtils.clamp(((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 2, -1, 1);
    target.y = THREE.MathUtils.clamp(((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 2, -1, 1);
  }, { passive: true });

  // --- loop ---------------------------------------------------------------------
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  let visible = true, running = false, intro = reduceMotion ? 1 : 0;
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (intro < 1) intro = Math.min(1, intro + dt / 1.6);
    const e = ease(intro);

    cur.x += (target.x - cur.x) * 0.05;
    cur.y += (target.y - cur.y) * 0.05;

    rig.rotation.y = t * 0.16 + cur.x * 0.55;
    rig.rotation.x = 0.28 + cur.y * 0.28 + Math.sin(t * 0.4) * 0.03;
    rig.scale.setScalar(0.55 + 0.45 * e);
    particles.rotation.y = -t * 0.025;
    particles.material.opacity = 0.7 * e;

    hub.rotation.y = -rig.rotation.y - 0.5 + Math.sin(t * 0.5) * 0.3;
    hub.rotation.x = -rig.rotation.x * 0.6;
    mega.rotation.z = Math.sin(t * 1.2) * 0.03;
    const beat = 1 + Math.sin(t * 2.4) * 0.03;
    mega.scale.setScalar(1.25 * beat);
    hubGlow.material.opacity = 0.45 + Math.sin(t * 2.4) * 0.1;
    key.intensity = 36 + Math.sin(t * 2.4) * 6;
    waves.forEach((wv) => {
      const u = (t * 0.45 + wv.off) % 1;
      wv.w.scale.setScalar(0.5 + u * 2.4);
      wv.w.material.opacity = 0.85 * Math.sin(Math.min(1, u * 1.15) * Math.PI);
    });

    nodes.forEach((n) => {
      n.g.position.y = n.base.y + Math.sin(t * 0.9 + n.phase) * 0.14;
      n.g.rotation.y = -rig.rotation.y + Math.sin(t * 0.7 + n.phase) * 0.18;
      n.tile.material.emissiveIntensity = 0.14 + (Math.sin(t * 1.6 + n.phase) + 1) * 0.07;
      n.pulses.forEach((p) => {
        let u = (t * 0.32 + p.off + n.phase * 0.17) % 1; if (p.dir < 0) u = 1 - u;
        tmp.copy(n.g.position).multiplyScalar(u);
        p.sprite.position.copy(tmp);
        p.sprite.material.opacity = 0.95 * Math.sin(u * Math.PI);
      });
    });

    renderer.render(scene, camera);
  }

  function loop() {
    if (!running) return;
    frame();
    requestAnimationFrame(loop);
  }
  function start() { if (running || reduceMotion) return; running = true; clock.getDelta(); requestAnimationFrame(loop); }
  function stop() { running = false; }

  if (reduceMotion) { clock.elapsedTime = 2.2; frame(); }
  else start();

  new IntersectionObserver((en) => { visible = en[0].isIntersecting; visible && !document.hidden ? start() : stop(); }, { threshold: 0.01 }).observe(host);
  document.addEventListener("visibilitychange", () => { document.hidden ? stop() : visible && start(); });

  renderer.domElement.addEventListener("webglcontextlost", (ev) => { ev.preventDefault(); stop(); host.classList.remove("has-3d"); });

  // reveal: swap out the SVG fallback only once the first frame is on screen
  requestAnimationFrame(() => host.classList.add("has-3d"));
}
