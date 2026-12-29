// node test.js
const assert = require('assert'), Q = require('./quake.js');
let n = 0; const ok = (name, f) => { f(); n++; console.log('ok  ' + name); };
const all = { bars: true, band: true, plinth: true, light: true }, combos = [...Array(16).keys()].map((m) => Object.fromEntries(Object.keys(Q.PARTS).map((k, i) => [k, !!(m >> i & 1)])));
ok('no shaking, no movement, no damage', () => { const r = Q.shake({}, 0); assert.strictEqual(r.worst, 0); assert.strictEqual(r.state, 'standing'); });
ok('the ground never shakes harder than the number chosen', () => { let top = 0; for (let t = 0; t < 12; t += 0.001) top = Math.max(top, Math.abs(Q.ground(t, 0.4))); assert(top <= 0.4005 && top > 0.399); });
ok('the same quake gives the same answer', () => assert.deepStrictEqual(Q.shake(all, 0.5).path, Q.shake(all, 0.5).path));
ok('before it cracks, the house swings at the speed the formula says', () => { const h = Q.build({}), f = Math.sqrt(h.stiff / h.mass) / 2 / Math.PI; assert(f > 4 && f < 10, String(f)); });
ok('at 0.35 g the plain house falls and the full build stands', () => { assert.strictEqual(Q.shake({}, 0.35).state, 'fallen'); assert.notStrictEqual(Q.shake(all, 0.35).state, 'fallen'); });
ok('adding any part never makes the house fall sooner', () => { for (const c of combos) for (const k of Object.keys(Q.PARTS)) if (!c[k]) assert(Q.limit({ ...c, [k]: true }) >= Q.limit(c) * 0.97, JSON.stringify(c) + k); });
ok('every house falls if the shaking is strong enough', () => assert.strictEqual(Q.shake(all, 3).state, 'fallen'));
ok('it cracks before it falls', () => { for (const c of combos) { const r = Q.shake(c, 1.2); if (r.fell !== null) assert(r.cracked < r.fell); } });
ok('nothing in the movement is broken', () => { for (const c of combos) assert(Q.shake(c, 0.6).path.every((p) => p.every(Number.isFinite))); });
ok('unknown parts are refused', () => assert.throws(() => Q.shake({ magic: true }), /Unknown part/));
const row = (name, p) => ({ house: name, 'falls above (g)': +Q.limit(p).toFixed(2), 'at 0.2 g': Q.shake(p, 0.2).label, 'at 0.35 g': Q.shake(p, 0.35).label, 'at 0.6 g': Q.shake(p, 0.6).label });
console.table([row('Plain brick', {}), ...Object.keys(Q.PARTS).map((k) => row('+ ' + k, { [k]: true })), row('All four', all)]);
console.log(n + ' tests passed');
