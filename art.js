// All pixel art, drawn from text maps. Art.man(ctx, frame, x, y, kit, flip) and Art.face(player, bg).
(function () {
'use strict';
const TOP = ['....HHHH....', '...HHTHHH...', '...HHTHHHM..', '...HHHHSMM..', '....HHHSMM..', '...JJJJJ....', '..JJJJJJJ...', '..SJWWJJS...', '..SSJJJSS...', '...JJJJJ....'];
const LEG = { a: ['...PPPPPP...', '..PPP.PPP...', '.SSP...PSS..', '.KK.....SK..', '........KK..'], b: ['...PPPPP....', '...PPPPP....', '...SSPP.....', '..KK.SS.....', '.....KK.....'], c: ['..PPPPPP....', '..PPPPPPP...', '..SS..PPS...', '.KK....SS...', '.......KK...'], d: ['...PPPPP....', '....PPPP....', '....SSPS....', '....SS.KK...', '....KK......'], s: ['...PPPPP....', '...PP.PPP...', '...PP..PP...', '...SS..SS...', '...KK..KK...'] };
const ARM = { ball: ['..SJWWJJJ...', '..SSJJJBBB..', '...JJJSBB...'], block: ['..JJWWJSSSS.', '...JJJJSSS..', '...JJJJJ....'], aim: ['..SJWWJJSS..', '...JJJJJ....', '...JJJJJ....'], up: ['...JWWJJJS..', '...JJJJJ....', '...JJJJJ....'] };
const F = {}, mk = (n, leg, arm) => { const t = TOP.slice(); if (arm) t.splice(7, 3, ...ARM[arm]); F[n] = t.concat(LEG[leg]); };
for (const [i, l] of ['a', 'b', 'c', 'd'].entries()) { mk('r' + i, l); mk('b' + i, l, 'ball'); } mk('st', 's'); mk('hold', 's', 'ball'); mk('blk', 's', 'block'); mk('blk2', 'c', 'block');
mk('aim', 's', 'aim'); F.aim[5] = '.BBJJJJJ....'; F.aim[4] = '.BBSHHHSMM..'; mk('thr', 'c', 'up'); F.thr[5] = '...JJJJJ.SS.'; F.thr[4] = '....HHHSMMSS'; mk('cat', 'a', 'up'); F.cat[3] = '...HHHHSMMSS'; F.cat[4] = '....HHHSMMS.';
F.lie = ['.HHH............', 'HHTHHJJJJJPPP...', 'HHTHHJWJJJPPPP..', 'HHMSSJJJJPPPPSKK', '.MM.SSSJJ..PSSKK']; F.dive = ['............HHH.', 'KKSPPPPJJJJHHTHH', 'KKSSPPPJWJJHHTHM', '....PP..JJSSSHMM', '..........SSBBB.'];
F.crouch = ['............', '............', '.....HHHH...', '....HHTHHH..', '....HHTHHHM.', '....HHHHSMM.', '..JJJJHHSMM.', '.JJJJJJJ....', '.JJWWJJJS...', '.PPJJJJ.S...', '.PPPPP..S...', '.PPPPPP.S...', '..PP.PP.....', '..SS.SS.....', '..KK.KK.....'];
const SK = ['#f0b98a', '#c98a5a', '#8a5432', '#5f3a24'], HR = ['#2a1a10', '#111111', '#6b3f1c', '#c89a3c', '#a5522a'];
const cache = new Map();
function sheet(fr, kit) { const key = fr + kit.h + kit.t + kit.j + kit.p + kit.s; let c = cache.get(key); if (c) return c; const m = F[fr], w = m[0].length; c = document.createElement('canvas'); c.width = w * 2; c.height = m.length; const g = c.getContext('2d'), pal = { H: kit.h, T: kit.t, J: kit.j, P: kit.p, S: SK[kit.s], M: '#b9bec4', K: '#141414', B: '#7a4020', W: kit.n }; m.forEach((r, y) => { for (let x = 0; x < w; x++) { const k = pal[r[x]]; if (k) { g.fillStyle = k; g.fillRect(x, y, 1, 1); g.fillRect(2 * w - 1 - x, y, 1, 1); if (r[x] !== '.' && 'HJP'.includes(r[x]) && x && r[x - 1] === '.') { g.fillStyle = '#00000038'; g.fillRect(x, y, 1, 1); g.fillRect(2 * w - 1 - x, y, 1, 1); } } } }); if (cache.size > 900) cache.clear(); cache.set(key, c); return c; }
function man(g, fr, x, y, kit, flip) { const c = sheet(fr, kit), w = c.width / 2, h = c.height; x = Math.round(x - w / 2); y = Math.round(y); g.fillStyle = '#00000038'; g.fillRect(x + 1, y - 1, w - 2, 2); g.drawImage(c, flip ? w : 0, 0, w, h, x, y - h, w, h); }
const kitOf = (t, home) => { const lum = h => parseInt(h.substr(1, 2), 16) * .3 + parseInt(h.substr(3, 2), 16) * .59 + parseInt(h.substr(5, 2), 16) * .11; return home ? { h: t.a, t: t.b, j: t.a, p: lum(t.b) > 90 ? t.b : '#e8e8e8', n: lum(t.a) > 150 ? '#222222' : '#ffffff', s: 0 } : { h: lum(t.a) > 215 ? t.b : t.a, t: '#ffffff', j: '#f4f4f4', p: '#f4f4f4', n: t.a, s: 0 }; };

// Sideline: crowd, cheerleaders, band, cameras, coaches. One long strip that scrolls with the field.
function strip(a, b, w) {
  const c = document.createElement('canvas'); c.width = w; c.height = 46; const g = c.getContext('2d'), R = (k, x, y, W, h) => { g.fillStyle = k; g.fillRect(x, y, W, h); }; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647, p = l => l[Math.floor(r() * l.length)];
  R('#2b3350', 0, 0, w, 20); for (let y = 0; y < 18; y += 6) { R(y % 12 ? '#343d5e' : '#2f3757', 0, y, w, 6); for (let x = y % 12 ? 3 : 0; x < w; x += 6) { if (x % 150 < 9) { R('#59648c', x, y + 2, 6, 1); R('#59648c', x, y + 5, 6, 1); continue; } if (r() < .93) { R(p(HR), x + 1, y, 3, 1); R(p(SK), x + 1, y + 1, 3, 2); R(p([a, a, a, b, '#2b2b33', '#f4f4f4']), x, y + 3, 5, 3); } } }
  R('#8d9ab8', 0, 18, w, 1); R('#1c2546', 0, 19, w, 5); R('#4e8f22', 0, 24, w, 22); R('#e9f3df', 0, 43, w, 1); for (let x = 0; x < w; x += 8) R('#cfd83a', x, 40, 5, 1);
  const who = (x, y, hair, top, leg, sk) => { R(hair, x + 1, y, 4, 2); R(sk, x + 1, y + 2, 4, 2); R(top, x, y + 4, 6, 4); R(leg, x + 1, y + 8, 4, 4); R('#141414', x + 1, y + 12, 1, 1); R('#141414', x + 4, y + 12, 1, 1); };
  for (let x = 6; x < w; x += 12 + Math.floor(r() * 5)) { const z = Math.floor(x / 95) % 5, y = 25 + Math.floor(r() * 3), sk = p(SK); if (z === 0) { who(x, y, p(['#c89a3c', '#6b3f1c', '#2a1a10']), a, sk, sk); R('#dfe6f5', x - 2, y + 4, 3, 3); R('#dfe6f5', x + 5, y + 4, 3, 3); } else if (z === 1) { who(x, y, '#16181f', '#16181f', '#16181f', sk); R('#ffffff', x + 2, y - 3, 1, 3); R('#e4c14a', x + 5, y + 4, 4, 1 + Math.floor(r() * 3)); } else if (z === 2) { who(x, y, '#2f6fd0', '#3b4256', '#59627a', sk); R('#16181f', x + 4, y + 2, 5, 3); } else if (z === 3) { who(x, y, a, b, '#e8e8e8', sk); R(a, x, y - 1, 6, 3); } else { who(x, y, p(HR), a, '#2b2b33', sk); } if (r() < .16) { R('#f07020', x + 8, y + 10, 4, 3); R('#b04a10', x + 8, y + 12, 4, 1); } }
  return c;
}
// Portraits for the player cards.
const faces = new Map();
function face(id, jersey, trim, suit) {
  const key = [id, jersey, trim, suit].join(); if (faces.has(key)) return faces.get(key); let s = (id + 3) * 7919 % 2147483647; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); r(); const p = l => l[Math.floor(r() * l.length)], c = document.createElement('canvas'); c.width = 24; c.height = 22; const g = c.getContext('2d'), R = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, si = Math.floor(r() * 4), sk = SK[si], hr = si > 1 ? p(HR.slice(0, 2)) : p(HR), st = Math.floor(r() * 7), dk = '#00000030';
  R(sk, 8, 3, 8, 9); R(sk, 7, 6, 10, 3); R(dk, 14, 4, 2, 8); R(sk, 10, 12, 4, 2); R(dk, 10, 12, 4, 1); R('#ffffff', 9, 6, 2, 1); R('#ffffff', 13, 6, 2, 1); R('#26406e', 10, 6, 1, 1); R('#26406e', 13, 6, 1, 1); R(hr, 9, 5, 2, 1); R(hr, 13, 5, 2, 1); R(dk, 11, 8, 2, 1); R('#a3483c', 10, 10, 4, 1);
  if (st < 5) { R(hr, 8, 1, 8, 3); R(hr, 7, 2, 1, 4); R(hr, 16, 2, 1, 4); } if (st === 1) R(hr, 9, 0, 6, 2); if (st === 2) { R(hr, 6, 2, 2, 9); R(hr, 16, 2, 2, 9); } if (st === 3) R(hr, 6, 0, 12, 4); if (st === 4) R(jersey, 7, 3, 10, 1); if (st === 5) R(dk, 8, 3, 8, 1); if (r() < .35) { R(hr, 8, 9, 1, 3); R(hr, 15, 9, 1, 3); R(hr, 9, 11, 6, 1); }
  const J = suit ? '#1d2236' : jersey; R(J, 5, 14, 14, 8); R(J, 4, 15, 16, 4); R(suit ? J : sk, 4, 19, 2, 3); R(suit ? J : sk, 18, 19, 2, 3); if (suit) { R('#f4f4f4', 10, 14, 4, 5); R(trim, 11, 14, 2, 6); } else { R(trim, 4, 17, 2, 1); R(trim, 18, 17, 2, 1); R(sk, 10, 14, 4, 1); R(trim, 9, 14, 1, 1); R(trim, 14, 14, 1, 1); } R('#ffffff30', 5, 14, 14, 1);
  const u = c.toDataURL(); if (faces.size > 400) faces.clear(); faces.set(key, u); return u;
}
window.Art = { man, kitOf, strip, face, F };
})();
