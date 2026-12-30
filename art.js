// All pixel art, drawn from text maps. Art.man(ctx, frame, x, y, kit, flip) and Art.face(player, bg).
(function () {
'use strict';
// Players stand 16 pixels tall and about 5 wide, facing right, so a running man is mostly legs. Letters: H helmet, T stripe, K shoes, S skin, M face mask, J jersey, P pants, D the stripe down the pants, C socks, B ball.
// r0-r2 is the sprint: shin tucked up behind, long stride, back foot kicked up. b0-b2 the same with the ball.
const F = {
  r0: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|.....JJJJ.......|.....JSJJ.......|.....JSSJ.......|.....JJSS.......|.....PDPP.......|.....PDPP.......|..CCSPPPP.......|.KCC...SS.......|.K.....CC.......|.......CC.......|.......KKK......',
  b0: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|.....JJJBB......|.....JSJBBB.....|.....JSSSBB.....|.....JJJJ.......|.....PDPP.......|.....PDPP.......|..CCSPPPP.......|.KCC...SS.......|.K.....CC.......|.......CC.......|.......KKK......',
  r1: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|.....JJJJS......|....SJJJJS......|...SSJJJ........|...S.JJJ........|.....PDPP.......|.....PDPPP......|....PPD.PPS.....|...SPP...CC.....|..CCS....CC.....|.KCC.....CC.....|.KK......KKK....',
  b1: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|.....JJJBB......|.....JSJBBB.....|.....JSSSBB.....|.....JJJJ.......|.....PDPP.......|.....PDPPP......|....PPD.PPS.....|...SPP...CC.....|..CCS....CC.....|.KCC.....CC.....|.KK......KKK....',
  r2: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|.....JJJJ.......|.....JSJJ.......|.....JSSJ.......|.....JJSS.......|.....PDPP.......|.....PDPPP......|.CCSPPP.PPS.....|KCCS.....CC.....|K........CC.....|.........CC.....|.........KKK....',
  b2: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|.....JJJBB......|.....JSJBBB.....|.....JSSSBB.....|.....JJJJ.......|.....PDPP.......|.....PDPPP......|.CCSPPP.PPS.....|KCCS.....CC.....|K........CC.....|.........CC.....|.........KKK....',
  st: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|....JJJJJ.......|....JSJJJ.......|....JSSJJ.......|....JJSJJ.......|.....PDPP.......|.....PDPP.......|.....PP.PP......|.....SS.SS......|.....CC.CC......|.....CC.CC......|.....KKKKKK.....',
  hold: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|....JJJBB.......|....JJSBBB......|....SSSSBB......|.....JJJB.......|.....PDPP.......|.....PDPP.......|.....PP.PP......|.....SS.SS......|.....CC.CC......|.....CC.CC......|.....KKKKKK.....',
  juke: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|.....JJJBB......|.....JSJBBB.....|.....JSSSBB.....|.....JJJJ.......|.....PDPP.......|....PPDPPP......|...PPP..PPP.....|...SS....SS.....|..CC.....CC.....|..CC.....CC.....|..KKK....KKK....',
  sg: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|....JJJSM.......|....JJJJJ.......|....JSJJJ.......|.....SSJJ.......|.....JSSSS......|.....PDPP.......|....PPDPPP......|...PPP..PPP.....|...SS....SS.....|..CC.....CC.....|..CC.....CC.....|..KKK....KKK....',
  thr: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSMSS.....|.....JJJSSSS....|....SJJJJ.......|....SJJJJ.......|.....JJJJ.......|.....PDPP.......|.....PDPPP......|....PPD.PPS.....|...SPP...CC.....|..CCS....CC.....|.KCC.....CC.....|.KK......KKK....',
  give: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|.....JJJJ.......|.....JSSSSBB....|.....JJJSBBB....|.....JJJJBB.....|.....PDPP.......|....PPDPPP......|...PPP..PPP.....|...SS....SS.....|..CC.....CC.....|..CC.....CC.....|..KKK....KKK....',
  aim: '......HHH.......|.BB..HTHHH......|.BBB.HHSS.......|..SS.HHSSM......|...SSJJSM.......|....SJJJJSSSS...|.....JJJJ.......|.....JJJJ.......|.....JJJJ.......|.....PDPP.......|....PPDPPP......|...PPP..PPP.....|...SS....SS.....|..CC.....CC.....|..CC.....CC.....|..KKK....KKK....',
  rdy: '.......HHH......|......HTHHH.....|......HHSS......|......HHSSM.....|.....JJJSM......|....JJJJJ.......|....JJSSJ.......|....JJSSJ.......|....JJJSSS......|....PDPPSS......|....PDPPP.......|....PD.PPP......|....SS..SS......|....CC..CC......|....CC..CC......|....KKK.KKK.....',
  cat: '......HHH.......|.....HTHHH.SS...|.....HHSS.SS....|.....HHSSSS.....|.....JJSSS......|.....JJJSS......|.....JJJJ.......|.....JJJJ.......|.....JJJJ.......|.....PDPP.......|.....PDPPP......|....PPD.PPS.....|...SPP...CC.....|..CCS....CC.....|.KCC.....CC.....|.KK......KKK....',
  catch: '......HHH.......|.....HTHHH.SS...|.....HHSS.SS....|.....HHSSSS.....|.....JJSSS......|.....JJJSS......|.....JJJJ.......|.....JJJJ.......|.....JJJJ.......|.....PDPP.......|.....PDPP.......|.....PP.PP......|.....SS.SS......|.....CC.CC......|.....CC.CC......|.....KKKKKK.....',
  // the kicker's leg swing
  k1: '.....HHH........|....HTHHH.......|....HHSS........|....HHSSM.......|.S..JJSM........|..SSJJJJ........|....JJJJ........|....JJJJ........|.....JJJJ.......|.....PDPP.......|......PDPP......|......PPPPP.....|......SS.SSS....|......CC..CCC...|......CC...KK...|......KKK.......',
  k2: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|....JJJJJSS.....|..SSJJJJ........|..S.JJJJ........|....JJJJ.....K..|....PDPPPPSSCK..|....PDPPPPSCCK..|.....PP.........|.....SS.........|.....CC.........|.....CC.........|.....KKK........',
  k3: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM....K..|....JJJJSSSSCK..|....JJJJ..SCC...|....JJJJ.PSS....|....JJJJPP......|....PDPPP.......|....PDPP........|.....PP.........|.....SS.........|.....CC.........|.....CC.........|.....KKK........',
  k4: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|....JJJJSS......|....JJJJ.SS.....|....JJJJ........|....JJJJ........|....PDPP........|....PDPPP.......|.....PP.PPS..K..|.....SS...SCCK..|.....CC.........|.....CC.........|.....KKK........',
  cheer: '...S..HHH..S....|...S.HTHHH.S....|...S.HHSS..S....|...SSHHSSMSS....|....SJJSJS......|.....JJJJ.......|.....JJJJ.......|.....JJJJ.......|.....JJJJ.......|.....PDPP.......|.....PDPP.......|.....PP.PP......|.....SS.SS......|.....CC.CC......|.....CC.CC......|.....KKKKKK.....',
  hop: '...S..HHH..S....|...S.HTHHH.S....|...S.HHSS..S....|...SSHHSSMSS....|....SJJSJS......|.....JJJJ.......|.....JJJJ.......|.....JJJJ.......|.....JJJJ.......|.....PDPP.......|.....PDPP.......|..CCSPPPP.......|.KCC...SS.......|.K.....CC.......|.......CC.......|.......KKK......',
  blk: '.......HHH......|......HTHHH.....|......HHSS......|.....JHHSSM.....|....JJJJMSS.....|....JJJSSSSS....|....JJJJSS......|....JJJJ........|....PDPP........|....PDPPP.......|...PPDPPP.......|..PPP..PP.......|..SS...SS.......|.CC....CC.......|.CC....CC.......|.KK....KKK......',
  blk2: '.......HHH......|......HTHHH.....|......HHSS......|.....JHHSSM.....|....JJJJMSS.....|....JJJSSSSS....|....JJJJSS......|....JJJJ........|....PDPP........|...PPDPPP.......|..PPPDPPPP......|..PP....PP......|..SS....SS......|..CC....CC......|..KKK...KKK.....',
  set: '.........HHH....|...JJJJJHTHHH...|..PJJJJJHHSS....|..PDJJJJHHSSM...|..PDPJJJJ.M.....|..PDPJJSS.......|..SS..SS........|..SC...SS.......|..CC....SS......|..CC.....S......|..KKK....S......',
  dv: '..........HHH...|.........HTHHH..|.......JJHHSS...|......JJJHSSMS..|....JJJJJSSSSS..|..PPDJJ.........|KCSPP...........|KC..............',
  tkl: '..K......HHH....|..KC....HTHHH...|...CSPPJHHSSMSS.|KCCSPDPJJJSSSSS.|K....PPJJJ......',
  drg: '......HHH.......|.....HTHHH......|.....HHSS.......|.....HHSSM......|.....JJSM.......|....JJJBB.......|....JSSBBB......|....JJSSB.......|....PDPP........|....PDPPP.......|.....PPPP.......|......SCC.......|.....CC.KK......|.....KKK........',
  lie: '..........HHH...|..K.PPJJJHTHHH..|KCCPDPJJJHHSS...|KCCSPPJSSSSSM...|......JJ.S......',
  lieb: '..........HHH...|..K.PPJJJHTHHH..|KCCPDPJJJHHSS...|KCCSPPJSSBBSM...|......JJ.BB.....',
  dive: '..........HHH...|..KC...JJHTHHH..|.KCCPPJJJHHSSM..|...CPDPJJSSSBB..|.....PP..SSBBB..',
  kneel: '........HHH.....|.......HTHHH....|.......HHSS.....|......JHHSSM....|.....JJJJSM.....|....JJJJJSS.....|....JJJJ.SS.....|...PDPPP..S.....|...PDPSS..S.....|.KCCSS....S.....'
}; for (const k in F) F[k] = F[k].split('|');
const SK = ['#f0b98a', '#c98a5a', '#8a5432', '#5f3a24'], HR = ['#2a1a10', '#111111', '#6b3f1c', '#c89a3c', '#a5522a'];
const cache = new Map();
function sheet(fr, kit, glow) {
  const key = fr + kit.h + kit.t + kit.j + kit.p + kit.s + kit.d + (glow || ''); let c = cache.get(key); if (c) return c; const m = F[fr], w = m[0].length + 2; c = document.createElement('canvas'); c.width = w * 2; c.height = m.length + 2; const g = c.getContext('2d'), pal = { H: kit.h, T: kit.t, J: kit.j, P: kit.p, C: kit.c || '#f1f1f1', D: kit.d || '#141414', S: SK[kit.s], M: '#b9bec4', K: '#141414', B: '#5e2611' };
  const at = (x, y) => m[y] && m[y][x] && m[y][x] !== '.', dot = (x, y, k) => { g.fillStyle = k; g.fillRect(x + 1, y + 1, 1, 1); g.fillRect(2 * w - 2 - x, y + 1, 1, 1); };
  if (glow) for (let y = -1; y <= m.length; y++) for (let x = -1; x < w - 1; x++) if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) dot(x, y, glow);
  m.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const k = pal[r[x]]; if (!k) continue; dot(x, y, k); if ('JP'.includes(r[x]) && !at(x - 1, y)) dot(x, y, '#00000030'); } }); if (cache.size > 900) cache.clear(); cache.set(key, c); return c;
}
// One sprite pixel is one pixel of whatever g is scaled to. x, y is the spot between the feet.
// The head dips when the legs pass each other, and a man with the ball runs lower and leaning in.
// c0-c2: the sprint with both hands out for the ball.
for (let i = 0; i < 3; i++) F['c' + i] = [...F.cat.slice(0, 9), ...F['r' + i].slice(9)];
for (const k of ['r0', 'c0', 'b0', 'b1', 'b2']) { const a = F[k]; a.splice(8, 1); if (k === 'b0') a.splice(8, 1); if (k[0] === 'b') for (let i = 0; i < 4; i++) a[i] = '.' + a[i].slice(0, -1); }
function man(g, fr, x, y, kit, flip, glow) { const c = sheet(fr, kit, glow), w = c.width / 2, h = c.height; x = Math.round(x - w / 2); y = Math.round(y); const lo = F[fr].length < 9 ? 2 : 4; g.fillStyle = '#0000002e'; g.fillRect(x + lo, y - 1, w - lo * 2, 2); g.fillRect(x + lo + 1, y + 1, w - lo * 2 - 2, 1); g.drawImage(c, flip ? w : 0, 0, w, h, x, y - h + 1, w, h); }
const kitOf = (t, home) => { const lum = h => parseInt(h.substr(1, 2), 16) * .3 + parseInt(h.substr(3, 2), 16) * .59 + parseInt(h.substr(5, 2), 16) * .11; return home ? { h: t.a, t: t.b, j: t.a, p: lum(t.b) > 90 ? t.b : '#e8e8e8', c: '#f1f1f1', d: lum(t.a) < 60 ? '#5a6070' : t.a, s: 0 } : { h: lum(t.a) > 215 ? t.b : t.a, t: '#ffffff', j: '#f4f4f4', p: '#f4f4f4', c: t.a, d: t.a, s: 0 }; };

// Sideline: crowd, cheerleaders, band, cameras, coaches. One long strip that scrolls with the field.
// The stands and the sideline, painted once and fixed to the field: x 0 is 16 yards behind the left goal line, ten pixels to the yard.
// up: the second drawing, with arms and pom-poms raised, for when the crowd goes off.
const folk = R => (x, y, o) => { // one person on the sideline, 8 wide and 15 tall
  const { hr = '#2a1a10', sk = SK[0], top = '#8a1420', leg = '#2c3350', cap = 0, arm = 0, sit = 0, up = 0, shoe = '#16181f' } = o; if (!sit) R('#00000030', x - 1, y + 13, 9, 2);
  R(cap || hr, x + 2, y, 4, cap ? 2 : 1); if (!cap) R(hr, x + 2, y + 1, 1, 2); R(sk, x + 3, y + (cap ? 2 : 1), 3, cap ? 2 : 3); if (cap) R(cap, x + 1, y + 1, 5, 1); R(hr, x + 2, y + 2, 1, 1); R(top, x + 1, y + 4, 6, 2); R(top, x + 2, y + 6, 4, 3); R('#00000026', x + 2, y + 6, 1, 3);
  if (up) { R(arm || sk, x, y, 1, 5); R(arm || sk, x + 7, y, 1, 5); } else { R(arm || top, x, y + 5, 1, 2); R(arm || top, x + 7, y + 5, 1, 2); R(sk, x, y + 7, 1, 2); R(sk, x + 7, y + 7, 1, 2); }
  if (sit) { R(leg, x + 1, y + 9, 6, 1); R(sk, x + 1, y + 10, 2, 1); R(sk, x + 5, y + 10, 2, 1); R(shoe, x + 1, y + 11, 2, 1); R(shoe, x + 5, y + 11, 2, 1); } else { R(leg, x + 2, y + 9, 4, 1); R(leg, x + 2, y + 10, 2, 3); R(leg, x + 5, y + 10, 2, 3); R(shoe, x + 1, y + 13, 3, 1); R(shoe, x + 5, y + 13, 3, 1); }
};
const lens = (R, F, x, y, c, sk, low) => { F(x, y, { cap: c, sk, top: '#c8343c', arm: '#2c3350', leg: '#59627a' }); R('#16181f', x + 1, y + 4, 5, 3); R('#8d9ab8', x + 3, y + 5, 2, 1); if (low) { R('#16181f', x + 3, y + 7, 1, 6); R('#16181f', x + 1, y + 11, 1, 2); R('#16181f', x + 6, y + 11, 1, 2); } };
const cone = (R, x, y) => { R('#00000030', x - 1, y + 5, 9, 1); R('#e8413c', x, y, 3, 5); R('#f07a20', x + 2, y, 3, 5); R('#f07a20', x + 5, y + 2, 1, 3); R('#f07a20', x + 6, y + 4, 1, 1); R('#16181f', x + 2, y + 2, 3, 1); };
// The cheerleaders are drawn live. squad: where all twenty stand, x in field pixels, y on the screen. lead: one of them. pose: 0 standing, 1 low, 2 jumping, 3 poms at the chest.
const squad = a => { const l = []; for (const e of [0, 1]) { for (let i = 0; i < 5; i++) l.push([e ? 660 + 502 + i * 15 : 660 - 513 - i * 15, 6.4 + (i % 2 ? 35 : 39) / 1.25, a, i % 2 ? '#a9b4cc' : '#e8ecf4', ['#6b3f1c', '#f6dc5a', '#16181f'][i % 3]]); for (let i = 0; i < 5; i++) l.push([(e ? 1160 : 60) + 16 + i * 15, 48 + (176 + (i % 2 ? 11 : 15)) / 1.25, a, '#a9b4cc', ['#6b3f1c', '#16181f', '#f6dc5a'][i % 3]]); } return l; };
const leads = new Map(); function lead(top, k, hr, i, pose) {
  const key = [top, k, hr, i % 4, pose].join(); if (leads.has(key)) return leads.get(key); const c = document.createElement('canvas'); c.width = 18; c.height = 26; const g = c.getContext('2d'), R = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, F = folk(R), sk = SK[i % 4], o = { hr, sk, top, leg: '#f1f1f1', shoe: '#f1f1f1', arm: sk }, P = (x, y) => { R(k, x, y, 3, 3); R('#ffffff80', x, y, 1, 1); }, x = 5, y = 6;
  if (pose === 1) { F(x, y + 2, { ...o, sit: 1 }); P(x - 2, y + 11); P(x + 7, y + 11); }
  else if (pose === 2) { R('#00000030', x, y + 13, 8, 2); F(x, y - 3, { ...o, sit: 1 }); g.clearRect(x, y + 7, 9, 2); R(sk, x + 4, y + 7, 2, 3); R('#f1f1f1', x + 4, y + 10, 3, 1); R(sk, x, y + 7, 3, 2); R('#f1f1f1', x - 2, y + 6, 2, 2); R(sk, x + 6, y - 2, 1, 4); P(x + 6, y - 5); R(sk, x - 2, y + 1, 2, 1); P(x - 5, y); }
  else { F(x, y, o); R(sk, x + 2, y + 11, 2, 2); R(sk, x + 5, y + 11, 2, 2); if (pose) { P(x, y + 4); P(x + 5, y + 4); } else { P(x - 2, y + 7); P(x + 7, y + 7); } }
  leads.set(key, c); return c;
}
function strip(a, b, up) {
  const c = document.createElement('canvas'), N = 1320; c.width = N; c.height = 54; const g = c.getContext('2d'), R = (k, x, y, W, h) => { g.fillStyle = k; g.fillRect(x, y, W, h); }, F = folk(R); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647, n = m => Math.floor(r() * m), p = l => l[n(l.length)];
  const lum = h => parseInt(h.substr(1, 2), 16) * .3 + parseInt(h.substr(3, 2), 16) * .59 + parseInt(h.substr(5, 2), 16) * .11, alt = lum(a) > 200 ? b : '#f4f4f4';
  R('#39426a', 0, 0, N, 24); for (const y of [3, 10, 17]) R('#2b3352', 0, y - 1, N, 1);
  for (const [j, y] of [3, 10, 17].entries()) for (let x = j % 2 ? 3 : -1; x < N; x += 8 + (n(9) === 0)) { const fr = r(), sk = p(SK), t = p([a, a, a, a, a, alt, alt, alt, b]), hr = p(HR), wave = r() < (up ? .55 : .1), foam = r() < .05; if ((x + 40) % 137 < 11 || fr > .95) continue; R(hr, x + 2, y, 3, 1); R(sk, x + 2, y + 1, 3, 2); R(hr, x + 2, y + 1, 1, 1); R(t, x + 1, y + 3, 5, 4); R(t, x, y + 4, 7, 2); R(sk, x + 3, y + 3, 1, 1); if (wave) { R(sk, x, y, 1, 4); R(sk, x + 6, y, 1, 4); if (foam) R('#f6a02c', x - 1, y - 2, 3, 3); } else { R(sk, x, y + 5, 1, 2); R(sk, x + 6, y + 5, 1, 2); } }
  for (let x = 97; x < N; x += 137) for (let y = 3; y < 24; y += 3) R('#8d9ab8', x + 1, y, 7, 1);
  R('#8d9ab8', 0, 24, N, 2); R('#262d49', 0, 26, N, 5); R('#2f5a30', 0, 31, N, 1); R('#4f9022', 0, 32, N, 22); for (let i = 0; i < 1500; i++) R(p(['#45801e90', '#58a02a90', '#54702060']), n(N), 32 + n(22), 2, 1);
  for (let x = 0; x < N; x += 14) R('#c9b81e', x, 47, 9, 1); for (let x = 0; x < N; x += 7) if (x < 500 || x > 820) R('#e4efda', x, 51, 5, 1);
  const M = 660, sk = () => p(SK), hr = () => p(['#2a1a10', '#16181f', '#6b3f1c', '#d8b04a']), helm = (x, y) => { R('#f4f4f4', x, y, 5, 3); R(a, x + 1, y, 1, 3); R('#8d9ab8', x + 4, y + 2, 2, 1); };
  // Around midfield: cooling fans, benches, the drinks table, helmet racks and the team waiting to go in.
  for (const d of [-68, -38, 38, 68]) { const x = M + d; R('#59648c', x - 3, 25, 7, 9); R('#59648c', x - 4, 26, 9, 7); R('#a9b4cc', x - 3, 27, 7, 5); R('#262d49', x, 25, 1, 9); R('#262d49', x - 4, 29, 9, 1); R('#8d9ab8', x - 1, 28, 3, 3); R('#59648c', x, 34, 1, 4); }
  for (const d of [-88, 28]) { R('#59648c', M + d, 39, 60, 4); R('#8d9ab8', M + d, 39, 60, 1); for (let i = 0; i < 6; i++) F(M + d + 2 + i * 10, 34, { hr: hr(), sk: sk(), top: a, leg: '#f4f4f4', sit: 1 }); }
  R('#ffffff', M - 13, 33, 26, 1); R('#ef6a1c', M - 12, 34, 24, 8); R('#d85512', M - 12, 40, 24, 2); for (const [x, w] of [[-7, 2], [-4, 1], [-2, 2], [1, 1], [3, 3]]) R('#ffffff', M + x, 36, w, 3); for (const x of [-11, 7]) { R('#ffffff', M + x - 1, 26, 6, 1); R('#ef6a1c', M + x, 27, 4, 6); R('#ffffff', M + x + 1, 29, 2, 2); } for (const x of [-4, -1, 2]) R('#ffffff', M + x, 32, 2, 1); for (const x of [-18, 14]) { R('#ffffff', M + x, 41, 6, 1); R('#ef6a1c', M + x + 1, 42, 4, 3); } R('#3b4460', M + 21, 35, 7, 8); R('#59648c', M + 20, 35, 9, 1);
  for (const q of [-1, 1]) { const x = q < 0 ? M - 142 : M + 98; R('#0f5a9c', x, 33, 46, 11); R('#1e9be0', x + 1, 34, 44, 4); for (const w of [4, 9, 13, 26, 31, 36]) R('#ffffff', x + w, 35, 3, 2); R('#16243c', x + 2, 39, 42, 4); R('#ffffff', x, 43, 46, 1); for (let i = 0; i < 7; i++) helm(x + 2 + i * 6, 28); const u = q < 0 ? M - 158 : M + 148; R('#1e9be0', u, 34, 12, 6); R('#ffffff', u + 2, 36, 7, 1); R('#ffffff', u + 5, 38, 4, 1); R('#59648c', u + 1, 40, 10, 1); R('#262d49', u + 1, 41, 2, 2); R('#262d49', u + 9, 41, 2, 2);
    for (const [i, d] of [22, 36, 50, 62, 76, 90, 102, 112, 124, 135].entries()) { const X = M + q * d - 4, player = [0, 3, 4, 6, 7, 8].includes(i), h = player && r() < .35; if (player) { F(X, 39, { hr: hr(), sk: sk(), top: a, leg: '#f4f4f4', shoe: i % 2 ? '#f4f4f4' : '#16181f', up: up && r() < .6 }); if (h) { R('#f4f4f4', X + 1, 38, 6, 3); R(a, X + 3, 38, 1, 3); } else R('#f4f4f4', X + (q > 0 ? 7 : -3), 47, 4, 3); } else { F(X, 39, { hr: hr(), sk: sk(), top: i % 2 ? a : '#aab4c8', cap: i === 5 ? a : 0, up: up && r() < .3 }); R('#ffffff', X + 7, 45, 3, 3); } }
    for (const d of [15, 27, 31]) { R('#5e2611', M + q * d - 2, 46 + d % 3, 5, 3); R('#7a3a1c', M + q * d - 1, 45 + d % 3, 3, 1); } }
  // Out toward each goal line: camera crews, staff, the band, cheerleaders and the big screen.
  for (const q of [-1, 1]) { const at = (d, w = 8) => q < 0 ? M - d - w : M + d, y = 35; R('#ffffff', at(166), 38, 5, 1); R('#ef6a1c', at(166), 39, 4, 3); R('#5e2611', at(174), 38, 5, 2); F(at(180), y, { sk: SK[0], hr: '#59627a', top: '#59627a', arm: '#a9b4cc' }); cone(R, at(195), 42); cone(R, at(295), 42); cone(R, at(395), 42);
    { const x = at(208); F(x, y, { cap: '#1c5a9c', sk: SK[0], top: '#1c5a9c', leg: '#a9b4cc' }); R('#16181f', x + (q < 0 ? 4 : -4), y + 2, 9, 3); R('#e8413c', x + (q < 0 ? 5 : 2), y + 3, 2, 1); R('#16181f', x + (q < 0 ? 11 : -3), y + 5, 1, 9); } { const x = at(224); F(x, y, { hr: '#f6dc5a', sk: SK[0], top: q < 0 ? '#f07a9c' : '#1ec8e0', leg: q < 0 ? '#f07a9c' : '#1ec8e0' }); R('#f6dc5a', x + 1, y + 1, 1, 5); R('#16181f', x + 7, y + 4, 1, 3); }
    { const x = at(241); F(x, y, { cap: '#2c3350', sk: SK[1], top: '#c8343c', arm: '#59627a' }); for (const [i, j, w, h] of [[8, 5, 4, 1], [8, 10, 4, 1], [7, 6, 1, 4], [12, 6, 1, 4]]) R('#c9d2e2', x + i, y + j, w, h); } lens(R, F, at(256), y, '#2c3350', SK[1]); for (const [i, d] of [272, 281].entries()) F(at(d), y + 2, { hr: hr(), sk: sk(), top: a, up: up && i });
    for (const [i, d] of [307, 319, 328, 337, 349].entries()) lens(R, F, at(d), y + (i % 4 ? 2 : -1), i % 2 ? '#1e9be0' : '#2c3350', sk(), 1); lens(R, F, at(366), y, '#2c3350', SK[0]); if (q > 0) { for (const d of [380, 391]) F(at(d), y, { hr: hr(), sk: sk(), top: a }); for (const d of [408, 417]) { F(at(d), y, { cap: '#2c3350', sk: sk(), top: '#d6f04a', arm: '#d6f04a' }); R('#2c3350', at(d) + 2, y + 6, 4, 1); } } else { for (let i = 0; i < 8; i++) { const x = at(404 + i * 7); F(x, y - 1 + i % 2 * 2, { hr: '#16181f', sk: sk(), top: a, leg: '#1c1f2c', shoe: '#f4f4f4' }); R('#1c1f2c', x + 2, y - 4 + i % 2 * 2, 4, 3); R('#ffffff', x + 3, y - 6 + i % 2 * 2, 1, 2); R('#e4c14a', x + 3, y + 5, 4, 2); } const x = at(393); R('#a9b4cc', x, y - 3, 9, 8); R('#262d49', x + 2, y - 1, 5, 4); F(x, y + 1, { sk: sk(), top: a, leg: '#1c1f2c' }); }
    { const x = at(580, 25); R('#59648c', x, 33, 25, 12); R('#1c2136', x + 1, 34, 23, 10); g.fillStyle = '#c9d2e2'; g.font = '6px RB,PS,monospace'; g.fillText('SDtv', x + 3, 42); } for (const d of [613, 626]) F(at(d), 34, { cap: '#1e9be0', sk: sk(), top: '#262d49', leg: '#262d49' }); }
  return c;
}
// Behind each end zone and along the near side, painted onto the grass. q: draws a rectangle, fx: yard to x.
function fringe(q, fx, top, h, a) {
  const F = folk(q); for (const e of [0, 1]) { const x = e ? fx(110) + 19 : fx(-10) - 27, v = e ? 1 : -1; for (let i = 0; i < 11; i++) { const y = top + 8 + i * 15, z = i * 7 % 4; if (i % 5 === 2) { F(x + v * 9, y, { cap: '#2c3350', sk: SK[i % 4], top: '#d6f04a', arm: '#d6f04a' }); q('#2c3350', x + v * 9 + 2, y + 6, 4, 1); } else { F(x, y, { cap: ['#2c3350', '#1c5a9c', '#16181f', '#2c3350'][z], sk: SK[z], top: ['#c8343c', '#1c5a9c', '#262d49', '#c8343c'][z], arm: '#2c3350', leg: '#262d49' }); q('#16181f', x + (e ? -3 : 5), y + 4, 6, 3); } }
    const cx = e ? fx(110) + 13 : fx(-10) - 27; q('#262d49', cx, top - 1, 15, 4); q('#16181f', cx + 1, top + 3, 3, 2); q('#16181f', cx + 10, top + 3, 3, 2); for (let i = 0; i < 6; i++) q('#3b4460', cx + 4 + (e ? i : -i + 6), top - 2 - i, 3, 2);
  }
}
// The chain crew: a referee and an orange marker standing on the line.
let gang = null; function chain() {
  if (gang) return gang; gang = [0, 1].map(v => { const c = document.createElement('canvas'); c.width = 20; c.height = 24; const g = c.getContext('2d'), R = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, F = folk(R), m = v ? 12 : 4, x = v ? 0 : 10; F(x, 8, { cap: '#1c3f7c', sk: SK[v], top: '#f2d43c', arm: SK[v] }); R('#16181f', x + 3, 12, 1, 5); R('#16181f', x + 5, 12, 1, 5);
    R('#e8413c', m - 2, 0, 5, 7); R('#16181f', m - 1, 2, 3, 3); R('#e8413c', m, 3, 1, 1); R('#ef6a1c', m - 2, 7, 5, 9); R('#16181f', m - 2, 8, 5, 1); R('#ffffff', m - 2, 10, 5, 2); R('#e8413c', m - 1, 16, 3, 5); R('#ffffff', m, 18, 1, 2); R('#16181f', m, 21, 1, 3); return c; }); return gang;
}
// Portraits for the player cards: head, shoulders and arms on a 28 x 33 grid. suit: 0 jersey, 1 suit and tie, 2 coach in long sleeves.
const faces = new Map(), HAIR = ['short', 'buzz', 'bald', 'curls', 'long', 'side', 'cap', 'locs', 'flat', 'band'];
function face(id, jersey, trim, suit) {
  const key = [id, jersey, trim, suit].join(); if (faces.has(key)) return faces.get(key); let s = (id + 3) * 7919 % 2147483647; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); r();
  const p = l => l[Math.floor(r() * l.length)], c = document.createElement('canvas'); c.width = 28; c.height = 33; const g = c.getContext('2d'), R = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, two = (k, x, y, w, h) => { R(k, x, y, w, h); R(k, 28 - x - w, y, w, h); };
  const si = Math.floor(r() * 4), sk = SK[si], hr = si > 1 ? p(HR.slice(0, 2)) : p(HR), st = p(HAIR), dk = ['#d39a6c', '#a87245', '#6d3f24', '#48291a'][si], J = suit === 1 ? '#1f2440' : jersey, sh = suit === 1 ? '#151930' : '#00000026';
  // arms
  if (suit) { two(J, 3, 20, 4, 5); two(J, 2, 24, 4, 5); if (suit === 1) two('#f4f4f4', 2, 28, 3, 1); else { two('#f2f2f2', 3, 21, 4, 4); two('#f2f2f2', 2, 24, 4, 5); two('#c9ccd3', 5, 22, 1, 6); } } else { two(sk, 3, 20, 4, 5); two(sk, 2, 24, 4, 5); two(dk, 6, 21, 1, 4); two(dk, 5, 25, 1, 3); }
  two(sk, 1, 29, 4, 2); two(sk, 2, 31, 3, 1); two(dk, 4, 30, 1, 1); two(dk, 2, 31, 1, 1);
  // neck and body
  R(sk, 11, 14, 6, 4); R(dk, 11, 15, 6, 1); R(J, 7, 18, 14, 15); two(J, 5, 16, 5, 1); two(J, 4, 17, 6, 1); two(J, 3, 18, 6, 2); two(J, 4, 20, 4, 1); R(J, 8, 17, 4, 1); R(J, 16, 17, 4, 1); two(sh, 7, 22, 1, 9);
  if (suit === 1) { R('#f4f4f4', 11, 17, 6, 3); R('#f4f4f4', 12, 20, 4, 4); R(trim, 13, 18, 2, 9); two('#10132a', 10, 19, 1, 8); R('#10132a', 13, 27, 1, 6); }
  else { R(sk, 11, 17, 6, 1); R(sk, 12, 18, 4, 1); R(sk, 13, 19, 2, 1); if (suit === 2) { R('#8f949c', 8, 31, 12, 2); } else { two(trim, 3, 19, 4, 1); two(trim, 10, 17, 1, 1); two(trim, 11, 18, 1, 1); R(trim, 12, 19, 1, 1); R(trim, 15, 19, 1, 1); R(trim, 8, 32, 12, 1); } }
  // head
  R(sk, 9, 3, 10, 9); R(sk, 10, 12, 8, 2); R(sk, 11, 14, 6, 1); two(sk, 8, 7, 1, 3); two(dk, 8, 9, 1, 1); R(dk, 17, 5, 1, 7); R(dk, 11, 13, 1, 1); R(dk, 16, 12, 1, 1);
  R('#ffffff', 11, 7, 2, 1); R('#ffffff', 15, 7, 2, 1); const eye = si < 2 ? p(['#3a62d8', '#5b3a1e', '#2f7a4a']) : '#1a0f08'; R(eye, 12, 7, 1, 1); R(eye, 15, 7, 1, 1); const brow = r(), bc = si > 1 ? '#130b06' : hr; if (brow < .4) { R(bc, 11, 6, 2, 1); R(bc, 15, 6, 2, 1); } else if (brow < .7) { R(bc, 10, 5, 2, 1); R(bc, 12, 6, 1, 1); R(bc, 15, 6, 1, 1); R(bc, 16, 5, 2, 1); } else { R(bc, 10, 6, 3, 1); R(bc, 15, 6, 3, 1); }
  R(dk, 14, 7, 1, 3); R(dk, 13, 10, 1, 1); R(dk, 15, 10, 1, 1); const m = r(); R('#d07a92', 12, 12, 4, 1); if (m < .2) R('#ffffff', 13, 12, 2, 1); else if (m < .4) R('#d07a92', 16, 11, 1, 1);
  const b = r(); if (b < .22) { two(hr, 9, 9, 1, 3); R(hr, 10, 11, 2, 3); R(hr, 16, 11, 2, 3); R(hr, 11, 13, 6, 2); R(hr, 12, 11, 4, 1); } else if (b < .36) { R(hr, 12, 14, 4, 1); R(hr, 12, 11, 4, 1); } else if (b < .5) R(hr, 13, 13, 2, 2);
  // hair
  if (st !== 'bald' && st !== 'cap') { const lo = '#ffffff22'; R(hr, 9, 2, 10, 2); two(hr, 9, 4, 1, 2); if (st !== 'buzz') { R(hr, 10, 0, 7, 2); R(hr, 9, 1, 10, 3); two(hr, 8, 3, 1, 4); R(lo, 11, 1, 3, 1); R(lo, 14, 2, 3, 1); } if (st === 'curls') { R(hr, 8, 0, 12, 4); two(hr, 7, 2, 1, 5); two(hr, 8, 4, 2, 2); } if (st === 'long') { two(hr, 7, 3, 2, 12); R(hr, 9, 1, 10, 3); } if (st === 'side') { R(hr, 14, 3, 5, 2); R(sk, 9, 4, 4, 1); } if (st === 'locs') { two(hr, 7, 3, 1, 11); two(hr, 9, 4, 1, 3); two(hr, 8, 7, 1, 5); } if (st === 'flat') { R(hr, 9, 0, 10, 4); } if (st === 'band') { R(suit ? hr : trim, 9, 4, 10, 1); } }
  if (st === 'cap') { const k = suit === 1 ? hr : suit === 2 ? '#2b2f3a' : '#16181f'; R(k, 10, 0, 8, 1); R(k, 9, 1, 10, 4); two(k, 8, 3, 1, 3); if (suit !== 1) R('#ffffff30', 10, 2, 8, 1); } if (st === 'bald') R('#ffffff30', 11, 3, 3, 1);
  const u = c.toDataURL(); if (faces.size > 400) faces.clear(); faces.set(key, u); return u;
}
// Bowl emblems, drawn for this game: a 21-pixel badge with an 11 by 11 picture in the bowl's colours.
const IC = {
  rose: '...RRRRR...|..RrrrrrR..|.RrRRRRrRR.|.RrRrrRrRR.|.RrRRrRrRR.|.RRrrrrRRR.|..RRRRRRR..|...RRRRR...|.GG..G..GG.|..GGGGGGG..|.....G.....',
  fleur: '.....Y.....|....YYY....|....YYY....|.YY.YYY.YY.|YYYYYYYYYYY|YY.YYYYY.YY|Y..YYYYY..Y|...YYYYY...|..YYYYYYY..|....YYY....|...YY.YY...',
  orange: '.....GGG...|....G.GG...|...OOOOO...|..OOWOOOO..|.OOWOOOOOO.|.OWOOOOOOO.|.OOOOOOOOO.|.OOOOOOOOO.|..OOOOOOO..|...OOOOO...|...........',
  cotton: '...WWWW....|..WWWWWWW..|.WWWsWWWWW.|.WWWWWWWWW.|WWWWWWWsWWW|WWsWWWWWWWW|.WWWWWsWWW.|..bWWWWWb..|...bbWbb...|....bbb....|.....b.....',
  peach: '......GGG..|.....bGG...|..OOObOOO..|.OOOOoOOOO.|OOWOOoOOOOO|OOOOOoOOOOO|OOOOOoOOOOO|.OOOOoOOOO.|.OOOOoOOOO.|..OOOoOOO..|....OOO....',
  sun: '.....Y.....|.Y...Y...Y.|..Y.YYY.Y..|...YYYYY...|..YYYYYYY..|YYYYYYYYYYY|..YYYYYYY..|...YYYYY...|..Y.YYY.Y..|.Y...Y...Y.|.....Y.....',
  citrus: '...YYYYY...|..YWWWWWY..|.YWYYWYYWY.|YWYYYWYYYWY|YWYYYWYYYWY|YWWWWWWWWWY|YWYYYWYYYWY|YWYYYWYYYWY|.YWYYWYYWY.|..YWWWWWY..|...YYYYY...',
  mission: '....SSS....|...SSSSS...|..SSSSSSS..|.SSSSSSSSS.|.SsSSSSSsS.|.SSSSSSSSS.|.SsSSbSSsS.|.SSSbbbSSS.|.SSSbbbSSS.|.SSSbbbSSS.|SSSSbbbSSSS',
  pastry: '...........|.bbbbbbbbb.|bWWWWWWWWWb|bWRWWBWWYWb|bWWWWWWWWWb|bWYWWRWWBWb|bWWWWWWWWWb|bWBWWYWWRWb|bWWWWWWWWWb|.bbbbbbbbb.|...........',
  gator: '...........|.GG........|GWGG.......|GGGGGGGGG..|WGWGWGGGGG.|....GGGGGGG|W.W.W..GGGG|GGGGGGGGGG.|.GGGGGGGG..|...G...G...|..GG..GG...',
  star: '.....R.....|.....R.....|....RRR....|....RRR....|RRRRRRRRRRR|.RRRRRRRRR.|..RRRRRRR..|...RRRRR...|..RRRRRRR..|..RRR.RRR..|.RR.....RR.',
  dice: '...........|RRRRRR.....|RWRRWR.....|RRRRRR.....|RRWWRR.....|RRRWWWWWWW.|RWRWkWWWkW.|RRRWWWWWWW.|...WWWkWWW.|...WkWWWkW.|...WWWWWWW.',
  note: '....YYYYYYY|....YYYYYYY|....Y.....Y|....Y.....Y|....Y.....Y|....Y.....Y|.YYYY..YYYY|YYYYY.YYYYY|YYYYY.YYYYY|.YYY...YYY.|...........',
  palm: '..GGG.GGG..|.GGGGGGGGG.|GG..GbG..GG|G..GbbG...G|...G.b.G...|.....b.....|.....bb....|......b....|......b....|.SSSSSSSSS.|SSSSSSSSSSS',
  bell: '.....b.....|...bbbbb...|....YYY....|...YYYYY...|...YWYYY...|...YWYkY...|...YYkYY...|..YYYYkYY..|..YYYkYYY..|.YYYYYYYYY.|.....b.....',
  jar: '..RRRRRRR..|..RRRRRRR..|...WWWWW...|..WWWWWWW..|.WWWWWWWWW.|.YYYYYYYYY.|.YkYkYkYkY.|.YYYYYYYYY.|.WWWWWWWWW.|.WWWWWWWWW.|..WWWWWWW..',
  stripe: '..NNNNNNN..|.NWNWNWNWN.|NNWNWNWNWNN|NNWNWNWNWNN|NNWNWNWNWNN|NNWNWNWNWNN|NNWNWNWNWNN|NNWNWNWNWNN|NNWNWNWNWNN|.NWNWNWNWN.|..NNNNNNN..',
  cactus: '.....G.....|....GGG....|.G..GGG....|.G..GGG..G.|.GG.GGG..G.|..GGGGG.GG.|....GGGGG..|....GGG....|....GGG....|....GGG....|.SSSSSSSSS.',
  skull: '..WWWWWWW..|.WWWWWWWWW.|.WWWWWWWWW.|.WkkWWWkkW.|.WkkWWWkkW.|.WWWWkWWWW.|..WWWWWWW..|...WkWkW...|W..WWWWW..W|.WWW...WWW.|W.........W',
  flag: 'bRRRRRRRRRR|bWWWWRRRRRR|bWBWBWWWWWW|bBWBWWWWWWW|bWWWWRRRRRR|bRRRRRRRRRR|bWWWWWWWWWW|bRRRRRRRRRR|b..........|b..........|b..........',
  anvil: '...........|sssssssssS.|SSSSSSSSSSS|.SSSSSSSSS.|...SSSSS...|....SSS....|....SSS....|...SSSSS...|..SSSSSSS..|.SSSSSSSSS.|...........',
  anchor: '....WWW....|....W.W....|....WWW....|..WWWWWWW..|.....W.....|.....W.....|W....W....W|WW...W...WW|.WW..W..WW.|..WWWWWWW..|....WWW....',
  shield: 'YYYYYYYYYYY|YRRRRRRRRRY|YRRRRWRRRRY|YRRRWWWRRRY|YRWWWWWWWRY|YRRWWWWWRRY|YRRWWRWWRRY|.YRRRRRRRY.|..YRRRRRY..|...YRRRY...|....YYY....',
  cross: '...RRRRR...|...RWWWR...|...RWWWR...|RRRRWWWRRRR|RWWWWWWWWWR|RWWWWWWWWWR|RWWWWWWWWWR|RRRRWWWRRRR|...RWWWR...|...RWWWR...|...RRRRR...',
  wave: '...........|....BBBB...|..BBBBBBB..|.BBBWWWBBB.|.BBW...WBB.|BBW.....WB.|BBB......W.|BBBB......B|BBBBBBBBBBB|BWBBBWBBBWB|BBBBBBBBBBB',
  volcano: '....R.O....|...O.R.R...|....ROO....|....RRR....|...bROb....|...bbRbb...|..bbbRbbb..|..bbbOObbb.|.bbbbbRbbb.|GGbbbbbbbGG|GGGGGGGGGGG',
  zia: '....R.R....|....R.R....|....R.R....|....RRR....|RRRRWWWRRRR|...RWWWR...|RRRRWWWRRRR|....RRR....|....R.R....|....R.R....|....R.R....',
  ball: '...........|...bbbbb...|..bbbbbbb..|.bbbbbbbbb.|bWbWWWWWbWb|bWbbWbWbbWb|bWbWWWWWbWb|.bbbbbbbbb.|..bbbbbbb..|...bbbbb...|...........',
  ribbon: '...PPPPP...|..PP...PP..|..PP...PP..|..PP...PP..|...PP.PP...|....PPP....|....PPP....|...PP.PP...|..PP...PP..|.PP.....PP.|PP.......PP',
  mask: 'V.........Y|VV.......YY|VVVVV.YYYYY|VVVVVVYYYYY|Vk..VVY..kY|VV.kVVYk.YY|VVVVVVYYYYY|.VVVVVYYYY.|..VVV.YYY..|...V...Y...|...........',
  wrench: '..YY...YY..|.YY.....YY.|.YY.....YY.|.YYY...YYY.|..YYYYYYY..|....YYY....|....YYY....|....YYY....|....YYY....|....Y.Y....|....YYY....',
  potato: '...........|...bbbbb...|..bbbbbbbb.|.bbSbbbkbbb|bbbbbbbbbbb|bbkbbbbSbbb|bbbbbbbbbbb|bbbSbbkbbb.|.bbbbbbbbb.|..bbbbbb...|...........',
  canyon: 'YY.........|YY..OOOOO..|....OOOOO..|OOO.ooooo..|OOO.OOOOO.O|ooo.ooooo.O|OOO.OOOOO.o|ooooooooooO|OOOOBBOOOOo|oooBBBooooo|OOBBBBBOOOO',
  brolly: '....RWR....|..RRRWRRR..|.RRWWRWWRR.|RRRWRRRWRRR|R.R..b..R.R|.....b.....|.....b.....|.....b.....|....SbSS...|.SSSSSSSSS.|SSSSSSSSSSS',
  fort: 'S.S.S.S.S.S|SSSSSSSSSSS|SSSSSSSSSSS|SSkSSSSSkSS|SSSSSSSSSSS|SSSSkkkSSSS|SSSkkkkkSSS|SSSkkkkkSSS|SSSkkkkkSSS|BBBBBBBBBBB|BWBBBWBBBWB',
  medal: '.RRWWWWWBB.|.RRWWWWWBB.|..RRWWWBB..|...RRWBB...|....YYY....|...YYYYY...|..YYWWWYY..|..YYWWWYY..|..YYWWWYY..|...YYYYY...|....YYY....',
  lamp: '....sss....|...s...s...|...sssss...|..sYYYYYs..|..sYWWYYs..|..sYWWYYs..|..sYYYYYs..|..sYYYYYs..|..sssssss..|.sssssssss.|...........',
  kettle: '...ooooo...|..o.....o..|.o..ooo..o.|...ooooo..o|o.ooooooooo|ooooooooooo|.ooooooooo.|.ooooooooo.|.ooooooooo.|..ooooooo..|...........',
  flame: '.....R.....|....RR.....|....RRR....|..R.RRRR...|..RRRORRR..|.RRROOORR..|.RROOOOORR.|.RROOYOORR.|.RROYYYORR.|..RRYYYRR..|...RRRRR...',
  tower: '.Y..WWW..Y.|YY..YYY..YY|.Y..WWW..Y.|....RRR....|....WWW....|....RRR....|...WWWWW...|...RRRRR...|...WWWWW...|..SSSSSSS..|BBBBBBBBBBB',
  moon: '...YYYY....|..YYYY.....|.YYYY......|.YYY.....W.|YYYY.......|YYYY...W...|YYYY.......|.YYYY....Y.|.YYYYY..YY.|..YYYYYYY..|....YYYY...',
  cup: 'YYYYYYYYYYY|Y.YYWYYYY.Y|Y.YYWYYYY.Y|.YYYWYYYYY.|...YYYYY...|....YYY....|.....Y.....|.....Y.....|....YYY....|...bbbbb...|...bbbbb...'
}, PAL = { R: '#d3223a', r: '#8d1226', G: '#2fa044', Y: '#f6c52c', O: '#f58a1f', o: '#c65f12', W: '#ffffff', s: '#c4ccd6', S: '#d8b77a', b: '#7a4a24', B: '#2d7fd6', N: '#14264d', k: '#101010', P: '#f05fa4', V: '#7b35b5' },
BL = { 'Rose Bowl': ['rose', '#fbe3e8', '#b3122d'], 'Sugar Bowl': ['fleur', '#0b5a36', '#f2dc7a'], 'Orange Bowl': ['orange', '#0f6b4c', '#ffb25c'], 'Cotton Bowl': ['cotton', '#16397e', '#e9eef8'], 'Fiesta Bowl': ['sun', '#c21f2c', '#ffd23f'], 'Peach Bowl': ['peach', '#23386b', '#ffc9a6'], 'Celebration Bowl': ['cup', '#5a1230', '#f3c63f'], 'Citrus Bowl': ['citrus', '#1f5fa8', '#f6c52c'], 'Alamo Bowl': ['mission', '#5a1f1a', '#d8b77a'], 'Pop-Tarts Bowl': ['pastry', '#2d7fd6', '#ffffff'], 'ReliaQuest Bowl': ['skull', '#12284f', '#58c0e8'], 'Gator Bowl': ['gator', '#f3a11c', '#1c3f7a'], 'Texas Bowl': ['star', '#ffffff', '#16397e'], 'Las Vegas Bowl': ['dice', '#141414', '#f3c63f'], 'Music City Bowl': ['note', '#1a2c66', '#f6c52c'], 'Holiday Bowl': ['palm', '#ffd9a0', '#c21f2c'], 'Sun Bowl': ['sun', '#d9501e', '#ffe28a'], 'Liberty Bowl': ['bell', '#1b3a7a', '#d3223a'], "Duke's Mayo Bowl": ['jar', '#f6c52c', '#101010'], 'Pinstripe Bowl': ['stripe', '#c4ccd6', '#14264d'], 'Cactus Bowl': ['cactus', '#f7a24a', '#7a2f12'], 'Gasparilla Bowl': ['skull', '#101010', '#d3223a'], 'Independence Bowl': ['flag', '#9ec4ea', '#14264d'], 'Birmingham Bowl': ['anvil', '#7a2415', '#c4ccd6'], 'Military Bowl': ['anchor', '#14264d', '#f3c63f'], 'Fenway Bowl': ['wrench', '#1d5a35', '#ffffff'], 'Poinsettia Bowl': ['rose', '#f2efe1', '#2fa044'], 'Armed Forces Bowl': ['shield', '#3c4f2a', '#f3c63f'], 'First Responder Bowl': ['cross', '#14264d', '#ffffff'], 'Boca Raton Bowl': ['palm', '#8fd8ef', '#1f5fa8'], 'Hawaii Bowl': ['volcano', '#8fd0f0', '#d3223a'], 'New Mexico Bowl': ['zia', '#f6c52c', '#d3223a'], 'Frisco Bowl': ['ball', '#1c6f9c', '#ffffff'], 'Frisco Football Classic': ['ball', '#7b1d2a', '#d8b77a'], 'Cure Bowl': ['ribbon', '#ffffff', '#f05fa4'], 'New Orleans Bowl': ['mask', '#1d6b3a', '#f6c52c'], '68 Ventures Bowl': ['wave', '#ffe9b8', '#1f5fa8'], 'Famous Idaho Potato Bowl': ['potato', '#2d7fd6', '#f6c52c'], 'Arizona Bowl': ['canyon', '#9adcf2', '#7a2f12'], 'Myrtle Beach Bowl': ['brolly', '#8fd8ef', '#12808a'], 'Puerto Rico Bowl': ['star', '#dfeaf8', '#2d7fd6'], 'San Juan Bowl': ['fort', '#9adcf2', '#7a4a24'], 'Salute to Veterans Bowl': ['medal', '#26364f', '#f3c63f'], 'Tin Lantern Bowl': ['lamp', '#26364f', '#c4ccd6'], 'Saltwater Bowl': ['wave', '#f2efe1', '#1f5fa8'], 'Copper Kettle Bowl': ['kettle', '#f2dfc0', '#7a4a24'], 'Prairie Fire Bowl': ['flame', '#2c1b12', '#f58a1f'], 'Lighthouse Bowl': ['tower', '#14264d', '#f6c52c'], 'Harvest Moon Bowl': ['moon', '#2b2350', '#f58a1f'], 'Big River Bowl': ['wave', '#dff0d8', '#2d5f3a'], 'Canyon Bowl': ['canyon', '#ffe0b0', '#c65f12'] };
function bowlDraw(c, n, x, y, z = 1) {
  const b = BL[n]; if (!b) return false; const R = (k, a, d, w, h) => { c.fillStyle = k; c.fillRect(x + a * z, y + d * z, w * z, h * z); };
  for (const [k, i] of [['#101010', 0], [b[2], 1], [b[1], 3]]) { R(k, i, i + 2, 21 - 2 * i, 17 - 2 * i); R(k, i + 2, i, 17 - 2 * i, 21 - 2 * i); R(k, i + 1, i + 1, 19 - 2 * i, 19 - 2 * i); }
  IC[b[0]].split('|').forEach((r, j) => [...r].forEach((q, i) => { if (PAL[q]) R(PAL[q], 5 + i, 5 + j, 1, 1); })); return true;
}
const bowls = {};
function bowl(n) { if (!BL[n]) return ''; if (!bowls[n]) { const c = document.createElement('canvas'); c.width = c.height = 21; bowlDraw(c.getContext('2d'), n, 0, 0); bowls[n] = c.toDataURL(); } return bowls[n]; }
window.Art = { man, kitOf, strip, squad, lead, fringe, chain, face, F, bowl, bowlDraw, IC, BL };
})();
