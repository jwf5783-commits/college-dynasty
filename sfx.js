// Small synthesized sounds. Audio can only start after a touch, so Sfx.wake() is called from the first tap.
(function () {
'use strict';
let ac, crowd, on = true; const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (on && ac.state !== 'running') ac.resume().then(late, () => { }); } catch (e) { } };
// Everything goes through one last stage: untouched up to .6, then bent softly, so many sounds at once can never pass .85 or crackle.
let mast; const out = () => { if (mast && mast.context === ac) return mast; const w = ac.createWaveShaper(), c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a < .6 ? a : .6 + .25 * Math.tanh((a - .6) / .25)); } w.curve = c; mast = ac.createGain(); mast.gain.value = on ? 1 : 0; mast.connect(w).connect(ac.destination); return mast; };
const tone = (f, t, type, v, to, at = 0) => { if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + at; o.type = type || 'square'; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + t); g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v || .05, n + .003); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g).connect(out()); o.start(n); o.stop(n + t); };
let buf; const noise = (t, v, fr, at = 0, up) => { if (!ac || !on) return; if (!buf) { buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime + at; s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = .6; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + (up || .004)); g.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(f).connect(g).connect(out()); s.start(n); s.stop(n + t); };
// Five seconds of voices, made once: four bands of noise that swell and fade by themselves, like people shouting. The end runs into the start, so the loop has no seam.
let vox; function voices() {
  const r = ac.sampleRate; if (vox && vox.sampleRate === r) return vox; const n = r * 5 | 0, m = r * .4 | 0, d = new Float32Array(n + m);
  for (const [f, q, a] of [[430, 1, 1], [820, 1.3, .9], [1350, 1.6, .5], [2500, 1, .16]]) {
    const w = 6.2832 * f / r, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0, e0 = .7, e1 = .7, k = 0, len = 1;
    for (let i = 0; i < n + m; i++) { if (++k >= len) { k = 0; len = r * (.07 + Math.random() * .16); e0 = e1; e1 = .4 + Math.random() * .6; } const u = k / len, x = Math.random() * 2 - 1, y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] += y * a * (e0 + (e1 - e0) * u * u * (3 - 2 * u)); }
  }
  for (let i = 0; i < m; i++) { const u = i / m * 1.5708; d[i] = d[i] * Math.sin(u) + d[n + i] * Math.cos(u); } let e = 0; for (let i = 0; i < n; i++) e += d[i] * d[i]; const k = .2 / Math.sqrt(e / n);
  vox = ac.createBuffer(2, n, r); for (const c of [0, 1]) { const o = vox.getChannelData(c); for (let i = 0; i < n; i++) o[i] = d[(i + c * (n >> 1)) % n] * k; } return vox;
}
// One shout of the whole crowd over the noise that is already there. p0 to p1: how the voices rise or fall.
function shout(v, t, fr, p0, p1, up) {
  if (!ac || !on) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime; s.buffer = voices(); s.loop = true; s.playbackRate.setValueAtTime(p0, n); s.playbackRate.linearRampToValueAtTime(p1, n + t); f.type = 'lowpass'; f.frequency.value = fr; f.Q.value = .3;
  g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + up); g.gain.setTargetAtTime(0, n + up + t * .22, t * .2); s.connect(f).connect(g).connect(out()); s.start(n, Math.random() * 4); s.stop(n + t * 1.9 + up);
}
// The crowd bed. level 0 to 1 is how loud the stadium is, slow how many seconds it takes to get there. It fades out by itself when nobody asks for it for three seconds, so it can never go on in a menu or a pocket.
let lev = .3; function bed(level, slow = .5) {
  if (!ac || !on) return; level = Math.max(0, Math.min(1, level)); const n = ac.currentTime, v = level ? .025 + .2 * Math.pow(level, 1.7) : 0; if (level) lev = level; if (!crowd) { if (!level) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = voices(); s.loop = true; f.type = 'lowpass'; f.frequency.value = 600; f.Q.value = .3; g.gain.value = 0; s.connect(f).connect(g).connect(out()); s.start(n, Math.random() * 4); crowd = { s, f, g, v: -1, n }; }
  if (level && Math.abs(level - crowd.v) < .01 && n - crowd.n < 1) return; crowd.v = level; crowd.n = n; const { s, f, g } = crowd; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(v, n, slow); f.frequency.setTargetAtTime(520 + 2100 * level * level, n, slow); s.playbackRate.setTargetAtTime(.94 + .16 * level, n, slow); if (level) g.gain.setTargetAtTime(0, n + 3, .5); else { s.stop(n + slow * 9); crowd = null; }
}
// hum(0) is the way out to a menu: shouts, claps and jingles that are still going fade with the crowd, and whatever comes next starts on a fresh last stage.
const hum = v => { if (v) return bed(Math.min(1, v * 7)); bed(0, .25); if (!mast || mast.context !== ac) return; const m = mast; mast = null; m.gain.cancelScheduledValues(ac.currentTime); m.gain.setTargetAtTime(0, ac.currentTime, .06); setTimeout(() => m.disconnect(), 700); };
const S = { tap: () => tone(520, .05, 'square', .03), snap: () => { tone(180, .06, 'square', .05); }, throw: () => noise(.18, .08, 1800), catch: () => tone(300, .06, 'square', .06, 180), juke: () => tone(420, .08, 'square', .03, 700), hit: () => { noise(.16, .3, 240); tone(90, .12, 'square', .06, 45); }, slam: () => { noise(.5, .42, 150); tone(70, .45, 'sine', .3, 34); tone(140, .1, 'square', .05, 60); }, whistle: () => { tone(2100, .28, 'square', .025, 2000); tone(2160, .28, 'square', .02, 2060); }, kick: () => { tone(120, .1, 'square', .09, 60); },
  // The home crowd: cheer and roar when things go its way, groan and aww when they do not. All of them are bigger in a loud stadium.
  cheer: () => shout(.12 + .14 * lev, 1.9, 2600, 1.02, 1.12, .22), roar: () => shout(.14 + .17 * lev, 2.6, 2900, 1, 1.16, .3), groan: () => shout(.13 + .11 * lev, 1.5, 760, .92, .7, .16), aww: () => shout(.08 + .08 * lev, 1.3, 700, .9, .72, .18), rise: () => shout(.02 + .19 * lev, 1.3, 2600, .94, 1.14, 1.1), // rise: your crowd before their third down
  jingle: () => { [392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, .15, 'square', .05, 0, i * .13)); }, td: () => { S.jingle(); shout(.15 + .17 * lev, 3.6, 3000, 1.02, 1.16, .3); }, tdx: () => { S.jingle(); S.aww(); },
  // Stomp, stomp, clap: a few rows, never quite together.
  stomp: () => { for (let b = 0; b < 4; b++) for (const [q, c] of [[0, 0], [.27, 0], [.54, 1]]) for (let i = 0; i < 3; i++) { const at = .1 + b * 1.08 + q + Math.random() * .035, k = (.5 + .5 * lev) * (.6 + b * .13); c ? noise(.09, .13 * k, 1500 + i * 260, at) : (tone(82 - i * 6, .16, 'sine', .09 * k, 46, at), noise(.1, .1 * k, 190, at)); } } };
// Phone locked or another app in front: fade, then stop the sound engine. The next touch or the return starts it again.
const away = () => { if (!ac || !ac.suspend) return; const n = ac.currentTime; if (document.hidden) { out().gain.setTargetAtTime(0, n, .015); setTimeout(() => { if (document.hidden) ac.suspend().catch(() => { }); }, 90); } else { ac.resume().catch(() => { }); out().gain.setTargetAtTime(on ? 1 : 0, n, .12); } }; document.addEventListener('visibilitychange', () => { try { away(); } catch (e) { } });
window.Sfx = { wake, hum, crowd: bed, get level() { return crowd ? lev : 0; }, rig: c => { ac = c; crowd = mast = buf = null; }, play: k => { if (on && ac && S[k]) S[k](); }, set: v => { if (!v) hum(0); on = v; if (ac) out().gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, .03); } };
// The sound engine only runs while there is something to hear, to spare the battery: it rests 20 seconds after the last sound, unless a game is being played. A phone call or a locked screen also stops it.
// Sounds asked for while it is stopped are dropped, or they would all play at once later. Only the one from the touch that starts it again is played.
let want = '', wantT = 0, nap = 0; const { play, set } = window.Sfx, late = () => { rest(); if (want && Date.now() - wantT < 400) play(want); want = ''; };
const rest = () => { if (ac) ac.onstatechange = () => { if (ac.state === 'running') rest(); }; clearTimeout(nap); nap = setTimeout(() => { if (on && window.Match && Match.on && !document.hidden && !document.querySelector('.pause')) rest(); else if (ac && ac.state === 'running') ac.suspend().catch(() => { }); }, 2e4); };
Sfx.play = k => { if (!on || !ac) return; rest(); if (ac.state === 'running' || ac.startRendering) return play(k); want = k; wantT = Date.now(); };
Sfx.set = v => { set(v); if (v && ac) wake(); };
// iOS starts sound only when a finger lifts, not when it lands. Waking on both means it is ready by the time a button reacts.
for (const n of ['pointerdown', 'touchend']) window.addEventListener(n, wake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); else setTimeout(() => { if (document.hidden && ac && ac.state === 'running') ac.suspend().catch(() => { }); }, 150); });
})();
