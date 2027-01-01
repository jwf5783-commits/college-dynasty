// One hands-on play: movement, throwing, catching, running. No DOM, so test/play.js can run thousands.
// Units are yards and seconds. The offense always goes toward +x. The field is 36 units wide.
(function (root) {
'use strict';
// Balance: how fast tacklers close on a runner (dr) and on a man who caught a pass (dc), how late the defense reads a run (rd), the extra sprint on kickoffs (cv),
// interception chances (pk1 at the catch, pk2 on a bad ball), and how slowly a man turns after a cut fools him (jt, rjt on kickoffs).
// Throws (how sure they are: OFF and stray): how near the ball must come down (cr), how far a man leaves his route for it (gp) and how fast (bu),
// when the defense breaks on the ball (rx) and from how far (cl).
const KN = { gl: .33, dr: .75, dc: .91, rd: .24, cv: -.2, pk1: .15, pk2: .17, cb: 1, jt: 2.4, rjt: 2.4, bx: 3.3, bs: .93, cl: .8, cr: 1.9, rx: .32, bu: 1.1, gp: 7, ps: .2, ph: .03 };
// Running with the ball. A dodge is one quick step of dy field units in jt seconds, ready again after rc; bk, bt: the speed and length of a swipe back.
// A runner starts to tire after tr yards and is ft slower fz yards later. pull: extra speed for each point of Speed above 75, once he is loose. ch, cr: how fast defenders chase after a catch and on a run in the open, cu: how far ahead they look to cut him off.
// c0, ct: the share of that at the catch and how long until full chase. cj, lk: luck of one chaser and of the whole defense, so long runs happen to anybody. fr, fb: how close and in front a man must be for a dodge to fool him. rs: a run is in the open so many yards past the line.
// sp: a receiver's speed with the ball. kf, kb: on a kickoff he tires less, and men he has passed chase harder. bn: men this close who come across at him run past a swipe back; it does not help against a man straight ahead or right behind. kn: how close a man on the kick team must be for a dodge to fool him, so that swiping blindly does not stop them all.
// Loose: once he is ld yards on his way with nobody near, go is the chance that he gets away for good, gv more for each point of Speed above 75. Otherwise everybody runs him down: they are up to dn faster and he is up to tl slower, over the next lf yards.
const RUN = { ld: 12, lf: 14, dn: .16, tl: .08, go: .08, gv: .006, dy: 2.1, jt: .17, rc: .62, bk: .5, bt: .38, tr: 27, fz: 25, ft: .1, sp: .93, pull: .024, ch: 1.1, cr: 1.12, cu: 1.6, cj: .1, lk: .11, c0: .94, ct: 1, fb: -.2, fr: 2.5, rs: 5, kf: .55, kb: .3, bn: 4.5, kn: 3 };
// The quarterback with the ball under his arm (P.qbr 1, P.h0 since when). HAND: until then a swipe forward is a hand-off, and only after it he can run himself. sp, pt: his speed for a 70 in Stamina and for every point more or less. A 70 runs like the slowest backs, one in the nineties like a good one.
// st: how hard he is to bring down, from the same number. fum: how often a hit shakes the ball out, a back: .009. ch, cr: how fast they chase him near the line and in the open. lb, cb, fs: how long linebackers, corners and safeties take to see it. rush: how long a blocked rusher needs to turn and follow.
// spy, sc: o.spy is 0 to 1, more with every run of his today: they wait for him, so they see it sooner and come harder. sl: how long a slide takes. ok: a swipe forward does nothing that soon after he took off, so a thumb in a hurry never puts him on the grass.
const QBR = { sp: 5.95, pt: .022, st: -22, fum: .024, ch: .56, cr: 1.1, dl: .55, lb: 1.1, cb: 1.2, fs: 1.2, rush: 2.2, go: 1, spy: .8, sc: .26, sl: .46, ok: .4 }, HAND = 1.1;
const WIDE = 36, DT = 1 / 60, REACH = 2.35;
// Routes are [downfield, toward the middle] steps from the receiver's start.
const RT = { go: [[45, 0]], slant: [[2.6, 0], [13, 13]], hitch: [[6.1, 0], [4.9, 0]], out: [[6.1, 0], [6.4, -6]], post: [[10.4, 0], [26, 13]], corner: [[10.4, 1], [22.6, -5]], dig: [[9.5, 0], [9.9, 24]], cross: [[3.5, 0], [6.1, 26]], seam: [[45, 0]], flat: [[1.5, -.5], [2, -9]], swing: [[0, -8], [12, -9]], stop: [[5, 1], [4.6, 1]], leak: [[3, 0], [9, 3]] };
const SETS = { short: [['Slants', 'slant', 'slant', 'flat', 'leak'], ['Hitches', 'hitch', 'hitch', 'seam', 'swing'], ['Mesh', 'cross', 'out', 'cross', 'swing'], ['Stick', 'slant', 'out', 'stop', 'swing']], deep: [['Four verts', 'go', 'go', 'seam', 'leak'], ['Post dig', 'post', 'dig', 'flat', 'swing'], ['Smash', 'corner', 'hitch', 'seam', 'leak'], ['Post corner', 'post', 'corner', 'cross', 'leak']], run: [['Inside', 'slant', 'go', 'stop', ''], ['Outside', 'go', 'go', 'stop', '']] };
SETS.pass = SETS.short.concat(SETS.deep);
// v, base: speed and time. pk, pd: height of the arc, more for a longer throw. A bullet stays at head height all the way.
const TYPES = { reg: { v: 42, base: .36, pk: -1.45, pd: .304, range: 1, err: 1 }, bul: { v: 60, base: .16, pk: .7, pd: .01, range: .75, err: .85 }, sky: { v: 40, base: .54, pk: 1.45, pd: .32, range: 1, err: 1.15 } };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), hyp = Math.hypot, AR = 3.8 / 8;

// o: {los, togo, call, set, show, real, qb, rb, wr1, wr2, te, ol, rush, cover, lvl, slow, rnd}
const UCR = { uc: 3.4, pis: 2.6 };
// The tackle: y is how much a step across the field counts against one along it, br the chance to shake a man off, bb the same when he is still being blocked. Only the men within cr yards of him when he dodges are left standing: for c seconds they reach no farther across than along.
const TK = { y: .5, br: .05, bb: .4, c: .55, cr: 2.6 };
// lv: an easy level makes them cover looser, but in the open field nobody runs slower than at that level.
// Coverage. one, two, lb, fs: how good the first corner, the second one, the linebackers and the safeties are next to the team. The first corner takes the best receiver, unless the team is worse than bad.
// far, lv: that far down the field an easy level helps no more than this. gp, gs, cr: how far a man leaves his route for a ball and reaches for it, by how good he is.
// dp, ds: what a defender next to him takes off a deep catch, and more for each point he is better.
const CV = { bad: 54, one: 7, two: -9, lb: -22, fs: -9, far: 11, lv: -17, run: .96, gp: 8.8, gs: .15, cr: 1.87, dp: .115, ds: .008 };
const able = r => (r.v + r.ca + r.fast) / 3;
function deepD(P, r) { const k = clamp((P.air - 13) / 9, 0, 1); if (!k) return 0; let m = 0; for (const d of P.D) if (!d.free && !(d.stun > 0) && !past(r, d)) { const n = clamp((4 - hyp(d.x - r.x, (d.y - r.y) * .7)) / 2.5, 0, 1); m = Math.max(m, n * clamp(NX.dp + (d.cv - able(r)) * CV.ds, .04, .6)); } return m * k; }
// Real numbers for real passers.
// sp, ss: how fast a man in coverage keeps up with his receiver downfield, as a share of the receiver's speed when both are equally good, and more or less for each point.
// yc, yd, yf: the same for everybody after a catch, all of it after yf yards, unless he got loose (RUN.go). What his Speed is worth then is how often he gets loose. dp: what a defender next to him takes off a deep catch. ti: what a man all over him costs the catch.
// A bad ball: br, bs: how late and how fast the receiver turns to it, bc: how much of his reach is left, bm: how far off it is. pr: how near a defender must be to pick it off. p1, p2: picks on a ball to a covered man and on one nobody touched, pf, pb: how much a gamble (forced) adds to each. ha: sure hands. gl: what a defender takes off at the goal line. bk: how much an easy level helps him break tackles after a catch. kd: a ball he loses with a defender that close was knocked away, not dropped.
// off: see OFF. arm: yards of range for each point of Arm strength.
const NX = { sp: 1.09, ss: .004, yc: 1.19, yd: .004, yf: 1.5, ti: .64, br: .4, bs: .95, bc: .55, bm: 1.1, pr: 3.2, p1: .045, p2: .08, pb: .95, pf: .32, dp: .25, bk: .0015, kd: 2.4, gl: 0, ha: .955, arm: .2, off: [[0, 1], [9, 4.4], [13, 14], [16, 36], [25, 66], [40, 86]] };
// A defender the receiver has run past.
const past = (r, d) => { const v = hyp(r.vx, r.vy * AR); return v > 2.5 && ((d.x - r.x) * r.vx + (d.y - r.y) * AR * r.vy * AR) / v < -.5; };
const hound = (P, d, r) => !d.sp ? 0 : r.sp * clamp(NX.sp + (d.cv - able(r)) * NX.ss, .75, 1.02) * clamp((r.x - P.los - 3) / 5, 0, 1);
// How much of a gamble a throw is, 0 to about 1.5: deep, late or under pressure, by a weak passer.
const forced = P => (.25 + clamp((P.air - 12) / 14, 0, 1) * .75 + (P.hit ? .4 : 0) + clamp((P.t - 3.4) / 1.5, 0, 1) * .4) * (.08 + lack(P.o.qb));
// A cut: for t seconds he runs at k of his speed. Another one within w seconds costs n more, and the men close to him no longer fall for it.
const CUT = { w: 1.5, t: .45, k: .8, n: .12 };
// Fast defenders: two corners, then the men behind them. Each one is quick with a chance that grows with the team (cover), linebackers half as often. The number is his Speed, 0 for the others.
const quick = (cover, R) => Array.from({ length: 6 }, (_, i) => { const p = clamp(QK.lo + (cover - 60) * QK.up, .03, QK.hi) * (i === 2 || i === 3 ? .5 : 1), a = R(), b = R(); return a < p ? Math.round(87 + b * 7 + clamp((cover - 70) / 8, -1, 3)) : 0; });
const dice = n => { let a = (n * 7919 + 1) % 2147483647; return () => (a = a * 16807 % 2147483647) / 2147483647; };
const QK = { lo: .2, up: .013, hi: .65, k: 1.02, d: 8, dn: .12, lv: -9 };
// TWIN: how often both wide receivers stand on the wide side. On all other plays there is one on each side.
const TWIN = .25;
// MIX: how often the two wide receivers trade routes. Most plays give the better route to the first one, so he stays the first choice, but the second one gets his share of slants, crosses, posts and corners. On one side they trade places as well, so that their paths fit together.
const MIX = .4;
// How they line up: a few yards to go bring the quarterback under center, many put him in the shotgun.
const form = (x, o) => { const n = o.togo || 10, uc = n <= 2 ? .62 : n <= 6 ? .42 : n <= 10 ? .38 : .15, gun = n <= 2 ? .26 : n <= 6 ? .42 : n <= 10 ? .44 : .72; return x < uc ? 'uc' : x < uc + gun ? 'gun' : 'pis'; };
function create(o) {
  const R = o.rnd || Math.random, los = o.los, cy = o.cy || 18, set = SETS[o.call][o.set % SETS[o.call].length], sp = v => 5.7 + (v - 50) * .032;
  const ts = R() < .7 ? 1 : -1, rs = R() < .6 ? ts : -ts, fr = o.uc !== undefined ? (o.uc ? 'uc' : 'gun') : o.form || form(R(), o), bk = fr !== 'gun', tw = o.tw !== undefined ? o.tw : R() < TWIN ? cy > 18 ? 1 : 2 : 0, w1 = R() * .8, mix = +!!(o.mix !== undefined ? o.mix : R() < MIX); // tw: both wide receivers on the wide side; tight end side, back's side, back behind the quarterback
  const rec = [['wr1', los - .6, 2.8 + R() * (cy < 14 ? .8 : 2.2), 1, set[1 + mix], o.wr1], ['wr2', los - .6, 33.2 - R() * (cy > 22 ? .8 : 2.2), -1, set[2 - mix], o.wr2], ['te', los - .9, cy + 5 * ts, -ts, set[3], o.te], ['rb', los - (fr === 'uc' ? 7.2 : bk ? 7.4 : 6.3), cy + (fr === 'uc' ? .5 : bk ? .6 : 3.2) * rs, -rs, set[4], o.rb]].map(q => { if (tw && q[0][0] === 'w') { q[2] = (q[0] === 'wr1') !== !!mix ? 3 + w1 : 5.6 + w1; q[3] = 1; if (tw > 1) { q[2] = WIDE - q[2]; q[3] = -1; } } return q; }).map(([k, x, y, ins, rt, v]) => ({ k, x, y, v, ins, ca: (o.at ? o.at[k][1] : v), st: (o.at ? o.at[k][2] : v), fit: o.at ? o.at[k][3] : undefined, fast: (o.at ? o.at[k][0] : v) - (k === 'te' ? 15 : 0), sp: sp(o.at ? o.at[k][0] : v) - (k === 'te' ? .5 : 0), path: (RT[rt] || []).map(([a, b]) => [x + a, clamp(y + b * ins, 1.2, WIDE - 1.2)]), i: 0, vx: 0, vy: 0, stop: rt === 'hitch' || rt === 'stop', off: 1 }));
  const D = [], dsp = sp(o.cover) + o.lvl * .045, d = (role, x, y, s, m) => D.push({ role, x: los + x, y, sp: s, m, vx: 0, vy: 0, stun: 0, tr: [], hx: x, hy: y });
  for (const y of [-3, -1.5, 1.5, 3]) d('dl', 1.1, cy + y, 5 + (o.rush - 60) * .02 + o.lvl * .05);
  const s = o.show, cx = { box: 2.2, base: 4, shell: 6.5 }[s]; d('cb', cx, rec[0].y + .4 * rec[0].ins, dsp, 0); d('cb', cx, rec[1].y + .4 * rec[1].ins, dsp, 1); d('lb', s === 'box' ? 3 : 4.5, cy + 6.4 * ts, dsp - .7, 2); d('lb', s === 'box' ? 3 : 4.5, cy - 1 * ts, dsp - .6, 3);
  if (s === 'box') { d('lb', 3, cy - 4.6 * ts, dsp - .6, -1); d('fs', 11, 18, dsp, -1); } else { d('fs', s === 'shell' ? 14 : 11, 11, dsp, 0); d('fs', s === 'shell' ? 14 : 9, 25, dsp, 1); }
  { const q = quick(o.cover, o.qs ? dice(o.qs) : R); let i = 0; for (const x of D) if (/cb|lb|fs/.test(x.role)) x.qk = q[i++] || 0;
    const cb = D.filter(x => x.role === 'cb'), th = r => r.v * .5 + r.fast * .5, top = o.cover >= CV.bad ? th(rec[0]) >= th(rec[1]) ? 0 : 1 : R() < .5 ? 0 : 1, a = cb[0].qk, b = cb[1].qk; for (const x of D) x.cv = o.cover + (x.role === 'fs' ? CV.fs : x.role === 'cb' ? CV.two : CV.lb);
    cb[top].cv = o.cover + CV.one; cb[top].qk = Math.max(a, b); cb[1 - top].qk = Math.min(a, b); }
  const P = { o, t: 0, phase: 'pre', set: set[0], mix, los, cy, qb: { x: los - 5, y: cy, off: 1, vx: 0, vy: 0 }, rec, D, ol: [-2.9, -1.45, 0, 1.45, 2.9, -5].map((y, i) => ({ x: los - (i === 2 ? .7 : 1), y: cy + (i === 5 ? y * ts : y), off: 1, vx: 0, vy: 0, sp: 4.6, end: i === 5 ? 1 : 0 })), ball: null, car: null, out: null, jt: 0, cool: 0, imm: 0, dive: 0, R };
  const edge = (o.ol - o.rush) / 14 + ((o.poise || o.ol) - o.ol) / 30, run = o.call === 'run';
  const runFree = () => 1.86 + ((o.olr || o.ol) - o.rush) / 40 + R() * 1.8 - o.lvl * .02 - (o.real === 'box' ? .55 : 0) + (o.real === 'shell' ? .3 : 0);
  P.runFree = runFree; D.filter(x => x.role === 'dl').forEach(x => { x.free = run ? runFree() : Math.max(1.5, 2.15 + edge * .5 - Math.log(1 - R() * .97) * 1.42 - Math.max(o.lvl, -17) * .03); });
  const ex = D.find(x => x.m === -1 && x.role === 'lb'); if (ex && o.real === 'box') { ex.role = 'bl'; ex.free = 1.1 + R() * .9; }
  if (o.real === 'box' && !ex && R() < .7) { const b = D[7]; b.role = 'bl'; b.free = 1.2 + R() * .8; }
  // The eleventh man on each side: an extra tight end who stays in to block, and the edge defender he takes on.
  d('ed', 1.1, cy - 5 * ts, 5 + (o.rush - 60) * .02 + o.lvl * .05); D[D.length - 1].free = run ? runFree() + .5 : 4.5 + R() * 2;
  [0, 1, 1, 2, 3, D.length - 1].forEach((q, i) => { P.ol[i].d = i === 2 ? null : D[q]; }); for (const x of D) if (x.free) { x.wob = R() * 6.28; x.dp = .9 + R() * 1.3; }
  P.form = fr; if (fr === 'uc') { P.uc = 1; P.qb.x = los - 1.9; } else if (fr === 'pis') P.qb.x = los - 4; P.lane = run ? (set[0] === 'Inside' ? cy + [-2, 0, 2][Math.floor(R() * 3)] : cy + (R() < .5 ? -8.5 : 9)) : 0; return chill(P, o.wx);
}
// Weather (o.wx, missing when it is clear). Snow slows everyone, and cuts take longer. Defenders, who change direction all the time, lose a touch less speed, or long gains would come easier in the snow. Rain makes hands slip. wx.w is the wind in yards, above zero at your back.
const wxp = (P, k) => P.o.wx && P.o.wx.k === k ? P.o.wx.p : 0;
function chill(P, wx) { P.o.wx = wx; const p = wxp(P, 'snow'); if (p) { P.ice = 1 - .16 * p; for (const e of [...P.D, ...(P.ol || []), ...P.rec, ...(P.A || []), P.ret]) if (e) e.sp *= 1 - (e.role ? .055 : .06) * p; } return P; }
// What the wind does to a ball that comes down at (x, y): high, long throws drift, a bullet does not. aim() already counts it, so the line on the screen is where the ball goes.
function blow(P, t, type) { const w = wxp(P, 'wind') && P.o.wx.w; if (!w) return t; const f = w / 6 * clamp((t.d - 12) / 20, 0, 1) * ({ sky: 1.8, bul: 0 }[type] ?? .9), x = t.x + f, y = clamp(t.y + f * 1.1, Math.min(t.y, .8), Math.max(t.y, WIDE - .8)); const s = stand(P), l = flat(x - s, y - P.qb.y), m = l > FAR && l > t.d ? Math.max(FAR, t.d) / l : 1; return { ...t, x: s + (x - s) * m, y: P.qb.y + (y - P.qb.y) * m }; }
// FAR: the longest throw there is, in yards on the screen from where he stands, and only a maxed-out star arm gets there. An average arm throws about 20, a weak one 16. He stands five yards behind the line.
// o.wear is how tired or beaten up he is. It costs him .6 yards a point.
const FAR = 25, maxRange = P => Math.max(12, clamp(FAR - (98 - (P.o.arm || P.o.qb)) * NX.arm, 14, FAR) - (P.o.wear || 0) * .6);
// How far each throw can go. A bullet goes three quarters as far.
const rangeOf = (P, type) => maxRange(P) * TYPES[type].range;
function spec(P, type, dist) { const k = TYPES[type], far = Math.max(0, dist - 20); return { T: k.base + (dist - far * .25) / k.v, pk: Math.max(.6, k.pk + (dist - far * .35) * k.pd) }; }
// How high the ball is at u of the flight. The dots, the ball on the screen and everyone's reach use this same curve.
const high = (pk, u) => 1.9 - u * .9 + pk * 4 * u * (1 - u);
// Screen yards (the field is drawn flatter than it is), and the ball's progress k of the way at u of the flight time: it leaves fast and slows down.
const flat = (dx, dy) => hyp(dx, dy * .475), glide = (T, u) => (1 - Math.exp(-1.1 * T * u)) / (1 - Math.exp(-1.1 * T));
// Turns a pull (in yards) into a landing point, limited by the arm.
// It is measured from the spot he throws from, so dropping back from under center does not move it.
const stand = P => P.uc ? P.los - 5 : P.qb.x;
function aim(P, dx, dy, type) { const r = rangeOf(P, type), d = flat(dx, dy), s = d > r ? r / d : 1; return blow(P, { x: stand(P) + dx * s, y: P.qb.y + dy * s, d: Math.min(d, r), max: d >= r }, type); }
// A throw lands where it was aimed, give or take half a yard. Now and then one gets away from him, and then it is clearly a bad ball that everybody can see, and P.bad says why.
// OFF: the chance of that, in percent, for a 50 passer with nobody near him, by the yards on the screen. It shrinks to almost nothing for a 98. The marker shows it while you aim.
// MISS: after one bad ball, or two, the next one is that much less likely to be another (o.miss). He settles down.
const MISS = [1, .3, .1], calmer = P => MISS[clamp(P.o.miss || 0, 0, 2)], OFF = NX.off, lack = v => clamp((98 - v) / 48, 0, 1.15) ** 1.7;
function risk(P, dist, type) {
  let i = 1; while (i < OFF.length - 1 && dist > OFF[i][0]) i++; const [a, p] = OFF[i - 1], [b, q] = OFF[i];
  return (.003 + dist * .0004 + (p + (q - p) * clamp((dist - a) / (b - a), 0, 1)) / 100 * lack(P.o.qb)) * TYPES[type].err * calmer(P) + gust(P, dist, type);
}
// The share of that which is the wind's: high, long throws only.
const gust = (P, dist, type) => type === 'bul' || !wxp(P, 'wind') ? 0 : Math.abs(P.o.wx.w) * .008 * clamp((dist - 12) / 12, 0, 1);
// What the rush does to a throw: a man all over him counts as a hit, one a step away as a rushed throw. Poise helps.
function heat(P) {
  const q = P.qb, L = P.D.filter(d => d.free && P.t > d.free), z = lack(P.o.poise || P.o.qb); if (L.some(d => hyp(q.x - d.x, q.y - d.y) < 2)) return { k: 'hit', p: .05 + .15 * z };
  const n = Math.min(99, ...L.map(d => flat(q.x - d.x, q.y - d.y))); return { k: 'rushed', p: clamp(3.4 - n, 0, 1) * (.02 + .09 * z) };
}
// How far from the aim this one comes down: [along the field, across it]. For a bad ball it also names the reason.
function stray(P, x, y, type) {
  const { R, qb: q } = P, d = flat(x - q.x, y - q.y) || 1, u = (x - q.x) / d, v = (y - q.y) * AR / d, a = risk(P, d, type), h = heat(P); h.p *= calmer(P); const z = 1 - R(), e = .1 + .48 * lack(P.o.qb) * Math.min(1.2, d / 15); P.bad = undefined;
  if (z >= a + h.p) return [wild(R, e), wild(R, e) / AR];
  const m = clamp(2.8 + d * .11 + R() * 1.3, 3, 6) * NX.bm, k = R(), g = gust(P, d, type); if (z >= h.p && z < h.p + g) { P.bad = 'wind'; return [Math.sign(P.o.wx.w) * m, 0]; }
  const wide = k > .7, long = !wide && !(z < h.p && h.k === 'hit') && (k < .48 || d < 7) && d + m < Math.max(rangeOf(P, type), 14) * 1.12, s = wide ? (R() < .5 ? -1 : 1) * Math.min(4.2, m * .85) : 0, l = wide ? 0 : long ? m : -Math.min(m, d * .6), o = [l * u - s * v, (l * v + s * u) / AR, long && type === 'bul' ? 1.4 : 0]; // a bullet that is long also sails over his head, or he would simply catch it on the way
  P.bad = z < h.p ? h.k : wide ? side(P, x, y, type, o) : long ? 'long' : 'short'; return o;
}
// A ball that is wide of a running man is behind him or too far in front.
function side(P, x, y, type, o) {
  const T = spec(P, type, flat(x - P.qb.x, y - P.qb.y)).T; let r = null, m = 6; for (const e of P.rec) { const [a, b] = ahead(e, T), g = flat(a - x, b - y); if (g < m) { m = g; r = e; } }
  const w = r ? hyp(r.vx, r.vy * AR) : 0, c = w > 2 ? (o[0] * r.vx + o[1] * AR * r.vy * AR) / w / hyp(o[0], o[1] * AR) : 0; return c < -.6 ? 'behind' : c > .6 ? 'lead' : 'wide';
}
// Where a man's own route will have taken him t seconds from now.
function ahead(r, t) { let x = r.x, y = r.y, l = r.sp * t; for (let i = r.i; i < r.path.length; i++) { const dx = r.path[i][0] - x, dy = r.path[i][1] - y, d = hyp(dx, dy * AR); if (d >= l) return [x + dx * l / d, y + dy * l / d]; x += dx; y += dy; l -= d; } return r.stop || !r.path.length ? [x, y] : [x + r.vx * l / r.sp, clamp(y + r.vy * l / r.sp, 1.2, WIDE - 1.2)]; }
// The best place for this man to meet the ball: anywhere on its path where it is low enough to catch. g: how far that is off his route.
function meet(b, r) { let m = null; for (let u = .3; u < 1.01; u += .05) { const k = Math.min(1, u); if (k < 1 && high(b.pk, k) > REACH) continue; const t = b.T * k, p = glide(b.T, k), x = b.x0 + (b.x1 - b.x0) * p, y = b.y0 + (b.y1 - b.y0) * p, [px, py] = ahead(r, t), g = hyp(x - px, y - py) + Math.max(0, hyp(x - r.x, (y - r.y) * AR) / t - r.sp) * 1.5; if (!m || g < m.g - .05) m = { x, y, t, g }; } return m; }
// How tightly a man is covered, 0 to 1. A defender he has run past does not count: only one beside him, in front of him or, when he stands still, anywhere near.
function tightOn(P, r) { const v = hyp(r.vx, r.vy * AR); let o = 9; for (const d of P.D) { if (d.stun > 0) continue; const dx = d.x - r.x, dy = d.y - r.y; if (v > 2.5 && (dx * r.vx + dy * AR * r.vy * AR) / v < -.3) continue; o = Math.min(o, hyp(dx, dy)); } return clamp((2 - o) / 1.6, 0, 1); }
// How close the ball came to him since the last step.
function passes(x, y, b, r) { const u = b.x - x, v = (b.y - y) * AR, p = r.x - x, q = (r.y - y) * AR, k = clamp((p * u + q * v) / (u * u + v * v || 1), 0, 1); return hyp(p - u * k, q - v * k); }
const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283 * R());
const wild = (R, e) => clamp(gauss(R), -1.4, 1.4) * e;
function throwTo(P, x, y, type) {
  if (P.phase !== 'live' || P.o.call === 'run') return false; const q = P.qb, e = stray(P, x, y, type), s = spec(P, type, flat(x + e[0] - q.x, y + e[1] - q.y)); s.pk += e[2] || 0;
  P.ball = { x0: q.x, y0: q.y, x1: x + e[0], y1: y + e[1], t: 0, T: s.T, pk: s.pk, type, x: q.x, y: q.y, z: 2, seen: new Set() }; P.phase = 'air'; q.vx = 0; P.air = hyp(P.ball.x1 - q.x, P.ball.y1 - q.y); if (P.D.some(d => d.free && P.t > d.free && hyp(q.x - d.x, q.y - d.y) < 2)) P.hit = 1;
  // The receiver who can best reach the ball goes and gets it. Good hands go far off their route for it, others stay close to theirs.
  let best = null, bd = 12; P.mt = null; for (const r of P.rec) { const m = meet(P.ball, r); if (m.g < bd && m.g < clamp(CV.gp + (able(r) - 75) * CV.gs, 2, 11)) { bd = m.g; best = r; P.mt = m; } }
  P.tgt = best; for (const d of P.D) d.react = KN.rx + P.R() * .22 - P.o.lvl * .012; return true;
}
// How much faster the men in coverage are until the ball is caught, in yards a second, more so on the harder levels.
const grip = o => KN.ps + (o.hard ?? o.lvl) * KN.ph;
function move(P, e, dx, dy, sp, turn) { const l = hyp(dx, dy * AR) || 1, k = Math.min(1, turn * DT * (e.role ? 1 : P.ice || 1)), s = l < .25 ? 0 : sp; e.vx += (dx / l * s - e.vx) * k; e.vy += (dy / l * s - e.vy) * k; e.x += e.vx * DT; e.y = clamp(e.y + e.vy * DT, .3, WIDE - .3); stride(e); }
// Legs turn over at nearly the same rate at any speed: one full cycle takes about a third of a second on screen.
function stride(e) { const v = hyp(e.vx, e.vy * AR); e.ph = (e.ph || 0) + (v < .9 ? 0 : 5.68) * DT; }
function finish(P, r, extra) { P.phase = 'end'; P.out = Object.assign({ r, y: 0, to: 0, hit: P.hit || 0, bad: P.bad }, extra); }
function carry(P, e, k) { P.car = e; P.phase = 'run'; P.imm = Math.max(P.imm, k || .12); e.stop = 0; e.sy = 0; P.t2 = 0; }
function down(P, note) { const c = P.car, y = Math.min(99 - P.los, Math.round(ballAt(P) - P.los)); finish(P, P.qbr && y < 0 ? 'sack' : P.o.call, { y, who: c.k, note }); }
// Where the man with the ball counts as down: a quarterback who slides, on the spot where he started to (P.sx). Behind the line it is a sack.
const ballAt = P => P.sl ? P.sx : P.car.x;
// The ball is carried BALL yards ahead of the man. A first down needs the ball on the line, Math.round(x) below being Math.floor(x + BALL), and a touchdown the ball over the goal line.
const BALL = .5, GOAL = 100 - BALL;
const LEAP = .34; // seconds in the air
// Hit next to the sideline: he is pushed out instead of going down in bounds, and that stops the clock. at: how near the line, one: how near when the tackler stands between him and the line, v: how fast he goes sideways.
const SIDE = { at: 2.4, one: 1.1, v: 9.5 };
function shove(P, d) { const c = P.car, s = c.y < WIDE / 2 ? -1 : 1, e = s < 0 ? c.y : WIDE - c.y; if (e > ((d.y - c.y) * s > .5 ? SIDE.one : SIDE.at)) return false; P.shove = s; P.imm = 9; P.jt = 0; return true; }
function act(P, a) { // up | down | back | dive, only with the ball
  if (P.phase !== 'run' || P.dive || P.shove) return false; if (a === 'dive' && P.qbr) return slide(P); if (a === 'dive') { P.dive = LEAP; return true; } if (P.cool > 0) return false; P.cool = RUN.rc; if (a === 'back') { P.slow = RUN.bt; return true; } P.jt = RUN.jt; P.cn = P.t - (P.st ?? -9) < CUT.w ? Math.min(3, (P.cn || 0) + 1) : 0; P.ct = CUT.t + P.cn * .1; P.st = P.t; for (const d of P.D) if (hyp(d.x - P.car.x, (d.y - P.car.y) * AR) < TK.cr) d.jk = P.t + TK.c * (P.cn ? .35 : 1); P.jd = a === 'up' ? -1 : 1; P.car.vy = P.jd * RUN.dy * 1.7 / RUN.jt; P.imm = .2; return true;
}
// He goes down feet first: from now on nobody can hurt him or get at the ball, and it stays where it is. Not behind the line, not in the first moment of his run, and not on the last three yards: there he goes for the goal line, whatever the thumb does.
function slide(P) { const c = P.car; if (P.t - P.h0 < QBR.ok || c.x + BALL < P.los + Math.min(3, P.o.togo || 3) || c.x + BALL > 97) return false; P.sl = 1; P.sx = c.x; P.dive = QBR.sl; P.jt = 0; return true; }
// Everybody close to a man who slides pulls up or steps around him.
function aside(P, e) { const c = P.car, x = e.x - c.x, y = e.y - c.y, l = hyp(x, y); if (l > 3.2) return false; move(P, e, x || .1, y || .1, l < 1.7 ? 3.4 : 0, 9); return true; }
// Nobody is open: he tucks the ball and goes. That is final, he cannot throw it any more. The rush turns after him, and everybody else leaves his man as soon as he sees it (d.see).
const canRun = P => !P.kind && P.phase === 'live' && P.o.call !== 'run' && P.t > HAND;
function takeOff(P) {
  if (!canRun(P)) return false; const q = P.qb, o = P.o, v = o.legs === undefined ? 70 : o.legs, R = P.R; Object.assign(q, { k: 'qb', v, st: v + QBR.st, fast: v, fit: o.fit, sp: clamp(QBR.sp + (v - 70) * QBR.pt, 4.7, 6.9) * (1 - .06 * wxp(P, 'snow')), vy: 0 }); o.call = 'run'; P.qbr = 1; P.h0 = P.t; P.lane = hole(P); o.spy = Math.max(o.spy || 0, clamp(.9 - Math.min(o.togo || 10, 100 - P.los) * .11, 0, .8)); // with only a few yards to go they stand close and wait for him
 
  for (const d of P.D) { if (d.free) d.free = Math.min(d.free, P.t + QBR.rush * (.4 + R() * 1.2)); d.see = (d.free ? QBR.dl : d.role === 'lb' ? QBR.lb : d.role === 'cb' ? QBR.cb : QBR.fs) * (.7 + R() * .6) * (1 - QBR.spy * (o.spy || 0)); } carry(P, q, .15); return true;
}
// The widest way out of the pocket: away from the men in front of him, and not around the side a free rusher comes from.
function hole(P) {
  const q = P.qb; let y = q.y, m = -99; for (const a of [-10, -7.5, -5, -2.5, 0, 2.5, 5, 7.5, 10]) { const at = q.y + a; if (at < 3 || at > WIDE - 3) continue; let s = P.R() * .3 - Math.abs(a) * .14; for (const d of P.D) { if (d.x > P.los + 5 || d.x < q.x - 2) continue; const b = d.free && P.t < d.free; s -= Math.max(0, (b ? 2 : 3) - Math.abs(d.y - at)) * (b ? .5 : .9); if (d.free && !b && (d.y - q.y) * a > 0) s -= 1; } if (s > m) { m = s; y = at; } } return y;
}
// Hand the ball off on any pass play, before the snap or just after it. late: the swipe began in time and only ended after it, as long as the back is still behind the ball.
const canHand = (P, late) => P.o.call !== 'run' && ['pre', 'live'].includes(P.phase) && (P.t <= HAND || !!late && P.t < HAND + .5 && P.rec[3].x < P.los + 1);
function handoff(P, late) {
  if (!canHand(P, late)) return false; if (P.phase === 'pre') snap(P); P.o.call = 'run'; P.qb.vx = 0; P.h0 = P.t; P.lt = Math.max(0, P.t - HAND) * 4; P.lane = P.cy + [-2, 0, 2][Math.floor(P.R() * 3)]; if (P.R() < .3) P.lane = P.cy + (P.R() < .5 ? -8.5 : 9);
  for (const d of P.D) if (d.role === 'dl' || d.role === 'ed') d.free = P.t + Math.max(.1, P.runFree() + (d.role === 'ed' ? .5 : 0) - P.lt); return true;
}
function snap(P) { if (P.phase === 'pre') { P.phase = 'live'; P.t = 0; } }
// How fast the man with the ball can go now. In the open his Speed shows, on a long sprint he tires (sooner with little Stamina), and a swipe back checks him for a moment.
function legs(P, c, run) {
  if (P.r0 === undefined) { P.r0 = c.x; P.pace = 1; P.hunt = 1 - clamp(gauss(P.R), -2, 2.5) * RUN.lk; } P.slow = Math.max(0, (P.slow || 0) - DT); P.ct = Math.max(0, (P.ct || 0) - DT); P.pace += ((P.slow > 0 ? RUN.bk : P.ct > 0 ? CUT.k - (P.cn || 0) * CUT.n : 1) - P.pace) * Math.min(1, DT * 16); const far = c.x - Math.max(P.r0, run ? P.los : -9); let tail = 0; P.fr = far; if (!P.kind && far > RUN.ld) { if (P.away === undefined) P.away = P.R() < clamp(RUN.go + ((c.fast || 75) - 75) * RUN.gv, .03, .25) ? 1 : 0; tail = P.away ? 0 : clamp((far - RUN.ld) / RUN.lf, 0, 1); } P.tail = tail;
  return (1 - RUN.tl * tail) * (c.sp * (run ? 1 : RUN.sp) + (run ? 0 : ((c.fast || 75) - 75) * RUN.pull * clamp(far / 8, 0, 1))) * (1 - RUN.ft * (P.kind ? RUN.kf : 1) * clamp((far - RUN.tr - ((c.fit === undefined ? 70 : c.fit) - 70) * .15) / RUN.fz, 0, 1)) * P.pace;
}
// The sideways speed of a dodge: all of it at once, then gone.
function stepOver(P) { const a = (P.jt / RUN.jt) ** 1.7; P.jt = Math.max(0, P.jt - DT); return P.jd * RUN.dy * (a - (P.jt / RUN.jt) ** 1.7) / DT; }
// Cutting a runner off: the spot he and this chaser reach at the same moment, looking no more than m seconds ahead. Chasers believe the speed they saw a moment ago, so a man who checks lets them run past.
function cutOff(P, d, c, s, m) {
  const u = P.saw, w = P.cool > .3 ? 0 : (c.vy || 0) * AR, x = c.x - d.x, y = (c.y - d.y) * AR, a = u * u + w * w - s * s, b = x * u + y * w, q = x * x + y * y; let t = m; const k = b * b - a * q;
  if (Math.abs(a) < .01) { if (b < 0) t = -q / (2 * b); } else if (k >= 0) { const r = Math.sqrt(k), i = (-b - r) / a, j = (-b + r) / a, lo = Math.min(i, j), hi = Math.max(i, j); t = lo > 0 ? lo : hi > 0 ? hi : m; } t = Math.min(t, m); return [Math.min(c.x + u * t, 101), c.y + (c.vy || 0) * (P.cool > .3 ? 0 : t)];
}
// Moves whoever has the ball. Returns true when that ends the play.
function carrier(P) {
  const c = P.car, run = P.o.call === 'run'; P.t2 += DT; if (P.shove) { c.vx *= .94; c.vy = c.sy = P.shove * SIDE.v; stride(c); c.x += c.vx * DT; c.y += c.vy * DT; if (c.x >= GOAL) { score(P); return true; } if (c.y < .2 || c.y > WIDE - .2) { down(P, 'oob'); return true; } return false; } let vy = 0; if (run && c.x < P.los + .5) vy = clamp((P.lane - c.y) * 2.2, -8, 8); vy = c.sy = (c.sy || 0) + (vy - (c.sy || 0)) * Math.min(1, DT * 9 * (P.ice || 1) ** 2);
  let vx = legs(P, c, run) * (P.qbr ? Math.min(1, QBR.go + P.t2 * .5) : (run ? Math.min(1, .62 + P.t2 * .7) : 1) * (run && c.x < P.los ? .9 : 1)) * Math.sqrt(Math.max(.3, 1 - (vy * AR / c.sp) ** 2)); if (P.jt > 0) vy += stepOver(P); if (P.sl) { P.dive = Math.max(0, P.dive - DT); c.vx = 1.6 + 3.9 * P.dive / QBR.sl; c.vy = 0; c.x += c.vx * DT; if (!P.dive) down(P, 'slide'); return !P.dive; }
  if (P.dive) { P.dive -= DT; vx = 7.5; vy = 0; if (P.dive <= 0) { c.x = Math.min(c.x, 110); c.x >= GOAL ? score(P) : down(P, 'dive'); return true; } }
  c.vx = vx; c.vy = vy; stride(c); c.x += vx * DT; c.y += vy * DT; if (c.x >= GOAL) { c.vy = c.sy; score(P); return true; } if (c.y < .2 || c.y > WIDE - .2) { c.vy = c.sy; down(P, 'oob'); return true; } return false;
}
// A kickoff coming to you. o: {ret, block, cover, lvl, rnd}. Same field, your own goal line is x = 0.
// KMAX: no kickoff comes down shorter than this yard line. One in three goes into the end zone.
const KMAX = 5, KY = [.2, 3.6, 6.8, 10, 13, 22, 25.2, 28.4, 31.4, 34.6];
function kickReturn(o) {
  const R = o.rnd || Math.random, sp = v => 5.7 + (v - 50) * .032, kx = R(), wx = o.wx, wk = !wx ? 0 : wx.k === 'rain' ? 5 * wx.p : wx.k === 'snow' ? 4 * wx.p : wx.w, x = clamp((kx < .32 ? -8 + R() * 8 : R() * KMAX) + wk * .4, -8, KMAX - kx * 1.2), y = 8 + R() * 20, D = [], A = [];
  for (let i = 0; i < 10; i++) D.push({ role: 'cov', x: 65.7, y: KY[i], ln: 1.8 + i * 3.6, sp: sp(o.cover) - .05 + o.lvl * .03 + (R() - .5) * .9, vx: 0, vy: 0, stun: 0, w: R() * .5 }); D.push({ role: 'kick', x: 67, y: 18, ln: 18, sp: 4.6, vx: 0, vy: 0, stun: 0, w: 0 });
  for (const [ax, back, ys] of [[49.5, 31, [3.6, 9, 14.4, 23.4, 29.6]], [39.5, 23, [5.6, 18.6, 28.6]], [29.5, 15, [6, 27.6]]]) for (const q of ys) A.push({ x: ax, y: q, to: back, ty: 18 + (q - 18) * .62, sp: sp(o.block) + .1, vx: 0, vy: 0, on: null, ld: back < 20 ? 5 : back < 30 ? 9 : 12 });
  return chill({ kind: 'ret', o: { call: 'run', cover: o.cover, block: o.block, lvl: o.lvl }, t: 0, set: 'Kickoff', phase: 'air', los: 0, lane: y, D, A, rec: [], ol: [], x0: x, ret: { k: 'ret', x: x < 0 ? x + 4.6 : x - 4.6, y: y + (R() < .5 ? -1 : 1) * (3 + R() * 2.5), v: o.pow || o.ret, fit: o.fit, sp: sp(o.ret) + .25, vx: 0, vy: 0 }, ball: { x0: 65, y0: 18, x1: x, y1: y, x: 65, y: 18, z: 0, t: -1.06, T: 3.4 + (65 - x) / 160, pk: 24, type: 'kick', wy: wx && wx.w ? -wx.w * .7 : 0 }, car: null, out: null, jt: 0, cool: 0, imm: 0, dive: 0, R }, wx);
}
// Runs to a spot so as to get there just as the time is up: nobody arrives early and then stands around.
function pace(P, e, x, y, left, lo, hi) { const l = hyp(x - e.x, (y - e.y) * AR); move(P, e, x - e.x, y - e.y, clamp(l / Math.max(.1, left), lo, hi), 8); }
function stepReturn(P) {
  const { D, A, R, ret, o } = P; P.t += DT; P.cool -= DT; P.imm -= DT; const b = P.ball, c = P.car;
  if (b) { b.t += DT; if (b.t < 0) { D[10].x = 66.25 + .55 * clamp(-b.t / .114, 0, 1); return; } const k = Math.min(1, b.t / b.T); b.x = b.x0 + (b.x1 - b.x0) * k; b.y = b.y0 + (b.y1 - b.y0) * k + (b.wy || 0) * 4 * k * (1 - k); b.z = k * 1.2 + b.pk * 4 * k * (1 - k); pace(P, ret, b.x1, b.y1, b.T - b.t - .12, 1.2, 4.5); if (k >= 1) { P.ball = null; ret.x = b.x1; ret.y = b.y1; ret.vx = 0; carry(P, ret, .3); if (b.x1 < -5) finish(P, 'run', { y: 0, tb: 1, who: 'ret' }); return; } }
  if (c && carrier(P)) return;
  for (const a of A) { // drop back into a wall, then pick up the nearest tackler
    if (a.on) { const d = a.on; if (P.t > d.hold || d.x < (c ? c.x - 1.5 : 0)) { d.by = null; d.shed = P.t + 1.1; a.on = null; } else { a.vx = d.vx; a.vy = d.vy; a.x += (d.x - .8 - a.x) * .14; a.y += (d.y - a.y) * .14; } continue; }
    let e = null, m = 99; if (c ? a.x > c.x - 1 : P.ball.t > P.ball.T * .55) for (const d of D) if (!d.by && !(d.shed > P.t) && d.x > (c ? c.x : a.x - 1)) { const h = hyp(d.x - a.x, d.y - a.y) + Math.abs(d.y - (c || ret).y) * .35; if (h < m) { m = h; e = d; } }
    if (e && m < (c ? 9 : 16)) { move(P, a, e.x - .8 - a.x, e.y - a.y, a.sp, 7); if (hyp(e.x - a.x, e.y - a.y) < 1.15) { a.on = e; e.by = a; e.hold = P.t + .3 - Math.log(1 - R() * .96) * .8 + (o.block - o.cover) / 45 - o.lvl * .015; } } else if (c) move(P, a, c.x + a.ld - a.x, c.y + (a.ty - 18) * .45 - a.y, a.x < c.x ? a.sp * .7 : 2.5, 6); else pace(P, a, a.to, a.ty, P.ball.T - P.ball.t, 1.4, a.sp);
  }
  for (const d of D) {
    if (d.stun > 0) { d.stun -= DT; d.vx *= .8; d.vy *= .8; continue; } if (b && b.t < (d.role === 'kick' ? .34 : d.w * .12)) continue; const t = c || { x: b.x1, y: b.y1, vx: 0, vy: 0 };
    if (d.by) { move(P, d, -.3, (t.y - d.y) * .4, .7, 6); } else if (d.role === 'kick') move(P, d, Math.max(t.x + 14, 34) - d.x, t.y - d.y, d.sp, 5);
    else { const h = hyp(t.x - d.x, t.y - d.y), lead = clamp(h / 13, 0, .9), far = clamp((h - 5) / 9, 0, 1); move(P, d, t.x + (t.vx || 0) * lead - d.x, (t.y + (P.cool > .3 ? 0 : (t.vy || 0) * lead)) * (1 - far) + d.ln * far - d.y, d.sp + (d.x < t.x ? RUN.kb : h > 11 ? KN.cv : 0), P.cool > .3 && !P.cn && h < RUN.kn ? KN.rjt : 7); }
    if (c && hyp(c.x - d.x, (c.y - d.y) * (d.by || d.jk > P.t ? 1 : TK.y)) < (d.by ? .55 : .95) && P.imm <= 0 && !P.dive) { if (R() < clamp((d.by ? .5 : TK.br * 1.3) + (c.v - o.cover) / 180 - o.lvl * .006, .05, .65)) { d.stun = 1.1; P.imm = .25; P.brk = (P.brk || 0) + 1; } else { if (R() < .008 * (1 + wxp(P, 'rain'))) return finish(P, 'run', { y: Math.round(c.x), to: 1, spot: c.x, who: 'ret' }); P.by = d; if (shove(P, d)) return; return down(P, 'tackle'); } }
  }
  if (P.t > 22) down(P, 'whistle');
}
function step(P) {
  if (P.kind === 'ret') return P.phase === 'end' ? undefined : stepReturn(P);
  if (P.phase === 'pre' || P.phase === 'end') return; if (P.phase === 'ret') return runBack(P); const { R, o, qb, D } = P, lvl = o.lvl; P.t += DT; P.cool -= DT; P.imm -= DT;
  const run = o.call === 'run'; if (P.uc && P.phase === 'live' && !run) { const u = Math.min(1, P.t / .8); const x = P.los - 1.9 - 3.1 * u * u * (3 - 2 * u); qb.vx = (x - qb.x) / DT; qb.x = x; }
  if (run && P.phase === 'live') { const b = P.rec[3]; const k = P.t - (P.h0 || 0), T = .06 + Math.max(0, hyp(b.x - qb.x, (b.y - qb.y) * AR) - 1.5) * .02; if (P.form && P.form !== 'gun' && b.x < qb.x - 1.2) move(P, b, 4, (qb.y - b.y) * .5, UCR[P.form], 16); else b.vx = b.vy = 0; if (P.form === 'uc' && k <= .2 + T && qb.x - b.x > 1.4) move(P, qb, -4, (b.y - qb.y) * .4, 6.4, 18); if (k > .2) P.toss = Math.min(1, (k - .2) / T); if (k > .2 + T) { P.toss = 0; if (P.form === 'uc') qb.vx = qb.vy = 0; carry(P, b, 0); } }
  for (const r of P.rec) { // routes, then chase a pass, then block
    if (r === P.car || run && r.k === 'rb' && !P.qbr) continue; if (P.sl && aside(P, r)) continue;
    if (P.ball && r === P.tgt) { const b = P.ball, m = P.mt && P.mt.t > b.t ? P.mt : { x: b.x1, y: b.y1, t: b.T }, left = Math.max(.05, m.t - b.t), dx = m.x - r.x, dy = m.y - r.y, l = hyp(dx, dy * AR); if (b.t > (P.bad ? NX.br : .12)) { move(P, r, dx, dy, Math.min(r.sp * (P.bad ? NX.bs : KN.bu) * clamp(1 + (able(r) - 85) * .004, .88, 1.03), l / left), 11); continue; } }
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
  const c = P.car; if (c && carrier(P)) return; if (c) P.saw = (P.saw || c.vx) + (c.vx - (P.saw || c.vx)) * (P.slow > 0 ? 0 : DT * 4);
  for (const d of D) { // defenders
    if (d.stun > 0) { d.stun -= DT; d.vx *= .8; d.vy *= .8; continue; } if (P.sl && aside(P, d)) continue; let tx, ty, s = d.sp + (c ? 0 : grip(o));
    if (c) { const blocked = d.free && P.t < d.free; if (blocked) { if (run && d.dp) move(P, d, P.los + 2.75 - d.dp * .85 + Math.sin(P.t * 5 + d.wob) * .2 - d.x, (c.y - d.y) * .4, 1.1, 5); else move(P, d, .2, (c.y - d.y) * .5, run ? .9 : .4, 5); } else { if (P.qbr) { if (P.t - P.h0 < d.see) s *= .25; } else if (run && !d.free && P.t - (P.h0 || 0) + (P.lt || 0) < KN.rd + (d.role === 'fs' ? 1.35 : d.role === 'cb' ? 1.3 : 1.12 - (o.real === 'box' ? .4 : 0) + (o.real === 'shell' ? .15 : 0))) { s *= .25; } s *= P.qbr ? QBR.ch + QBR.sc * (o.spy || 0) + (QBR.cr - QBR.ch) * clamp((c.x - P.los - RUN.rs) / 10, 0, 1) : run ? KN.dr + (RUN.cr - KN.dr) * clamp((c.x - P.los - RUN.rs) / 10, 0, 1) : RUN.c0 + (RUN.ch - RUN.c0) * Math.min(1, P.t2 / RUN.ct); s *= P.hunt * (1 + RUN.dn * (P.tail || 0)) * (d.ch || (d.ch = 1 + (R() - .5) * RUN.cj)); if (!P.qbr && lvl < QK.lv) s += (QK.lv - lvl) * .045 * clamp(((P.fr || 0) - 5) / 8, 0, 1); if (!run && !P.qbr && !P.away) s = Math.max(s, c.sp * clamp(NX.yc + (o.cover - able(c)) * NX.yd, .7, 1.12) * clamp((P.fr || 0) / NX.yf, 0, 1) * P.hunt * d.ch * (d.free ? .82 : 1) * (1 + RUN.dn * (P.tail || 0))); if (d.qk && !P.qbr && c.x > P.los + (run ? QK.d : 0)) s = Math.max(s, (5.7 + (d.qk - 50) * .032) * QK.k * P.hunt * (1 + QK.dn * clamp(((P.fr || 0) - RUN.ld) / RUN.lf, 0, 1))); [tx, ty] = cutOff(P, d, c, s, RUN.cu); move(P, d, tx - d.x, ty - d.y, s, P.slow > 0 && hyp(c.x - d.x, (c.y - d.y) * AR) < RUN.bn ? .2 : P.cool > .3 && !P.cn && d.x > c.x - RUN.fb && hyp(c.x - d.x, (c.y - d.y) * AR) < RUN.fr ? KN.jt : 8); }
      if (hyp(c.x - d.x, (c.y - d.y) * (blocked || d.jk > P.t ? 1 : TK.y)) < (blocked ? .62 : P.slow > 0 ? .8 : .95) && P.imm <= 0 && !P.dive) { if (R() < clamp((blocked ? TK.bb : run ? TK.br : TK.br * .8) + (c.st - o.cover) / 180 - lvl * (run ? .004 : NX.bk), .01, TK.bb)) { d.stun = .85; P.imm = .12; P.brk = (P.brk || 0) + 1; } else { if (R() < (P.qbr ? QBR.fum : .009) * (1 + wxp(P, 'rain') + wxp(P, 'snow') * .3) * (P.qbr ? clamp(1 + (o.cover - (o.poise || o.qb)) / 40, .6, 1.6) : run && o.sec ? clamp(1 + (o.cover - o.sec) / 30, .35, 2) : 1)) return finish(P, o.call, { y: Math.min(99 - P.los, Math.round(c.x - P.los)), to: 1, spot: c.x, who: c.k }); P.by = d; if (shove(P, d)) return; return down(P, 'tackle'); } } continue; }
    if (d.role === 'dl' || d.role === 'bl' || d.role === 'ed') { if (P.t < d.free) { const g = Math.min(1, P.t / d.free); if (d.role !== 'bl') { d.x += (P.los + .45 - g * d.dp + Math.sin(P.t * 5 + d.wob) * .15 - d.x) * Math.min(1, DT * 9); d.y += ((qb.y + (d.hy - qb.y) * (1 - g * .42) - d.y) * 2.2 + Math.cos(P.t * 3.3 + d.wob) * .6) * DT; } else move(P, d, P.los + .8 - d.x, 0, 2, 5); } else move(P, d, qb.x - d.x, qb.y - d.y, d.sp, 7); if (P.phase === 'live' && hyp(qb.x - d.x, qb.y - d.y) < 1) { P.by = d; return finish(P, 'sack', { y: Math.round(Math.min(-3, qb.x - P.los)) }); } continue; }
    if (P.ball && P.ball.t > d.react) { const b = P.ball, dd = hyp(b.x1 - d.x, b.y1 - d.y); if (dd < 3.6 + (b.T - b.t) * d.sp * KN.cl) { if (P.tgt) s = Math.max(s, hound(P, d, P.tgt)); move(P, d, b.x1 - d.x, b.y1 - d.y, s, 8); continue; } }
    const deep = o.real === 'shell'; if (d.role === 'fs') { let m = null, bx = -1e9; for (const r of P.rec) { const sc = r.x + r.vx * .8 - Math.abs(r.y - d.y) * (deep ? 1.1 : .6); if (r.k !== 'rb' && sc > bx) { bx = sc; m = r; } } tx = Math.max(m.x + (deep ? 6.5 : 3.8), P.los + (deep ? 13 : 10)); ty = d.hy + (m.y - d.hy) * (deep ? .75 : .55); s = Math.max(s, hound(P, d, m)); move(P, d, tx - d.x, ty - d.y, s, 4); continue; }
    if (d.m >= 0) { const r = P.rec[d.m]; d.tr.push([r.x, r.y, r.vx, r.vy]); const lag = Math.round(clamp((o.call === 'deep' ? .45 : o.call === 'pass' ? .425 : .4) - (d.cv - r.v) / 160 - Math.max(lvl, r.x > P.los + CV.far ? CV.lv : -99) * .007, .1, .55) * 60), q = d.tr[Math.max(0, d.tr.length - 1 - lag)], cush = d.role === 'cb' ? (o.real === 'shell' ? 3.2 : o.real === 'box' ? .4 : 1.3) : 1; tx = q[0] + q[2] * lag / 60 * .8 + cush; ty = q[1] + q[3] * lag / 60 * .8 + (18 - q[1]) * .03; const beat = o.real === 'box' && r.x > P.los + KN.bx; if (!beat) tx = Math.max(tx, r.x + r.vx * .2 + 2.1 * KN.cb); if (P.t < .22) s *= .4; else if (beat) s *= KN.bs; else if (d.x < r.x + 1.6) s *= 1.12; if (d.qk && r.x > P.los + 6) s = Math.max(s, (5.7 + (d.qk - 50) * .032) * CV.run); s = Math.max(s, hound(P, d, r)); move(P, d, tx - d.x, ty - d.y, s, 7); }
  }
  const b = P.ball; if (b && P.phase === 'air') {
    b.t += DT; const k = Math.min(1, b.t / b.T), p = glide(b.T, k), bx = b.x, by = b.y; b.x = b.x0 + (b.x1 - b.x0) * p; b.y = b.y0 + (b.y1 - b.y0) * p; b.z = high(b.pk, k);
    const hard = o.hard ?? lvl, jump = hard >= 3; /* the level as chosen: lvl is eased, and with it nobody would jump or intercept */ if (jump && !b.tip && b.z > 2.3 && b.z < 4) for (const d of D) if (!d.free && !d.hop && !(d.stun > 0) && hyp(d.x - b.x, d.y - b.y) < 1.6) d.hop = P.t; // on Extreme they jump, so they reach higher balls
    if (b.t > .16 && k < .9 && b.z < (jump ? 3.05 : 2.7)) for (const d of D) if (!b.seen.has(d) && !d.free && hyp(d.x - b.x, d.y - b.y) < .85) { b.seen.add(d); const x = R(); const p = theft(P, d, hard); if (x < p) return pick(P, d, 'lane'); if (x < Math.max(.62, p + .24)) return tip(P, b); }
    // Any receiver the ball passes through can catch it on the way, once it is low enough.
    let got = 0; if (!b.tip && b.t > .07 && k < 1 && b.z < REACH) for (const r of P.rec) if (!b.seen.has(r) && passes(bx, by, b, r) < .6) { b.seen.add(r); P.tgt = r; P.air = hyp(b.x - b.x0, b.y - b.y0); got = 1; break; }
    if (k >= 1 || got) { const r = P.tgt, rd = r ? hyp(r.x - b.x, (r.y - b.y) * .7) : 99, d = near(D.filter(z => !z.free), b.x, b.y); if (got ? Math.max(b.x, r.x) > 110 : b.y1 < 0 || b.y1 > WIDE || b.x1 > 110) return finish(P, 'inc', { note: 'oob' });
      if (r && rd < clamp(CV.cr + (able(r) - 75) * .016, 1.1, 2) * (P.bad ? NX.bc : 1)) { const tight = tightOn(P, r), lob = b.type === 'sky' ? (r.ca - o.cover) / 150 : 0; let p = NX.ha + (r.ca - 73) * .0024 - Math.max(0, rd - .9) * .22 - tight * (NX.ti - (r.ca - 75) / 250 - lob) - (d.d < 3 ? clamp((o.los - 88) / 9, 0, 1) * NX.gl : 0) - deepD(P, r) - wxp(P, 'rain') * .06 - wxp(P, 'snow') * .025; if (b.tip) p *= .45; if (b.type === 'bul') p -= .04; else if (P.air < 9) p += .05; if (R() < clamp(p, .08, .985)) { if (rd > .7) { r.x = b.x; r.y = b.y; } P.ball = null; if (r.x >= GOAL) { P.car = r; return score(P); } carry(P, r, .12); return; }
        if (R() < tight * Math.max(.02, NX.p1 + (o.cover - r.v) / 400 + hard * .01 + forced(P) * NX.pf)) return pick(P, d.e, 'pick');
        if ((tight > .3 || d.d < NX.kd) && !b.tip) return tip(P, b);
        return finish(P, 'inc', { note: tight > .3 || d.d < NX.kd ? 'broken up' : 'dropped' }); }
      if (d.d < (P.bad ? NX.pr : 1.6) && R() < (NX.p2 + hard * .008 + forced(P) * NX.pb * (P.bad ? 1 : .3)) * (b.tip ? .35 : 1)) return pick(P, d.e, 'pick'); return finish(P, 'inc', { note: b.tip ? 'tipped' : rd < 4 ? 'reach' : 'off target' }); }
  }
  if (P.t > 14 && !P.car) finish(P, 'inc', { note: 'whistle' }); else if (P.t > 40) down(P, 'whistle');
}
// A touched ball pops up and stays alive for half a second. Everyone close runs to where it will come down.
function tip(P, b) { const l = hyp(b.x1 - b.x0, b.y1 - b.y0) || 1, x = b.x + (b.x1 - b.x0) / l * 1.1 + gauss(P.R) * .4, y = clamp(b.y + gauss(P.R) * 1.6, .5, WIDE - .5); P.ball = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0, T: .42, pk: 1.7, type: 'tip', tip: 1, x: b.x, y: b.y, z: 1.9, seen: new Set(P.D) }; P.mt = null; P.air = hyp(x - P.qb.x, y - P.qb.y); P.tgt = near(P.rec, x, y).e; for (const d of P.D) d.react = .1; }
// The chance that a defender in the lane keeps the ball: high when a bullet comes straight at his chest and he sees it, small when it only brushes his reach or he has not turned to it yet.
function theft(P, d, hard) {
  const b = P.ball, u = b.x1 - b.x0, v = (b.y1 - b.y0) * AR, l = hyp(u, v) || 1, off = Math.abs((d.x - b.x) * v - (d.y - b.y) * AR * u) / l, on = clamp((.5 - off) / .32, 0, 1), sees = b.t > d.react || hyp(d.vx, d.vy * AR) < 1.5 ? 1 : .5;
  return (b.type === 'bul' ? .1 + .56 * on : .08 + .2 * on) * sees + hard * .005;
}
function pick(P, d, note) { const b = P.ball; d.x = b.x; d.y = b.y; P.ball = null; P.pk = d; P.pt = 0; P.pn = note; P.phase = 'ret'; }
function runBack(P) { // the thief runs for the other end zone and everyone on offense chases him
  const p = P.pk, off = [...P.rec, ...P.ol, P.qb]; P.t += DT; P.pt += DT; const go = P.pt > .3, n = near(off.filter(e => !e.fell && e.x < p.x + 1), p.x, p.y), away = n.e && n.d < 5 ? (p.y >= n.e.y ? .5 : -.5) : 0;
  if (P.r0 === undefined) P.r0 = p.x; move(P, p, -1, go ? away + clamp((18 - p.y) * .04, -.3, .3) : 0, p.sp * (go ? .97 * (1 - RUN.ft * clamp((P.r0 - p.x - RUN.tr) / RUN.fz, 0, 1)) : .25), 7);
  for (const e of off) { if (e.fell) { if (P.t - e.ft > 1.8) e.fell = 0; continue; } const h = hyp(p.x - e.x, (p.y - e.y) * AR), lead = clamp(h / 9, 0, 1); move(P, e, p.x + p.vx * lead - e.x, p.y + p.vy * lead - e.y, e.sp || 4.4, 7);
    if (h < .95 && !(e.lost > P.t)) { if (P.pt < .5 || P.R() < .45) { e.fell = 1; e.ft = P.t; e.lost = P.t + 3; e.vx = e.vy = 0; } else { P.by = e; return finish(P, 'inc', { to: 2, spot: p.x, note: P.pn }); } } }
  for (const d of P.D) if (d !== p) { const e = near(off.filter(z => !z.fell), d.x, d.y); e.e && e.d < 5 ? move(P, d, e.e.x - d.x, e.e.y - d.y, d.sp * .9, 6) : move(P, d, p.x + 1.5 - d.x, p.y - d.y, d.sp, 6); }
  if (p.x < 1 || p.y < .2 || p.y > WIDE - .2 || P.pt > 5) finish(P, 'inc', { to: 2, spot: p.x, note: P.pn });
}
function score(P) { finish(P, P.o.call, { y: Math.ceil(100 - P.los), td: 1, who: P.car.k }); }
function near(a, x, y) { let e = null, d = 99; for (const q of a) { const h = hyp(q.x - x, q.y - y); if (h < d) { d = h; e = q; } } return { e, d }; }
const API = { QBR, HAND, canHand, canRun, takeOff, ballAt, RUN, KN, flat, glide, high, stand, ahead, kickReturn, rangeOf, WIDE, DT, SETS, TYPES, create, snap, handoff, step, throwTo, aim, risk, spec, act, maxRange, near, KN };
if (typeof module !== 'undefined') module.exports = API; else root.Play = API;
})(typeof self !== 'undefined' ? self : this);
