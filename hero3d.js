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
  const rim = new THREE.DirectionalLight(C.cobaltSoft, 1.1);
  rim.position.set(-6, 5, 6);
  scene.add(rim);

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
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    s.scale.set(w / 100 * 1.25, h / 100 * 1.25, 1);
    return s;
  }

  // --- hub ------------------------------------------------------------------
  const hub = new THREE.Group();
  rig.add(hub);
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.78, 2),
    new THREE.MeshStandardMaterial({ color: C.ember, emissive: C.ember, emissiveIntensity: 0.65, roughness: 0.35, metalness: 0.2, flatShading: true })
  );
  hub.add(core);
  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.12, 1),
    new THREE.MeshBasicMaterial({ color: C.cobaltSoft, wireframe: true, transparent: true, opacity: 0.4 })
  );
  hub.add(cage);
  const cage2 = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.5, 0),
    new THREE.MeshBasicMaterial({ color: C.ember, wireframe: true, transparent: true, opacity: 0.16 })
  );
  hub.add(cage2);
  const hubGlow = glow(C.ember, 5.2, 0.55);
  hub.add(hubGlow);

  // --- orbits ---------------------------------------------------------------
  function ring(radius, color, opacity, tiltX, tiltZ) {
    const pts = [];
    for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius)); }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
    l.rotation.set(tiltX, 0, tiltZ);
    return l;
  }
  const ringA = ring(3.6, C.chalk, 0.16, 0.0, 0.0);
  const ringB = ring(4.5, C.cobaltSoft, 0.14, 0.9, 0.35);
  const ringC = ring(2.5, C.ember, 0.12, -0.7, -0.5);
  rig.add(ringA, ringB, ringC);

  // --- nodes ----------------------------------------------------------------
  const names = ["EMAIL", "PHONE", "DM", "AI", "PRIVACY", "GOVERN"];
  const nodes = [];
  const R = 3.6;
  names.forEach((name, i) => {
    const a = (i / names.length) * Math.PI * 2 - Math.PI / 2;
    const y = Math.sin(i * 1.7) * 0.55;
    const pos = new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R);
    const accent = i % 2 === 0 ? C.ember : C.cobaltSoft;

    const g = new THREE.Group(); g.position.copy(pos);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 40, 40),
      new THREE.MeshStandardMaterial({ color: C.voidSoft, roughness: 0.28, metalness: 0.65, emissive: accent, emissiveIntensity: 0.3 })
    );
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.012, 8, 72),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.75 })
    );
    const halo2 = halo.clone(); halo2.scale.setScalar(1.25); halo2.material = halo.material.clone(); halo2.material.opacity = 0.25;
    const g1 = glow(accent, 2.1, 0.32);
    const lab = label(name); lab.position.set(0, -1.15, 0);
    g.add(orb, halo, halo2, g1, lab);
    rig.add(g);
    nodes.push({ g, halo, halo2, orb, base: pos.clone(), phase: i * 1.1, accent });

    // link to hub
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]),
      new THREE.LineBasicMaterial({ color: C.chalk, transparent: true, opacity: 0.2 })
    );
    rig.add(line);

    // traveling pulses (two per link, opposite phase, in/out)
    nodes[i].pulses = [0, 0.5].map((off, k) => {
      const p = glow(k ? C.cobaltSoft : accent, 0.9, 0.95);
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

    core.rotation.y = t * 0.6; core.rotation.x = t * 0.3;
    cage.rotation.y = -t * 0.35; cage.rotation.z = t * 0.2;
    cage2.rotation.x = t * 0.18; cage2.rotation.y = t * 0.25;
    const beat = 1 + Math.sin(t * 2.4) * 0.05;
    core.scale.setScalar(beat);
    hubGlow.material.opacity = 0.5 + Math.sin(t * 2.4) * 0.12;
    key.intensity = 36 + Math.sin(t * 2.4) * 6;

    ringA.rotation.y = t * 0.1; ringB.rotation.y = -t * 0.07; ringC.rotation.y = t * 0.12;

    nodes.forEach((n) => {
      n.g.position.y = n.base.y + Math.sin(t * 0.9 + n.phase) * 0.14;
      n.halo.rotation.x = t * 0.8 + n.phase; n.halo.rotation.y = t * 0.5;
      n.halo2.rotation.x = -t * 0.5; n.halo2.rotation.z = t * 0.7 + n.phase;
      n.orb.material.emissiveIntensity = 0.28 + (Math.sin(t * 1.6 + n.phase) + 1) * 0.1;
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
