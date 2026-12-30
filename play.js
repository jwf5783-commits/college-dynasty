// One hands-on play: movement, throwing, catching, running. No DOM, so test/play.js can run thousands.
// Units are yards and seconds. The offense always goes toward +x. The field is 36 units wide.
(function (root) {
'use strict';
// Balance: how fast tacklers close on a runner (dr) and on a man who caught a pass (dc), how late the defense reads a run (rd), the extra sprint on kickoffs (cv),
// interception chances (pk1 at the catch, pk2 on a bad ball), and how slowly a man turns after a cut fools him (jt, rjt on kickoffs).
const KN = { dr: .71, dc: .91, rd: .1, cv: -.2, pk1: .13, pk2: .2, cb: 1, jt: 2.4, rjt: .3, bx: 3.3, bs: .93 };
const WIDE = 36, DT = 1 / 60;
// Routes are [downfield, toward the middle] steps from the receiver's start.
const RT = { go: [[45, 0]], slant: [[3, 0], [15, 13]], hitch: [[7, 0], [5.6, 0]], out: [[7, 0], [7.4, -6]], post: [[12, 0], [30, 13]], corner: [[12, 1], [26, -5]], dig: [[11, 0], [11.4, 24]], cross: [[4, 0], [7, 26]], seam: [[45, 0]], flat: [[1.5, -.5], [2, -9]], swing: [[0, -8], [12, -9]], stop: [[5, 1], [4.6, 1]], leak: [[3, 0], [9, 3]] };
const SETS = { short: [['Slants', 'slant', 'slant', 'flat', 'leak'], ['Hitches', 'hitch', 'hitch', 'seam', 'swing'], ['Mesh', 'cross', 'out', 'cross', 'swing'], ['Stick', 'slant', 'out', 'stop', 'swing']], deep: [['Four verts', 'go', 'go', 'seam', 'leak'], ['Post dig', 'post', 'dig', 'flat', 'swing'], ['Smash', 'corner', 'hitch', 'seam', 'leak'], ['Post corner', 'post', 'corner', 'cross', 'leak']], run: [['Inside', 'slant', 'go', 'stop', ''], ['Outside', 'go', 'go', 'stop', '']] };
SETS.pass = SETS.short.concat(SETS.deep);
const TYPES = { reg: { v: 49, base: .27, pk: 1.2, pd: .03, range: 1, err: 1 }, bul: { v: 60, base: .16, pk: .7, pd: .01, range: .75, err: .8 }, sky: { v: 40, base: .5, pk: 2.5, pd: .09, range: 1, err: 1.3 } };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), hyp = Math.hypot, AR = 3.8 / 8;

// o: {los, togo, call, set, show, real, qb, rb, wr1, wr2, te, ol, rush, cover, lvl, slow, rnd}
function create(o) {
  const R = o.rnd || Math.random, los = o.los, cy = o.cy || 18, set = SETS[o.call][o.set % SETS[o.call].length], sp = v => 5.7 + (v - 50) * .032;
  const ts = R() < .7 ? 1 : -1, rs = R() < .6 ? ts : -ts, bk = R() < .35, tw = o.tw !== undefined ? o.tw : R() < .4 ? cy > 18 ? 1 : 2 : 0, w1 = R() * .8; // tw: both wide receivers on the wide side; tight end side, back's side, back behind the quarterback
  const rec = [['wr1', los - .6, 2.8 + R() * (cy < 14 ? .8 : 2.2), 1, set[1], o.wr1], ['wr2', los - .6, 33.2 - R() * (cy > 22 ? .8 : 2.2), -1, set[2], o.wr2], ['te', los - .9, cy + 5 * ts, -ts, set[3], o.te], ['rb', los - (bk ? 7.6 : 6.3), cy + (bk ? 1.1 : 3.2) * rs, -rs, set[4], o.rb]].map(q => { if (tw && q[0][0] === 'w') { q[2] = q[0] === 'wr1' ? 3 + w1 : 5.6 + w1; q[3] = 1; if (tw > 1) { q[2] = WIDE - q[2]; q[3] = -1; } } return q; }).map(([k, x, y, ins, rt, v]) => ({ k, x, y, v, ins, ca: (o.at ? o.at[k][1] : v), st: (o.at ? o.at[k][2] : v), sp: sp(o.at ? o.at[k][0] : v) - (k === 'te' ? .5 : 0), path: (RT[rt] || []).map(([a, b]) => [x + a, clamp(y + b * ins, 1.2, WIDE - 1.2)]), i: 0, vx: 0, vy: 0, stop: rt === 'hitch' || rt === 'stop', off: 1 }));
  const D = [], dsp = sp(o.cover) + o.lvl * .045, d = (role, x, y, s, m) => D.push({ role, x: los + x, y, sp: s, m, vx: 0, vy: 0, stun: 0, tr: [], hx: x, hy: y });
  for (const y of [-3, -1.5, 1.5, 3]) d('dl', 1.1, cy + y, 5 + (o.rush - 60) * .02 + o.lvl * .05);
  const s = o.show, cx = { box: 2.2, base: 4, shell: 6.5 }[s]; d('cb', cx, rec[0].y + .4 * rec[0].ins, dsp, 0); d('cb', cx, rec[1].y + .4 * rec[1].ins, dsp, 1); d('lb', s === 'box' ? 3 : 4.5, cy + 6.4 * ts, dsp - .7, 2); d('lb', s === 'box' ? 3 : 4.5, cy - 1 * ts, dsp - .6, 3);
  if (s === 'box') { d('lb', 3, cy - 4.6 * ts, dsp - .6, -1); d('fs', 11, 18, dsp, -1); } else { d('fs', s === 'shell' ? 14 : 11, 11, dsp, 0); d('fs', s === 'shell' ? 14 : 9, 25, dsp, 1); }
  const P = { o, t: 0, phase: 'pre', set: set[0], los, cy, qb: { x: los - 5, y: cy, off: 1, vx: 0, vy: 0 }, rec, D, ol: [-2.9, -1.45, 0, 1.45, 2.9, -5].map((y, i) => ({ x: los - (i === 2 ? .7 : 1), y: cy + (i === 5 ? y * ts : y), off: 1, vx: 0, vy: 0, sp: 4.6, end: i === 5 ? 1 : 0 })), ball: null, car: null, out: null, jt: 0, cool: 0, imm: 0, dive: 0, R };
  const edge = (o.ol - o.rush) / 14 + ((o.poise || o.ol) - o.ol) / 30, run = o.call === 'run';
  const runFree = () => 1.86 + ((o.olr || o.ol) - o.rush) / 40 + R() * 1.8 - o.lvl * .02 - (o.real === 'box' ? .55 : 0) + (o.real === 'shell' ? .3 : 0);
  P.runFree = runFree; D.filter(x => x.role === 'dl').forEach(x => { x.free = run ? runFree() : Math.max(1.5, 2.15 + edge * .5 - Math.log(1 - R() * .97) * 1.5 - o.lvl * .03); });
  const ex = D.find(x => x.m === -1 && x.role === 'lb'); if (ex && o.real === 'box') { ex.role = 'bl'; ex.free = 1.1 + R() * .9; }
  if (o.real === 'box' && !ex && R() < .7) { const b = D[7]; b.role = 'bl'; b.free = 1.2 + R() * .8; }
  // The eleventh man on each side: an extra tight end who stays in to block, and the edge defender he takes on.
  d('ed', 1.1, cy - 5 * ts, 5 + (o.rush - 60) * .02 + o.lvl * .05); D[D.length - 1].free = run ? runFree() + .5 : 4.5 + R() * 2;
  [0, 1, 1, 2, 3, D.length - 1].forEach((q, i) => { P.ol[i].d = i === 2 ? null : D[q]; }); for (const x of D) if (x.free) { x.wob = R() * 6.28; x.dp = .9 + R() * 1.3; }
  if (!run && (o.uc !== undefined ? o.uc : R() < .3)) { P.uc = 1; P.qb.x = los - 1.9; } P.lane = run ? (set[0] === 'Inside' ? cy + [-2, 0, 2][Math.floor(R() * 3)] : cy + (R() < .5 ? -8.5 : 9)) : 0; return P;
}
// 40 yards is the longest throw there is, and only a maxed-out star arm gets there. An average arm throws about 30.
// o.wear is how many yards a tired or beaten-up quarterback has lost.
const maxRange = P => Math.max(13, clamp(40 - (98 - (P.o.arm || P.o.qb)) * .37, 16, 40) - (P.o.wear || 0)), BUL = 30;
// How far each throw can go. Nobody throws a bullet more than 30 yards.
const rangeOf = (P, type) => type === 'bul' ? Math.min(BUL, maxRange(P) * TYPES.bul.range) : maxRange(P) * TYPES[type].range;
function spec(P, type, dist) { const k = TYPES[type]; return { T: k.base + dist / k.v, pk: k.pk + dist * k.pd }; }
// Screen yards (the field is drawn flatter than it is), and the ball's progress k of the way at u of the flight time: it leaves fast and slows down.
const flat = (dx, dy) => hyp(dx, dy * .475), glide = (T, u) => (1 - Math.exp(-1.1 * T * u)) / (1 - Math.exp(-1.1 * T));
// Turns a pull (in yards) into a landing point, limited by the arm.
function aim(P, dx, dy, type) { const r = rangeOf(P, type), d = hyp(dx, dy), s = d > r ? r / d : 1; return { x: P.qb.x + dx * s, y: P.qb.y + dy * s, d: Math.min(d, r), max: d >= r }; }
const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283 * R());
function throwTo(P, x, y, type) {
  if (P.phase !== 'live' || P.o.call === 'run') return false; const q = P.qb, dist = hyp(x - q.x, y - q.y), e = (.22 + clamp((88 - P.o.qb) / 60, 0, .8) + dist * .012) * TYPES[type].err, s = spec(P, type, flat(x - q.x, y - q.y));
  P.ball = { x0: q.x, y0: q.y, x1: x + gauss(P.R) * e, y1: y + gauss(P.R) * e, t: 0, T: s.T, pk: s.pk, type, x: q.x, y: q.y, z: 2, seen: new Set() }; P.phase = 'air'; q.vx = 0; P.air = hyp(P.ball.x1 - q.x, P.ball.y1 - q.y); if (P.D.some(d => d.free && P.t > d.free && hyp(q.x - d.x, q.y - d.y) < 2)) P.hit = 1;
  // The receiver who can best reach the ball goes and gets it.
  let best = null, bd = 9; for (const r of P.rec) { const px = r.x + r.vx * s.T, py = r.y + r.vy * s.T, need = hyp(P.ball.x1 - r.x, (P.ball.y1 - r.y) * AR) / s.T, g = hyp(P.ball.x1 - px, P.ball.y1 - py) + Math.max(0, need - r.sp) * 1.5; if (g < bd) { bd = g; best = r; } }
  P.tgt = best; for (const d of P.D) d.react = .22 + P.R() * .22 - P.o.lvl * .012; return true;
}
function move(P, e, dx, dy, sp, turn) { const l = hyp(dx, dy * AR) || 1, k = Math.min(1, turn * DT), s = l < .25 ? 0 : sp; e.vx += (dx / l * s - e.vx) * k; e.vy += (dy / l * s - e.vy) * k; e.x += e.vx * DT; e.y = clamp(e.y + e.vy * DT, .3, WIDE - .3); stride(e); }
// Legs turn over at nearly the same rate at any speed: one full cycle takes about a third of a second on screen.
function stride(e) { const v = hyp(e.vx, e.vy * AR); e.ph = (e.ph || 0) + (v < .9 ? 0 : 5.68) * DT; }
function finish(P, r, extra) { P.phase = 'end'; P.out = Object.assign({ r, y: 0, to: 0, hit: P.hit || 0 }, extra); }
function carry(P, e, k) { P.car = e; P.phase = 'run'; P.imm = Math.max(P.imm, k || .12); e.stop = 0; e.sy = 0; P.t2 = 0; }
function down(P, note) { const c = P.car, y = Math.min(99 - P.los, Math.round(c.x - P.los)); finish(P, P.o.call, { y, who: c.k, note }); }
function act(P, a) { // up | down | dive, only with the ball
  if (P.phase !== 'run' || P.dive) return false; if (a === 'dive') { P.dive = .34; return true; } P.jt = .4; P.jd = a === 'up' ? -1 : 1; if (P.cool > 0) return false; P.cool = .62; P.imm = .2; return true;
}
// Hand the ball off on any pass play, before the snap or just after it.
function handoff(P) {
  if (P.o.call === 'run' || !['pre', 'live'].includes(P.phase) || P.t > 1.1) return false; if (P.phase === 'pre') snap(P); P.o.call = 'run'; P.qb.vx = 0; P.h0 = P.t; P.lane = P.cy + [-2, 0, 2][Math.floor(P.R() * 3)]; if (P.R() < .3) P.lane = P.cy + (P.R() < .5 ? -8.5 : 9);
  for (const d of P.D) if (d.role === 'dl' || d.role === 'ed') d.free = P.t + P.runFree() + (d.role === 'ed' ? .5 : 0); return true;
}
function snap(P) { if (P.phase === 'pre') { P.phase = 'live'; P.t = 0; } }
// Moves whoever has the ball. Returns true when that ends the play.
function carrier(P) {
  const c = P.car, run = P.o.call === 'run'; P.t2 += DT; let vy = 0; if (run && c.x < P.los + .5) vy = clamp((P.lane - c.y) * 2.2, -8, 8); if (P.jt > 0) { P.jt -= DT; vy = P.jd * 10.4; } vy = c.sy = (c.sy || 0) + (vy - (c.sy || 0)) * Math.min(1, DT * 9);
  let vx = c.sp * (run ? 1 : .955) * (run ? Math.min(1, .62 + P.t2 * .7) : 1) * (run && c.x < P.los ? .9 : 1) * Math.sqrt(Math.max(.3, 1 - (vy * AR / c.sp) ** 2)); if (P.dive) { P.dive -= DT; vx = 7.5; vy = 0; if (P.dive <= 0) { c.x = Math.min(c.x, 110); c.x >= 100 ? score(P) : down(P, 'dive'); return true; } }
  c.vx = vx; c.vy = vy; stride(c); c.x += vx * DT; c.y += vy * DT; if (c.x >= 100) { score(P); return true; } if (c.y < .2 || c.y > WIDE - .2) { down(P, 'oob'); return true; } return false;
}
// A kickoff coming to you. o: {ret, block, cover, lvl, rnd}. Same field, your own goal line is x = 0.
const KY = [.2, 3.6, 6.8, 10, 13, 22, 25.2, 28.4, 31.4, 34.6];
function kickReturn(o) {
  const R = o.rnd || Math.random, sp = v => 5.7 + (v - 50) * .032, kx = R(), x = kx < .22 ? -8 + R() * 8 : kx < .78 ? R() * 12 : 12 + R() * 11, y = 8 + R() * 20, D = [], A = [];
  for (let i = 0; i < 10; i++) D.push({ role: 'cov', x: 65.7, y: KY[i], ln: 1.8 + i * 3.6, sp: sp(o.cover) - .05 + o.lvl * .03 + (R() - .5) * .9, vx: 0, vy: 0, stun: 0, w: R() * .5 }); D.push({ role: 'kick', x: 67, y: 18, ln: 18, sp: 4.6, vx: 0, vy: 0, stun: 0, w: 0 });
  for (const [ax, back, ys] of [[49.5, 31, [3.6, 9, 14.4, 23.4, 29.6]], [39.5, 23, [5.6, 18.6, 28.6]], [29.5, 15, [6, 27.6]]]) for (const q of ys) A.push({ x: ax, y: q, to: back, ty: 18 + (q - 18) * .62, sp: sp(o.block) + .1, vx: 0, vy: 0, on: null, ld: back < 20 ? 5 : back < 30 ? 9 : 12 });
  return { kind: 'ret', o: { call: 'run', cover: o.cover, block: o.block, lvl: o.lvl }, t: 0, set: 'Kickoff', phase: 'air', los: 0, lane: y, D, A, rec: [], ol: [], x0: x, ret: { k: 'ret', x: x < 0 ? x + 4.6 : x - 4.6, y: y + (R() < .5 ? -1 : 1) * (3 + R() * 2.5), v: o.pow || o.ret, sp: sp(o.ret) + .25, vx: 0, vy: 0 }, ball: { x0: 65, y0: 18, x1: x, y1: y, x: 65, y: 18, z: 0, t: -1.06, T: 3.4 + (65 - x) / 160, pk: 24, type: 'kick' }, car: null, out: null, jt: 0, cool: 0, imm: 0, dive: 0, R };
}
// Runs to a spot so as to get there just as the time is up: nobody arrives early and then stands around.
function pace(P, e, x, y, left, lo, hi) { const l = hyp(x - e.x, (y - e.y) * AR); move(P, e, x - e.x, y - e.y, clamp(l / Math.max(.1, left), lo, hi), 8); }
function stepReturn(P) {
  const { D, A, R, ret, o } = P; P.t += DT; P.cool -= DT; P.imm -= DT; const b = P.ball, c = P.car;
  if (b) { b.t += DT; if (b.t < 0) { D[10].x = 66.25 + .55 * clamp(-b.t / .114, 0, 1); return; } const k = Math.min(1, b.t / b.T); b.x = b.x0 + (b.x1 - b.x0) * k; b.y = b.y0 + (b.y1 - b.y0) * k; b.z = k * 1.2 + b.pk * 4 * k * (1 - k); pace(P, ret, b.x1, b.y1, b.T - b.t - .12, 1.2, 4.5); if (k >= 1) { P.ball = null; ret.x = b.x1; ret.y = b.y1; ret.vx = 0; carry(P, ret, .3); if (b.x1 < -5) finish(P, 'run', { y: 0, tb: 1, who: 'ret' }); return; } }
  if (c && carrier(P)) return;
  for (const a of A) { // drop back into a wall, then pick up the nearest tackler
    if (a.on) { const d = a.on; if (P.t > d.hold || d.x < (c ? c.x - 1.5 : 0)) { d.by = null; d.shed = P.t + 1.1; a.on = null; } else { a.vx = d.vx; a.vy = d.vy; a.x += (d.x - .8 - a.x) * .14; a.y += (d.y - a.y) * .14; } continue; }
    let e = null, m = 99; if (c ? a.x > c.x - 1 : P.ball.t > P.ball.T * .55) for (const d of D) if (!d.by && !(d.shed > P.t) && d.x > (c ? c.x : a.x - 1)) { const h = hyp(d.x - a.x, d.y - a.y) + Math.abs(d.y - (c || ret).y) * .35; if (h < m) { m = h; e = d; } }
    if (e && m < (c ? 9 : 16)) { move(P, a, e.x - .8 - a.x, e.y - a.y, a.sp, 7); if (hyp(e.x - a.x, e.y - a.y) < 1.15) { a.on = e; e.by = a; e.hold = P.t + .3 - Math.log(1 - R() * .96) * .8 + (o.block - o.cover) / 45 - o.lvl * .015; } } else if (c) move(P, a, c.x + a.ld - a.x, c.y + (a.ty - 18) * .45 - a.y, a.x < c.x ? a.sp * .7 : 2.5, 6); else pace(P, a, a.to, a.ty, P.ball.T - P.ball.t, 1.4, a.sp);
  }
  for (const d of D) {
    if (d.stun > 0) { d.stun -= DT; d.vx *= .8; d.vy *= .8; continue; } if (b && b.t < (d.role === 'kick' ? .34 : d.w * .12)) continue; const t = c || { x: b.x1, y: b.y1, vx: 0, vy: 0 };
    if (d.by) { move(P, d, -.3, (t.y - d.y) * .4, .7, 6); } else if (d.role === 'kick') move(P, d, Math.max(t.x + 14, 34) - d.x, t.y - d.y, d.sp, 5);
    else { const h = hyp(t.x - d.x, t.y - d.y), lead = clamp(h / 13, 0, .9), far = clamp((h - 5) / 9, 0, 1); move(P, d, t.x + (t.vx || 0) * lead - d.x, (t.y + (P.cool > .3 ? 0 : (t.vy || 0) * lead)) * (1 - far) + d.ln * far - d.y, d.sp + (h > 11 && d.x > t.x ? KN.cv : 0), P.cool > .3 ? KN.rjt : 7); }
    if (c && hyp(c.x - d.x, c.y - d.y) < (d.by ? .55 : .95) && P.imm <= 0 && !P.dive) { if (R() < clamp((d.by ? .5 : .17) + (c.v - o.cover) / 180 - o.lvl * .006, .05, .65)) { d.stun = 1.1; P.imm = .25; P.brk = (P.brk || 0) + 1; } else { if (R() < .008) return finish(P, 'run', { y: Math.round(c.x), to: 1, spot: c.x, who: 'ret' }); P.by = d; return down(P, 'tackle'); } }
  }
  if (P.t > 22) down(P, 'whistle');
}
function step(P) {
  if (P.kind === 'ret') return P.phase === 'end' ? undefined : stepReturn(P);
  if (P.phase === 'pre' || P.phase === 'end') return; if (P.phase === 'ret') return runBack(P); const { R, o, qb, D } = P, lvl = o.lvl; P.t += DT; P.cool -= DT; P.imm -= DT;
  const run = o.call === 'run'; if (P.uc && P.phase === 'live' && !run) { const u = Math.min(1, P.t / .8); const x = P.los - 1.9 - 3.1 * u * u * (3 - 2 * u); qb.vx = (x - qb.x) / DT; qb.x = x; }
  if (run && P.phase === 'live') { const b = P.rec[3]; const k = P.t - (P.h0 || 0), T = .06 + Math.max(0, hyp(b.x - qb.x, (b.y - qb.y) * AR) - 1.5) * .02; b.vx = b.vy = 0; if (k > .2) P.toss = Math.min(1, (k - .2) / T); if (k > .2 + T) { P.toss = 0; carry(P, b, 0); } }
  for (const r of P.rec) { // routes, then chase a pass, then block
    if (r === P.car || run && r.k === 'rb') continue;
    if (P.ball && r === P.tgt) { const b = P.ball, left = Math.max(.05, b.T - b.t), dx = b.x1 - r.x, dy = b.y1 - r.y, l = hyp(dx, dy * AR); if (b.t > .12) { move(P, r, dx, dy, Math.min(r.sp * 1.04, l / left), 11); continue; } }
    if (P.phase === 'run') { const d = near(D, r.x, r.y); if (d.e) { move(P, r, d.e.x - r.x, d.e.y - r.y, r.sp * .8, 6); if (d.d < 1 && !d.e.blk && R() < .03) { d.e.blk = 1; d.e.stun = .5; } } continue; }
    const w = r.path[r.i]; if (!w) { r.vx *= .9; r.vy *= .9; continue; } const dx = w[0] - r.x, dy = w[1] - r.y; if (hyp(dx, dy) < .5) { r.i++; if (r.i >= r.path.length && !r.stop) r.path.push([r.x + r.vx * 4, clamp(r.y + r.vy * 4, 1.2, WIDE - 1.2)]); }
    move(P, r, dx, dy, r.sp * Math.min(1, .45 + P.t * 1.3), 9);
  }
  // The line: every blocker stays on his man, giving ground slowly. When the man gets free the blocker is on the grass or chasing.
  for (const q of P.ol) {
    const d = q.d, on = d && P.t < d.free; if (q.fell) { if (P.t - q.ft > 1.7) q.fell = 0; continue; }
    if (on) { q.on = 1; move(P, q, d.x - .8 - q.x, (d.y - q.y) * 1.2, q.sp, 9); }
    else if (!d) { const h = near(D.filter(x => x.free > P.t), q.x, q.y); if (h.e && h.d < 5) { q.on = h.d < 1.7 ? 2 : 0; move(P, q, h.e.x - .75 - q.x, h.e.y + (q.y > h.e.y ? .7 : -.7) - q.y, 3.4, 7); } else { q.on = 0; move(P, q, P.los - 1.8 - q.x, 0, 1.2, 4); } }
    else if (q.on && !q.end && !q.did) { q.did = 1; q.on = 0; if (R() < .45) { q.fell = 1; q.ft = P.t; q.vx = q.vy = 0; } }
    else { q.on = 0; const e = P.car || qb, z = near(D.filter(x => !x.free || x.free < P.t), q.x, q.y); if (z.e && z.d < 7) move(P, q, (z.e.x + e.x) / 2 - q.x, (z.e.y + e.y) / 2 - q.y, q.sp * .7, 4); else move(P, q, P.los - 1.6 - q.x, 0, 1.2, 4); }
  }
  const c = P.car; if (c && carrier(P)) return;
  for (const d of D) { // defenders
    if (d.stun > 0) { d.stun -= DT; d.vx *= .8; d.vy *= .8; continue; } let tx, ty, s = d.sp;
    if (c) { const blocked = d.free && P.t < d.free; if (blocked) { if (run && d.dp) move(P, d, P.los + 2.75 - d.dp * .85 + Math.sin(P.t * 5 + d.wob) * .2 - d.x, (c.y - d.y) * .4, 1.1, 5); else move(P, d, .2, (c.y - d.y) * .5, run ? .9 : .4, 5); } else { if (run && !d.free && P.t - (P.h0 || 0) < KN.rd + (d.role === 'fs' ? 1.35 : d.role === 'cb' ? 1.3 : 1.12 - (o.real === 'box' ? .4 : 0) + (o.real === 'shell' ? .15 : 0))) { s *= .25; } const lead = clamp(hyp(c.x - d.x, c.y - d.y) / 9, 0, 1.1); tx = c.x + (c.vx || 0) * lead; ty = c.y + (P.cool > .3 ? 0 : (c.vy || 0) * lead); move(P, d, tx - d.x, ty - d.y, s * (run ? KN.dr : KN.dc), P.cool > .3 ? KN.jt : 8); }
      if (hyp(c.x - d.x, c.y - d.y) < (blocked ? .62 : .95) && P.imm <= 0 && !P.dive) { if (R() < clamp((blocked ? .6 : run ? .14 : .11) + (c.st - o.cover) / 180 - lvl * .004, .02, .6)) { d.stun = .85; P.imm = .12; P.brk = (P.brk || 0) + 1; } else { if (R() < .009 * (run && o.sec ? clamp(1 + (o.cover - o.sec) / 30, .35, 2) : 1)) return finish(P, o.call, { y: Math.round(c.x - P.los), to: 1, spot: c.x, who: c.k }); P.by = d; return down(P, 'tackle'); } } continue; }
    if (d.role === 'dl' || d.role === 'bl' || d.role === 'ed') { if (P.t < d.free) { const g = Math.min(1, P.t / d.free); if (d.role !== 'bl') { d.x += (P.los + .45 - g * d.dp + Math.sin(P.t * 5 + d.wob) * .15 - d.x) * Math.min(1, DT * 9); d.y += ((qb.y + (d.hy - qb.y) * (1 - g * .42) - d.y) * 2.2 + Math.cos(P.t * 3.3 + d.wob) * .6) * DT; } else move(P, d, P.los + .8 - d.x, 0, 2, 5); } else move(P, d, qb.x - d.x, qb.y - d.y, d.sp, 7); if (P.phase === 'live' && hyp(qb.x - d.x, qb.y - d.y) < 1) { P.by = d; return finish(P, 'sack', { y: Math.round(Math.min(-3, qb.x - P.los)) }); } continue; }
    if (P.ball && P.ball.t > d.react) { const b = P.ball, dd = hyp(b.x1 - d.x, b.y1 - d.y); if (dd < 4 + (b.T - b.t) * d.sp * 1.1) { move(P, d, b.x1 - d.x, b.y1 - d.y, d.sp, 8); continue; } }
    const deep = o.real === 'shell'; if (d.role === 'fs') { let m = null, bx = -1e9; for (const r of P.rec) { const sc = r.x + r.vx * .8 - Math.abs(r.y - d.y) * (deep ? 1.1 : .6); if (r.k !== 'rb' && sc > bx) { bx = sc; m = r; } } tx = Math.max(m.x + (deep ? 6.5 : 3.8), P.los + (deep ? 13 : 10)); ty = d.hy + (m.y - d.hy) * (deep ? .75 : .55); move(P, d, tx - d.x, ty - d.y, s, 4); continue; }
    if (d.m >= 0) { const r = P.rec[d.m]; d.tr.push([r.x, r.y, r.vx, r.vy]); const lag = Math.round(clamp((o.call === 'deep' ? .45 : o.call === 'pass' ? .425 : .4) - (o.cover - r.v) / 160 - lvl * .007, .1, .55) * 60), q = d.tr[Math.max(0, d.tr.length - 1 - lag)], cush = d.role === 'cb' ? (o.real === 'shell' ? 3.2 : o.real === 'box' ? .4 : 1.3) : 1; tx = q[0] + q[2] * lag / 60 * .8 + cush; ty = q[1] + q[3] * lag / 60 * .8 + (18 - q[1]) * .03; const beat = o.real === 'box' && r.x > P.los + KN.bx; if (!beat) tx = Math.max(tx, r.x + r.vx * .2 + 2.1 * KN.cb); if (P.t < .22) s *= .4; else if (beat) s *= KN.bs; else if (d.x < r.x + 1.6) s *= 1.12; move(P, d, tx - d.x, ty - d.y, s, 7); }
  }
  const b = P.ball; if (b && P.phase === 'air') {
    b.t += DT; const k = Math.min(1, b.t / b.T), p = glide(b.T, k); b.x = b.x0 + (b.x1 - b.x0) * p; b.y = b.y0 + (b.y1 - b.y0) * p; b.z = 1.9 - k * .9 + b.pk * 4 * k * (1 - k);
    const lane = 1.9 - k * .9 + (b.type === 'bul' ? 1.1 + P.air * .02 : b.type === 'sky' ? 6.5 + P.air * .11 : 1.6 + P.air * .1) * 4 * k * (1 - k); if (b.t > .16 && k < .9 && lane < 2.7) for (const d of D) if (!b.seen.has(d) && !d.free && hyp(d.x - b.x, d.y - b.y) < .85) { b.seen.add(d); const x = R(); if (x < .13 + lvl * .005) return pick(P, d, 'lane'); if (x < .62) return finish(P, 'inc', { note: 'tipped' }); }
    if (k >= 1) { const r = P.tgt, rd = r ? hyp(r.x - b.x1, r.y - b.y1) : 99, d = near(D.filter(z => !z.free), b.x1, b.y1), open = r ? near(D, r.x, r.y).d : 9; if (b.y1 < 0 || b.y1 > WIDE || b.x1 > 110) return finish(P, 'inc', { note: 'oob' });
      if (rd < 1.9) { const tight = clamp((2 - open) / 1.6, 0, 1), jump = b.type === 'sky' ? (r.ca - o.cover) / 150 : 0; let p = .95 + (r.ca - 75) / 260 - Math.max(0, rd - .9) * .22 - tight * .42 + jump; if (b.tip) p *= .45; if (b.type === 'bul') p -= .05 + (hyp(b.x1 - b.x0, b.y1 - b.y0) < 9 ? .06 : 0); if (R() < clamp(p, .08, .985)) { r.x = b.x1; r.y = b.y1; P.ball = null; if (r.x >= 100) { P.car = r; return score(P); } carry(P, r, .12); return; }
        if (R() < tight * (KN.pk1 + (o.cover - r.v) / 200 + lvl * .01)) return pick(P, d.e, 'pick');
        if (tight > .3 && !b.tip) { const u = (b.x1 - b.x0) / (P.air || 1); P.ball = { x0: b.x1, y0: b.y1, x1: b.x1 + u * 1.1 + gauss(R) * .4, y1: clamp(b.y1 + gauss(R) * 1.6, .5, WIDE - .5), t: 0, T: .4, pk: .9, type: 'tip', tip: 1, x: b.x1, y: b.y1, z: 1.9, seen: new Set(D) }; for (const q of D) q.react = 9; return; }
        return finish(P, 'inc', { note: tight > .3 ? 'broken up' : 'dropped' }); }
      if (d.d < 1.6 && !b.tip && R() < KN.pk2 + lvl * .008) return pick(P, d.e, 'pick'); return finish(P, 'inc', { note: 'off target' }); }
  }
  if (P.t > 14 && !P.car) finish(P, 'inc', { note: 'whistle' }); else if (P.t > 40) down(P, 'whistle');
}
function pick(P, d, note) { const b = P.ball; d.x = b.x; d.y = b.y; P.ball = null; P.pk = d; P.pt = 0; P.pn = note; P.phase = 'ret'; }
function runBack(P) { // the thief runs for the other end zone and everyone on offense chases him
  const p = P.pk, off = [...P.rec, ...P.ol, P.qb]; P.t += DT; P.pt += DT; const go = P.pt > .3, n = near(off.filter(e => !e.fell && e.x < p.x + 1), p.x, p.y), away = n.e && n.d < 5 ? (p.y >= n.e.y ? .5 : -.5) : 0;
  move(P, p, -1, go ? away + clamp((18 - p.y) * .04, -.3, .3) : 0, p.sp * (go ? .97 : .25), 7);
  for (const e of off) { if (e.fell) { if (P.t - e.ft > 1.8) e.fell = 0; continue; } const h = hyp(p.x - e.x, (p.y - e.y) * AR), lead = clamp(h / 9, 0, 1); move(P, e, p.x + p.vx * lead - e.x, p.y + p.vy * lead - e.y, e.sp || 4.4, 7);
    if (h < .95 && !(e.lost > P.t)) { if (P.pt < .5 || P.R() < .45) { e.fell = 1; e.ft = P.t; e.lost = P.t + 3; e.vx = e.vy = 0; } else { P.by = e; return finish(P, 'inc', { to: 2, spot: p.x, note: P.pn }); } } }
  for (const d of P.D) if (d !== p) { const e = near(off.filter(z => !z.fell), d.x, d.y); e.e && e.d < 5 ? move(P, d, e.e.x - d.x, e.e.y - d.y, d.sp * .9, 6) : move(P, d, p.x + 1.5 - d.x, p.y - d.y, d.sp, 6); }
  if (p.x < 1 || p.y < .2 || p.y > WIDE - .2 || P.pt > 5) finish(P, 'inc', { to: 2, spot: p.x, note: P.pn });
}
function score(P) { finish(P, P.o.call, { y: Math.ceil(100 - P.los), td: 1, who: P.car.k }); }
function near(a, x, y) { let e = null, d = 99; for (const q of a) { const h = hyp(q.x - x, q.y - y); if (h < d) { d = h; e = q; } } return { e, d }; }
const API = { flat, glide, kickReturn, rangeOf, WIDE, DT, SETS, TYPES, create, snap, handoff, step, throwTo, aim, spec, act, maxRange, near };
if (typeof module !== 'undefined') module.exports = API; else root.Play = API;
})(typeof self !== 'undefined' ? self : this);
