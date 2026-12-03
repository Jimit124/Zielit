/* ==========================================================================
   ZIELIT — small 3D accents (Three.js, self-hosted)
   - Any <div class="accent3d" data-shape="hub|shield|bars|globe|envelope|neural|pulse|lock">
     becomes a live WebGL tile.
   - On inner pages with an <h1> and no manual tile, one is injected beside
     the page header, with a shape chosen from the file name.
   Silent no-op without WebGL (the page is complete without it).
   ========================================================================== */
import * as THREE from "./assets/vendor/three.module.min.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const COL = { void: 0x14111f, soft: 0x1d1a2b, ember: 0xff5a3c, cob: 0x8f87e6, chalk: 0xf5f5fa };

const SHAPE_BY_PAGE = {
  "capabilities": "hub", "industries": "bars", "insights": "bars", "about": "globe",
  "contact": "envelope", "email-marketing": "envelope", "phone-marketing": "pulse",
  "dm-marketing": "hub", "privacy-assessment": "shield", "privacy-governance": "shield",
  "privacy-assessment-before-campaign": "shield", "texas-data-privacy-act-marketing": "shield",
  "tcpa-vs-can-spam": "shield", "texas-sms-marketing-sb140": "pulse",
  "ai-enablement": "neural", "ai-governance": "neural", "ai-governance-checklist-marketing": "neural",
};

function webgl() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }
  catch { return false; }
}

function inject() {
  if (document.querySelector(".accent3d")) return;
  const page = (location.pathname.split("/").pop() || "index").replace(".html", "");
  if (page === "index" || page === "" || page === "contact") return; // contact: keep the form clear
  const h1 = document.querySelector("h1");
  const wrap = h1 && h1.closest(".container");
  if (!wrap) return;
  wrap.classList.add("has-accent");
  const el = document.createElement("div");
  el.className = "accent3d accent-corner";
  el.setAttribute("aria-hidden", "true");
  el.dataset.shape = SHAPE_BY_PAGE[page] || "hub";
  wrap.appendChild(el);
}

// ---------------------------------------------------------------- shapes ---
const mats = {
  wire: (c, o = 0.6) => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: o }),
  solid: (c, e = 0.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.4, metalness: 0.2, flatShading: true }),
  line: (c, o = 0.5) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o }),
};

const shapes = {
  hub(g) {
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), mats.solid(COL.ember, 0.6));
    const cage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), mats.wire(COL.cob, 0.45));
    g.add(core, cage);
    const sats = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), mats.solid(i % 2 ? COL.cob : COL.ember, 0.9));
      s.userData = { a, r: 1.75, y: Math.sin(i * 1.7) * 0.4 };
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), mats.line(COL.chalk, 0.25));
      s.userData.line = l; g.add(s, l); sats.push(s);
    }
    return (t) => {
      core.rotation.y = t * 0.7; cage.rotation.x = t * 0.3; cage.rotation.y = -t * 0.4;
      sats.forEach((s) => {
        const a = s.userData.a + t * 0.45;
        s.position.set(Math.cos(a) * s.userData.r, s.userData.y + Math.sin(t + s.userData.a) * 0.1, Math.sin(a) * s.userData.r);
        s.userData.line.geometry.setFromPoints([new THREE.Vector3(), s.position]);
      });
    };
  },

  shield(g) {
    const layers = [];
    [COL.cob, COL.chalk, COL.ember].forEach((c, i) => {
      const geo = new THREE.BoxGeometry(1.6, 0.12, 1.6);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: COL.soft, roughness: 0.3, metalness: 0.6, emissive: c, emissiveIntensity: 0.38 }));
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), mats.line(c, 0.95));
      const grp = new THREE.Group(); grp.add(m, e); grp.position.y = (i - 1) * 0.62; g.add(grp); layers.push(grp);
    });
    const dot = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), mats.solid(COL.ember, 1));
    g.add(dot);
    return (t) => {
      layers.forEach((l, i) => { l.rotation.y = Math.sin(t * 0.6 + i) * 0.35 + t * 0.1; l.position.y = (i - 1) * (0.62 + Math.sin(t * 1.1) * 0.12); });
      dot.position.y = Math.sin(t * 1.1 + 1) * 0.9; dot.rotation.y = t * 2;
    };
  },

  bars(g) {
    const bars = [], N = 5;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const geo = new THREE.BoxGeometry(0.28, 1, 0.28);
      const hot = (i + j) % 5 === 0;
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: hot ? COL.ember : COL.soft, emissive: hot ? COL.ember : COL.cob, emissiveIntensity: hot ? 0.55 : 0.18, roughness: 0.35, metalness: 0.4 }));
      m.position.set((i - 2) * 0.42, 0, (j - 2) * 0.42); m.userData = { i, j }; g.add(m); bars.push(m);
    }
    return (t) => bars.forEach((m) => {
      const h = 0.35 + (Math.sin(t * 1.2 + m.userData.i * 0.9) + Math.cos(t * 0.9 + m.userData.j * 1.1) + 2) * 0.38;
      m.scale.y = h; m.position.y = h / 2 - 0.5;
    });
  },

  globe(g) {
    const sph = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18), mats.wire(COL.cob, 0.35));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 24), mats.solid(COL.ember, 0.5));
    g.add(sph, core);
    const pts = [];
    for (let i = 0; i < 18; i++) {
      const ph = Math.acos(2 * Math.random() - 1), th = Math.random() * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mats.solid(i % 3 ? COL.chalk : COL.ember, 1));
      p.position.set(1.15 * Math.sin(ph) * Math.cos(th), 1.15 * Math.cos(ph), 1.15 * Math.sin(ph) * Math.sin(th));
      sph.add(p);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.01, 6, 100), mats.solid(COL.chalk, 0.8)); ring.rotation.x = 1.2; g.add(ring);
    return (t) => { sph.rotation.y = t * 0.3; core.rotation.y = -t * 0.5; ring.rotation.z = t * 0.4; };
  },

  envelope(g) {
    const geo = new THREE.BoxGeometry(2, 1.3, 0.14);
    const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: COL.soft, roughness: 0.3, metalness: 0.5, emissive: COL.cob, emissiveIntensity: 0.15 }));
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo), mats.line(COL.chalk, 0.9));
    const flap = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1, 0.65, 0.09), new THREE.Vector3(0, -0.12, 0.09), new THREE.Vector3(1, 0.65, 0.09)]), mats.line(COL.ember, 1));
    const seal = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), mats.solid(COL.ember, 1)); seal.position.set(0, -0.12, 0.12);
    const grp = new THREE.Group(); grp.add(body, edge, flap, seal); g.add(grp);
    const trail = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.5 + i * 0.35, 0.008, 6, 80), mats.solid(COL.cob, 0.7)); r.rotation.x = Math.PI / 2; g.add(r); trail.push(r); }
    return (t) => { grp.rotation.y = Math.sin(t * 0.7) * 0.7; grp.rotation.x = Math.sin(t * 0.5) * 0.25; grp.position.y = Math.sin(t * 1.1) * 0.1; trail.forEach((r, i) => { r.position.y = -0.9; r.scale.setScalar(0.85 + ((t * 0.4 + i / 3) % 1) * 0.5); r.material.opacity = 0.7 * (1 - ((t * 0.4 + i / 3) % 1)); }); };
  },

  neural(g) {
    const N = 22, pts = [];
    for (let i = 0; i < N; i++) {
      const ph = Math.acos(2 * Math.random() - 1), th = Math.random() * Math.PI * 2, r = 0.9 + Math.random() * 0.5;
      pts.push(new THREE.Vector3(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)));
    }
    const nodes = pts.map((p, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), mats.solid(i % 4 === 0 ? COL.ember : COL.cob, 1)); m.position.copy(p); g.add(m); return m; });
    const lp = [];
    pts.forEach((a, i) => pts.forEach((b, j) => { if (j > i && a.distanceTo(b) < 1.05) lp.push(a, b); }));
    const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp), mats.line(COL.chalk, 0.28));
    g.add(lines);
    return (t) => { g.rotation.y = t * 0.35; nodes.forEach((n, i) => n.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.35)); };
  },

  lock(g) {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.8), new THREE.MeshStandardMaterial({ color: COL.soft, roughness: 0.28, metalness: 0.7, emissive: COL.ember, emissiveIntensity: 0.18 }));
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.5, 1.1, 0.8)), mats.line(COL.chalk, 0.85));
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.09, 12, 40, Math.PI), mats.solid(COL.cob, 0.7));
    shackle.position.y = 0.55;
    const key = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.32, 20), mats.solid(COL.ember, 1)); key.rotation.x = Math.PI / 2; key.position.z = 0.42;
    const grp = new THREE.Group(); grp.add(body, edge, shackle, key); g.add(grp);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.01, 6, 100), mats.solid(COL.cob, 0.7));
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.01, 6, 100), mats.solid(COL.ember, 0.6)); g.add(r1, r2);
    return (t) => { grp.rotation.y = Math.sin(t * 0.6) * 0.6; grp.position.y = Math.sin(t) * 0.08; shackle.position.y = 0.55 + (Math.sin(t * 1.4) + 1) * 0.04; r1.rotation.x = 1.2 + t * 0.2; r2.rotation.y = t * 0.25; r2.rotation.x = 0.6; };
  },

  pulse(g) {
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 24), mats.solid(COL.ember, 0.9)); g.add(core);
    const rings = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 90), mats.solid(i % 2 ? COL.cob : COL.ember, 1)); g.add(r); rings.push(r); }
    return (t) => { core.scale.setScalar(1 + Math.sin(t * 3) * 0.1); rings.forEach((r, i) => { const u = (t * 0.45 + i / 4) % 1; r.scale.setScalar(0.5 + u * 1.5); r.material.opacity = 0.9 * (1 - u); r.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.35; r.rotation.y = Math.cos(t * 0.4) * 0.25; }); };
  },
};

// ---------------------------------------------------------------- mount ----
function mount(el) {
  const build = shapes[el.dataset.shape] || shapes.hub;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.domElement.setAttribute("aria-hidden", "true");
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50); camera.position.set(0, 0.5, 6.4);
  scene.add(new THREE.AmbientLight(0xb9b4ff, 0.7));
  const l1 = new THREE.PointLight(COL.ember, 30, 20, 1.6); l1.position.set(2.5, 2, 3); scene.add(l1);
  const l2 = new THREE.DirectionalLight(COL.cob, 1.1); l2.position.set(-3, 3, 4); scene.add(l2);

  const rig = new THREE.Group(); rig.rotation.x = 0.3; scene.add(rig);
  const update = build(rig);

  const size = () => { const w = el.clientWidth || 180, h = el.clientHeight || w; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  size(); new ResizeObserver(size).observe(el);

  const m = { x: 0, y: 0 }, c = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { m.x = (e.clientX / innerWidth - 0.5) * 2; m.y = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

  const clock = new THREE.Clock(); let run = false;
  const frame = () => {
    const t = clock.elapsedTime; clock.getDelta();
    c.x += (m.x - c.x) * 0.05; c.y += (m.y - c.y) * 0.05;
    rig.rotation.y = t * 0.2 + c.x * 0.5; rig.rotation.x = 0.3 + c.y * 0.2;
    update(t); renderer.render(scene, camera);
  };
  const loop = () => { if (!run) return; frame(); requestAnimationFrame(loop); };
  const start = () => { if (run || reduce) return; run = true; clock.getDelta(); requestAnimationFrame(loop); };
  const stop = () => { run = false; };

  if (reduce) { clock.elapsedTime = 1.5; frame(); } else start();
  new IntersectionObserver((e) => (e[0].isIntersecting && !document.hidden ? start() : stop()), { threshold: 0.01 }).observe(el);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  requestAnimationFrame(() => el.classList.add("is-live"));
}

if (webgl()) {
  try {
    inject();
    const lazy = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !e.target.dataset.mounted) { e.target.dataset.mounted = "1"; lazy.unobserve(e.target); try { mount(e.target); } catch (err) { /* decorative */ } }
    }), { rootMargin: "300px" });
    document.querySelectorAll(".accent3d").forEach((el) => lazy.observe(el));
  } catch (e) { /* decorative only */ }
}
