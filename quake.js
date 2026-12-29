// Shake House: one small brick house, one earthquake, and four ways to build it better. No libraries.
// The roof is one weight on top of the walls. The walls push back like a spring until they crack.
(function (root) {
  const G = 9.81, DT = 0.001, LENGTH = 12, MODES = [[1.3, 0.5, 0.2], [2.1, 0.8, 1.9], [3.0, 1, 0.7], [4.2, 0.9, 4.1], [5.6, 0.6, 2.6], [7.4, 0.35, 5.2]];
  const PARTS = {
    bars: { label: 'Steel bars in the corners', strength: 1.2, stretch: 2.2 },
    band: { label: 'Concrete band under the roof', strength: 1.25, stretch: 1.3 },
    plinth: { label: 'Concrete band at the floor', strength: 1.08, stretch: 1.12 },
    light: { label: 'Lighter roof', weight: 0.7 },
  };
  const LEVELS = [['standing', 'Still standing', 0], ['cracked', 'Cracked', 1], ['broken', 'Badly broken', 2.2], ['fallen', 'Fallen', Infinity]];
  // Ground shaking in g. The same quake every time: six waves that grow and fade.
  const envelope = (t) => (t <= 0 || t >= LENGTH ? 0 : Math.min(1, t / 2.2) ** 2 * (t < 6 ? 1 : Math.exp(-(t - 6) * 0.62)));
  const raw = (t) => envelope(t) * MODES.reduce((s, [f, a, p]) => s + a * Math.sin(2 * Math.PI * f * t + p), 0);
  let top = 0; for (let t = 0; t < LENGTH; t += 0.002) top = Math.max(top, Math.abs(raw(t)));
  const ground = (t, peak) => peak * raw(t) / top;

  function build(parts = {}) {
    const on = Object.keys(PARTS).filter((k) => parts[k]); for (const k of Object.keys(parts)) if (!PARTS[k]) throw new Error('Unknown part: ' + k);
    const h = { parts: on, mass: 30000, stiff: 5.2e7, strength: 78000, stretch: 1.35, damp: 0.06 };
    for (const k of on) { const p = PARTS[k]; h.strength *= p.strength || 1; h.stretch *= p.stretch || 1; h.mass *= p.weight || 1; }
    h.crack = h.strength / h.stiff;            // how far the roof can slide before the first crack, in metres
    h.limit = h.crack * (1 + 3.2 * h.stretch); // and before the walls give way
    return h;
  }
  // Runs the whole quake. Returns the roof movement every 1/120 s and what happened.
  function shake(parts, peak = 0.35) {
    const h = build(parts), c = 2 * h.damp * Math.sqrt(h.stiff * h.mass), path = [], every = Math.round(1 / 120 / DT); let u = 0, v = 0, set = 0, worst = 0, fell = null, cracked = null, i = 0;
    for (let t = 0; t < LENGTH + 2; t += DT, i++) {
      if (fell === null) {
        const wear = Math.min(1, Math.max(0, worst - h.crack) / (h.limit - h.crack)), hold = h.strength * (1 - (h.stretch > 2.5 ? 0.35 : 0.55) * wear);
        let push = h.stiff * (u - set); if (Math.abs(push) > hold) { set = u - Math.sign(push) * hold / h.stiff; push = Math.sign(push) * hold; }
        v += DT * (-(push + c * v) / h.mass - G * ground(t, peak)); u += DT * v; worst = Math.max(worst, Math.abs(u));
        if (cracked === null && worst > h.crack) cracked = t;
        if (worst >= h.limit) fell = t;
      }
      if (i % every === 0) path.push([t, u, Math.max(0, worst / h.crack - 1)]);
    }
    const damage = fell !== null ? Infinity : Math.max(0, (worst - h.crack) / (h.limit - h.crack)) * 3, level = damage === 0 ? 0 : damage < 1.2 ? 1 : damage < Infinity ? 2 : 3;
    return { house: h, peak, path, worst, cracked, fell, damage, state: LEVELS[level][0], label: LEVELS[level][1], at(t) { const k = Math.min(path.length - 1, Math.max(0, t * 120)), a = path[Math.floor(k)], b = path[Math.min(path.length - 1, Math.floor(k) + 1)], m = k % 1; return { u: a[1] + (b[1] - a[1]) * m, cracks: a[2] }; } };
  }
  // The strongest shaking a house survives, in g.
  function limit(parts) { let a = 0.02, b = 3; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (shake(parts, m).fell === null) a = m; else b = m; } return a; }
  const api = { PARTS, LENGTH, G, ground, build, shake, limit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Quake = api;
})(typeof self !== 'undefined' ? self : this);
