const a = require('assert'), G = require('../assets/geo.js');
const near = (x, y, m) => a(Math.abs(x - y) < 1e-6, `${m}: ${x} vs ${y}`);
// scale: 100 px = 5000 m
let f = G.frame({ x: 10, y: 10 }, { x: 110, y: 10 }, 5000); near(f.scale, 50, 'scale'); near(f.toGround({ x: 10, y: 30 }).y, 1000, 'y');
// the same ground seen in an image that is rotated, resized and shifted gives the same measurement
const rot = (p, t, s, dx, dy) => ({ x: s * (p.x * Math.cos(t) - p.y * Math.sin(t)) + dx, y: s * (p.x * Math.sin(t) + p.y * Math.cos(t)) + dy });
const P = { A: { x: 10, y: 10 }, B: { x: 110, y: 40 }, as: { x: 50, y: 80 }, ri: { x: 200, y: 90 }, bk: { x: 120, y: 86 } }, Q = {};
for (const k in P) Q[k] = rot(P[k], .7, 2.3, 40, -15);
const m = o => { const f = G.frame(o.A, o.B, 5000); return G.measure(f.toGround(o.as), f.toGround(o.ri), f.toGround(o.bk)); };
near(m(P).along, m(Q).along, 'along'); near(m(P).off, m(Q).off, 'off');
const b = f.toImage(f.toGround({ x: 33, y: 71 })); near(b.x, 33, 'round trip x'); near(b.y, 71, 'round trip y');
a.throws(() => G.frame({ x: 1, y: 1 }, { x: 1, y: 1 }, 10)); a.throws(() => G.frame({ x: 1, y: 1 }, { x: 2, y: 1 }, 0));
console.log('geo tests passed');
