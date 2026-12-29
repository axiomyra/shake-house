// Draws the brick house on its shake table. Every frame depends only on the time, so it can be played, paused and rewound.
import * as THREE from 'three';
const W = 6, D = 5, H = 2.86, BL = 0.5, BH = 0.26, BT = 0.24, SWAY = 40; // movement is drawn 40 times larger than it is
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const COLOURS = { bars: 0x1746d1, band: 0x1746d1, plinth: 0x1746d1, light: 0x1746d1 };
// How far the table has moved, in metres on screen.
export const table = (t, peak) => { if (t <= 0 || t >= 12) return 0; const e = Math.min(1, t / 2.2) ** 2 * (t < 6 ? 1 : Math.exp(-(t - 6) * 0.62)); return e * peak * 0.62 * (0.5 * Math.sin(8.2 * t + 0.2) + 0.34 * Math.sin(13.2 * t + 1.9) + 0.26 * Math.sin(18.8 * t + 0.7) + 0.12 * Math.sin(35 * t)); };

export function makeHouse(run, parts, { wall = 0xc96a45, trim = 0xf2e9d8 } = {}) {
  const g = new THREE.Group(), std = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), box = (w, h, d, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.castShadow = b.receiveShadow = true; return b; };
  // bricks
  const bricks = [], rows = Math.round(H / BH);
  const holes = (side, y) => side === 0 ? [...(y < 2.1 ? [[-0.5, 0.5]] : []), ...(y > 0.8 && y < 2.05 ? [[-2.33, -1.37], [1.37, 2.33]] : [])] : y > 0.8 && y < 2.05 ? [[-0.62, 0.62]] : [];
  for (let side = 0; side < 4; side++) { const long = side % 2 ? D : W, n = Math.round(long / BL);
    for (let r = 0; r < rows; r++) for (let i = 0; i <= n; i++) {
      const off = r % 2 ? 0 : BL / 2; let a = -long / 2 + i * BL - off, b = a + BL; a = Math.max(a, -long / 2); b = Math.min(b, long / 2); const y = (r + 0.5) * BH; let bits = [[a, b]]; for (const [h, k] of holes(side, y)) bits = bits.flatMap(([p, q]) => [[p, Math.min(q, h)], [Math.max(p, k), q]]); for (const [p0, q0] of bits) { if (q0 - p0 < 0.05) continue; const u = (p0 + q0) / 2;
      const out = (side % 2 ? W : D) / 2 - BT / 2, p = side === 0 ? [u, y, out] : side === 2 ? [u, y, -out] : side === 1 ? [out, y, u] : [-out, y, u]; bricks.push({ p, len: q0 - p0, turn: side % 2, side, u, r }); }
    } }
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, BH * 0.93, BT), new THREE.MeshStandardMaterial({ roughness: 0.92 }), bricks.length), base = new THREE.Color(wall), c = new THREE.Color(); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  bricks.forEach((b, i) => { c.copy(base).offsetHSL((hash(i) - 0.5) * 0.02, 0, (hash(i + 900) - 0.5) * 0.09); mesh.setColorAt(i, c);
    const edge = Math.min(...(b.side === 0 ? [0, 1.85, -1.85] : [0]).map((h) => Math.abs(Math.abs(b.u - h) - 0.55 - Math.abs(b.p[1] - 1.45) * 0.75))); b.weak = Math.max(0, 1 - edge / 0.42); // cracks run diagonally from the corners of doors and windows
    const inward = hash(i + 50) < 0.62 ? -1 : 1, nx = b.turn ? Math.sign(b.p[0]) : 0, nz = b.turn ? 0 : Math.sign(b.p[2]); b.v = [nx * inward * (0.5 + hash(i + 7) * 1.3) + (hash(i + 3) - 0.5) * 1.5, 0.2 + hash(i + 9) * 0.7, nz * inward * (0.5 + hash(i + 11) * 1.3) + (hash(i + 5) - 0.5) * 1.5]; b.spin = [0, 1, 2].map((q) => (hash(i * 3 + q) - 0.5) * 9); b.wait = (1 - b.p[1] / H) * 0.32 + hash(i + 77) * 0.13; b.rest = BH / 2 + hash(i + 21) * 0.55 * Math.max(0, 1 - Math.hypot(b.p[0] / 3.6, b.p[2] / 3.2) * 0.45);
  }); g.add(mesh);
  // things that move with the walls: windows, door, frames
  const follow = [], add = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); follow.push({ m, x, y, z, ry, k: follow.length + 400 }); };
  const glass = new THREE.MeshStandardMaterial({ color: 0x37505c, roughness: 0.25, metalness: 0.1 }), wood = std(0x6b3f25), cream = std(trim);
  const win = (x, z, ry, w = 1.04) => { add(box(w, 1.3, 0.1, cream), x, 1.43, z, ry); add(box(w - 0.2, 1.1, 0.14, glass), x, 1.43, z, ry); add(box(0.07, 1.1, 0.18, cream), x, 1.43, z, ry); };
  win(-1.85, D / 2 - 0.1, 0); win(1.85, D / 2 - 0.1, 0); win(W / 2 - 0.1, 0, Math.PI / 2, 1.3); win(-W / 2 + 0.1, 0, Math.PI / 2, 1.3); win(0, -D / 2 + 0.1, 0, 1.3); add(box(1.06, 2.08, 0.12, wood), 0, 1.04, D / 2 - 0.12); add(box(0.07, 0.07, 0.24, cream), 0.36, 1.02, D / 2 - 0.12);
  const inside = new THREE.Mesh(new THREE.BoxGeometry(W - 0.55, H - 0.05, D - 0.55), new THREE.MeshBasicMaterial({ color: 0x2a1a14 })); inside.position.y = H / 2; g.add(inside); // dark inside, so cracks show
  // roof
  const roof = new THREE.Group(), light = !!parts.light;
  if (light) { const m = std(0x9fb4b8, 0.5); roof.add(box(W + 0.7, 0.1, D + 0.7, m)); for (let i = 0; i < 16; i++) { const s = box(0.12, 0.09, D + 0.7, m); s.position.set(-W / 2 - 0.2 + i * 0.427, 0.09, 0); roof.add(s); } }
  else { roof.add(box(W + 0.6, 0.46, D + 0.6, std(0xb9b2a5))); const lip = box(W + 0.2, 0.2, D + 0.2, std(0xa79f91)); lip.position.y = 0.32; roof.add(lip); }
  g.add(roof); const roofY = H + (light ? 0.06 : 0.24);
  // the four parts
  const mats = {}, show = {}, part = (k) => { mats[k] = new THREE.MeshStandardMaterial({ color: 0xd9d4c8, roughness: 0.7, emissive: COLOURS[k], emissiveIntensity: 0 }); show[k] = new THREE.Group(); g.add(show[k]); return mats[k]; };
  const bend = []; // pieces that lean with the walls
  if (parts.bars) { const m = part('bars'); for (const x of [-1, 1]) for (const z of [-1, 1]) for (let i = 0; i < 6; i++) { const p = box(0.36, H / 6 + 0.01, 0.36, m); p.position.set(x * (W / 2 - 0.13), (i + 0.5) * H / 6, z * (D / 2 - 0.13)); show.bars.add(p); bend.push([p, p.position.x, p.position.y]); } }
  const ring = (k, y, h) => { const m = part(k); for (const s of [-1, 1]) { const a = box(W + 0.1, h, 0.34, m), b = box(0.34, h, D + 0.1, m); a.position.set(0, y, s * (D / 2 - 0.12)); b.position.set(s * (W / 2 - 0.12), y, 0); show[k].add(a, b); bend.push([a, 0, y], [b, b.position.x, y]); } };
  if (parts.band) ring('band', H - 0.13, 0.27); if (parts.plinth) ring('plinth', 0.13, 0.27);
  const M = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  const fallen = (p, v, spin, wait, rest, tau, lean) => { // free fall, one small bounce, then still
    const s = tau - wait; if (s <= 0) return { p: [p[0] + lean, p[1], p[2]], a: 0 };
    const drop = Math.max(0.01, p[1] - rest), hit = (v[1] + Math.sqrt(v[1] * v[1] + 2 * 9.81 * drop)) / 9.81, a = Math.min(s, hit), after = Math.max(0, s - hit), hop = Math.min(after, 0.26), slide = hit * 0.9 + 0.12 * (1 - Math.exp(-after * 5));
    return { p: [p[0] + lean + v[0] * Math.min(s * 0.9, slide), s < hit ? p[1] + v[1] * a - 4.905 * a * a : rest + 1.275 * hop - 4.905 * hop * hop, p[2] + v[2] * Math.min(s * 0.9, slide)], a: a + 0.2 * (1 - Math.exp(-after * 6)) };
  };
  // t is seconds since the quake began; look (0 to 1) makes the walls see-through; glow lights up single parts
  function update(t, look = 0, glow = {}) {
    const now = run.at(Math.max(0, t)), sway = now.u * SWAY, tau = run.fell === null ? -1 : t - run.fell, open = Math.min(1, now.cracks * 0.3); inside.visible = tau <= 0 && look < 0.02;
    bricks.forEach((b, i) => {
      const y = b.p[1] / H, lean = sway * y, w = b.weak * open; let p = [b.p[0], b.p[1], b.p[2]], rot = 0;
      if (tau > 0) { const f = fallen(p, b.v, b.spin, b.wait, b.rest, tau, lean); p = f.p; const a = f.a; E.set(b.spin[0] * a, (b.turn ? Math.PI / 2 : 0) + b.spin[1] * a, b.spin[2] * a); }
      else { p[0] += lean + (b.turn ? Math.sign(b.p[0]) * w * 0.05 * hash(i) : (hash(i + 31) - 0.5) * w * 0.2); p[1] -= w * 0.03 * hash(i + 41); p[2] += b.turn ? (hash(i + 31) - 0.5) * w * 0.16 : Math.sign(b.p[2]) * w * 0.07 * hash(i); rot = (hash(i + 61) - 0.5) * w * 0.32; E.set(b.turn ? rot : 0, b.turn ? Math.PI / 2 : 0, b.turn ? 0 : rot); }
      mesh.setMatrixAt(i, M.compose(P.set(...p), Q0.setFromEuler(E), Sc.set(b.len * (0.965 - w * 0.22), 1 - w * 0.2, 1)));
    }); mesh.instanceMatrix.needsUpdate = true;
    const lean = sway;
    for (const f of follow) { if (tau > 0) { const q = fallen([f.x, f.y, f.z], [(hash(f.k) - 0.5) * 1.2, 0.2, Math.sign(f.z) * 0.9], [], 0.16, 0.28 + hash(f.k + 5) * 0.3, tau, lean * f.y / H); f.m.position.set(...q.p); f.m.rotation.set(-Math.PI / 2 * smooth(q.a * 1.6) * 0.92 * (Math.sign(f.z) || 1), f.ry, (hash(f.k) - 0.5) * q.a); } else { f.m.position.set(f.x + lean * f.y / H, f.y, f.z); f.m.rotation.set(0, f.ry, 0); } }
    if (tau > 0) { const s = Math.max(0, tau - 0.12), d = Math.min(roofY - 0.72, 4.4 * s * s), k = d / (roofY - 0.72); roof.position.set(lean + 0.5 * k, roofY - d, 0.25 * k); roof.rotation.set(0.07 * k, 0.05 * k, -0.13 * Math.sin(k * 2.2)); } else { roof.position.set(lean, roofY, 0); roof.rotation.set(0, 0, 0); }
    for (const [m, x, y] of bend) m.position.x = x + lean * y / H;
    mesh.material.transparent = look > 0.01; mesh.material.opacity = 1 - 0.78 * look; mesh.material.depthWrite = look < 0.5; mesh.castShadow = look < 0.6; for (const k in mats) mats[k].emissiveIntensity = (glow[k] || 0) * 1.1, mats[k].color.setHex(0xd9d4c8).lerp(new THREE.Color(COLOURS[k]), glow[k] || 0);
    roof.children.forEach((r) => { const v = glow.light || 0; r.material.emissive.setHex(COLOURS.light); r.material.emissiveIntensity = v * 0.9; });
    g.position.x = table(t, run.peak) + (g.userData.x || 0);
    return { dust: tau > 0 ? Math.min(1, tau * 2.5) * Math.exp(-Math.max(0, tau - 0.5) * 0.9) : 0, sway };
  }
  function dispose() { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); mesh.dispose(); }
  return { group: g, update, bricks: bricks.length, dispose };
}
export function makeTable(w = 9.4, d = 8.2, c = 0x2f6f6b) { const g = new THREE.Group(), m = (h, r = 0.7) => new THREE.MeshStandardMaterial({ color: h, roughness: r }), a = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), m(c)); a.position.y = -0.2; a.receiveShadow = a.castShadow = true; g.add(a); const s = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.03, d - 0.5), m(0x93b36b, 0.95)); s.position.y = 0; s.receiveShadow = true; g.add(s); return g; }
export function makeDust(n = 26) { // soft puffs, drawn as sprites
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(226,205,180,.75)'); r.addColorStop(1, 'rgba(226,205,180,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c), g = new THREE.Group(); tex.colorSpace = THREE.SRGBColorSpace; for (let i = 0; i < n; i++) g.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })));
  return { group: g, update(tau) { g.visible = tau > 0; g.children.forEach((s, i) => { const a = hash(i) * 6.28, q = 1 - Math.exp(-tau * 1.7), r2 = 1.2 + q * (2.2 + hash(i + 9) * 2.2); s.position.set(Math.cos(a) * r2, 0.3 + q * (0.5 + hash(i + 4) * 1.6), Math.sin(a) * r2 * 0.85); s.scale.setScalar(1 + q * 3.2); s.material.opacity = 0.85 * Math.min(1, tau * 4) * Math.exp(-Math.max(0, tau - 0.35) * 1.1); }); }, dispose() { tex.dispose(); g.children.forEach((s) => s.material.dispose()); } };
}
