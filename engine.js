// Saturday Dynasty engine. No DOM. All state is one plain JSON object (S), so saves are JSON.
(function (root) {
'use strict';
// Built-in made-up league: @conference|level|conference games. Level 0 = power, 1 = smaller FBS, 2 = FCS.
// Teams: name | mascot | prestige | main colour | trim | state. Neighbouring pairs are rivals. A loaded team file uses the same format.
const CONFS = ['Iron Coast|0', 'Heartland|0', 'Magnolia|0', 'Pacific Crest|0', 'High Desert|1', 'Granite|1'];
const RAW = [
`Port Kessler|Stevedores|90|#b3202c|#f2f2f2;Lake Marrow|Herons|84|#1c4f9c|#f5c542;Fort Alder|Sentries|77|#2f5d3a|#e9e2c8;Bell Harbor|Foghorns|73|#e0672a|#1f2a44;Coldwater|Pike|69|#157f8c|#f4f4f4;Steelton|Rivets|66|#5b6470|#ffcf3a;Dunmore|Ferrymen|62|#6b2d73|#e8d9f0;Quay City|Gulls|59|#2c8ad1|#ffffff`,
`Grand Prairie Tech|Combines|88|#d1a114|#23211c;Wheatland|Threshers|82|#8c2f1d|#f4dfb0;Bluestem|Bison|78|#27448f|#f0f0f0;Silo Springs|Roosters|72|#c9342f|#ffd95c;Cedar Fork|Badgers|68|#3f3f46|#e84b3c;Plainview|Twisters|65|#4f6f8f|#e8f1f7;Ogden Mills|Millers|61|#7a4a1e|#f7e7c4;Three Rivers|Otters|58|#1f7a6d|#f5b83d`,
`Magnolia State|Hornets|92|#5a1230|#f0c14b;Bayou Verret|Gators|86|#1d6b45|#f28b30;Savannah Bluff|Admirals|80|#14305c|#d8dde6;Pine Hollow|Hounds|75|#a3341f|#f3ead7;Delta Union|Riverboats|70|#7d1f3f|#9fd3e6;Cypress|Cottonmouths|67|#3b5b2a|#efe9d0;Peach Tree|Bobcats|63|#ea7a55|#2d2a32;Gulf Tech|Tarpons|60|#0f8a9d|#fbd34d`,
`Redwood|Lumberjacks|89|#7a1f1f|#e7d8b1;Golden Bay|Sea Lions|83|#1f3f77|#f2b531;Cascadia|Orcas|79|#16423c|#c8f0e2;Mount Tolliver|Avalanche|74|#3769b0|#ffffff;San Amaro|Conquest|71|#c2371f|#ffcc4d;Willow Glen|Rainmakers|66|#4a7c59|#dff0d8;Vista Del Sur|Surfers|62|#eb8f1c|#17527a;Tidewater Poly|Crabs|58|#c74433|#f7efe3`,
`Mesa Verde A&T|Scorpions|64|#a8431c|#f5dfb5;Dry Lake|Coyotes|60|#8a6d3b|#fff3d1;Copper Basin|Miners|57|#b5622d|#26313a;Sagebrush|Mustangs|54|#5e7d5a|#f2efe1;Cactus Flats|Roadrunners|51|#2f7f86|#ffb347;Silver Wash|Prospectors|49|#66707a|#ffffff;Canyon Rim|Condors|46|#7b2e2a|#f0c9a0;Alkali|Sidewinders|44|#9b8b1f|#1e1e1e`,
`Granite State Poly|Rams|62|#33425b|#e6e9ee;Maple Ridge|Moose|59|#9e2b25|#f2e6cf;Whitfield|Minutemen|56|#1e3d73|#d9b44a;Northfield Falls|Loons|53|#245c5a|#f4f4f4;Harrow|Ravens|50|#3b2a4f|#d6c7ea;Birchmont|Beavers|48|#6d4a2f|#cfe3c4;Penobscot Bay|Lobsters|45|#cf3a2b|#fbeedb;Ashford|Colonials|43|#4b6a88|#f7d774`];
const POS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'K'];
const NEED = { QB: 1, RB: 1, WR: 2, TE: 1, OL: 1, DL: 1, LB: 1, DB: 1, K: 1 };
const CAP = 12, WEEKS = 13, BYE = 6, GPA_MIN = 2.0, GPA_BACK = 2.2, POSS = 5;
const YEARS = ['', 'FR', 'SO', 'JR', 'SR'];
const COST = [0, 4, 6, 10, 16, 24];
const WANTS = { play: 'Early playing time', win: 'Winning now', school: 'Academics', gear: 'Training facilities', pros: 'Path to the pros', home: 'Close to home' };
const TRAITS = { Scholar: 'Grades fall slower', Partier: 'Grades fall faster, lifts the locker room', Leader: 'Lifts team morale after losses', Workhorse: 'Develops faster', Clutch: 'Plays better in the final two drives', Loyal: 'Never enters the portal' };
const OCS = { air: { n: 'Air Raid', run: -1, short: 2, deep: 2 }, ground: { n: 'Ground Game', run: 3, short: 0, deep: 0 }, west: { n: 'Quick Strike', run: 0, short: 3, deep: 0 } };
const DCS = { press: { n: 'Pressure', run: 0, pass: 3 }, wall: { n: 'Brick Wall', run: 3, pass: 0 }, zone: { n: 'Zone Shell', run: 1, pass: 2 } };
const FAC = { train: { n: 'Training center', d: 'Players develop 10% faster per level' }, acad: { n: 'Academic center', d: 'One more free tutor session a week per level, and slower grade loss' }, stad: { n: 'Stadium', d: '+$10k fund cap and more home-field edge per level' } };
const F1 = 'Marcus Tyler Jalen Cole Andre Dominic Eli Trey Isaiah Mason Caleb Darius Wyatt Xavier Omar Grant Jaylen Reid Malik Hudson Devin Luca Theo Quincy Kofi Mateo Ezra Bryce Nolan Tavon Silas Rowan Kai Jonah Amari Beau Desmond Felix'.split(' ');
const F2 = 'Whitaker Boone Okafor Ramsey Delgado Pruitt Holloway Vance Mercer Tate Lindqvist Barrow Castillo Finch Osei Granger Hale Sutter Navarro Pike Rhodes Kowalski Bishop Tran Ledger Moss Abbott Keene Fontaine Drummond Salas Wynn Oyelaran Colt Bauer Maddox Crane Ibarra Ashby Calloway Dunbar Esposito Farrow Gentry Hatcher Inman Jessup Kincaid Lockett Munoz Nwosu Ortega Pruett Quarles Redmond Stovall Thibault Underhill Varner Winslow Yancey Zeller Bristow Coker Draper Fenner Guidry Hobbs'.split(' ');

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function rnd(S) { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = S.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (S, a, b) => a + Math.floor(rnd(S) * (b - a + 1));
const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
const norm = (S, m, s) => m + s * Math.sqrt(-2 * Math.log(1 - rnd(S))) * Math.cos(6.283185 * rnd(S));
const chance = (S, p) => rnd(S) < p;
const shuffle = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(S, 0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const me = S => S.teams[S.me];
const rate = t => (t.off + t.def) / 2;
const LV = ['MAJOR', 'MID-MAJOR', 'MINOR'];
// Difficulty. up: rating points added to every opponent. floor: no opponent is more than this far below you. lvl: how fast defenders move and react.
// fake: chance a defense disguises its look. riv: how hard other schools recruit. exp: wins the athletic director takes off the goal. kick: speed of the kick meter.
// Taken off the other defense in games played by hand, since real passing accuracy and rare breakaways cost points. Difficulty stays where it was.
const EASE = S => S.dif === 'ext' ? 15 : 18;
const DIF = {
  dyn: { n: 'DYNAMIC', up: 0, floor: 99, lvl: 0, fake: .2, riv: 1, exp: 0, kick: 1 },
  easy: { n: 'EASY', up: -6, floor: 99, lvl: -3, fake: .08, riv: .85, exp: 0, kick: .85 },
  med: { n: 'MEDIUM', up: 0, floor: 99, lvl: 0, fake: .2, riv: 1, exp: 0, kick: 1 },
  hard: { n: 'HARD', up: 2, floor: 10, lvl: 1.5, fake: .3, riv: 1.1, exp: 1, kick: 1.15 },
  ext: { n: 'EXTREME', up: 3, floor: 2, lvl: 3, fake: .4, riv: 1.2, exp: 2, kick: 1.35 }
};
// Dynamic moves after every game you play: up after a win, down after a loss. It stops short of Hard.
const dif = S => { const d = DIF[S.dif] || DIF.dyn; if (d !== DIF.dyn) return d; const a = clamp(S.adapt || 0, -4, 3); return { ...d, up: a < 0 ? a * 1.5 : a * .5, lvl: a < 0 ? a * .75 : a * .35, exp: 0 }; };
const brand = t => t.pres + [5, -5, -8][t.lv];
// Everybody here plays Division I ball, so the football at small schools is closer to the big ones than their names are. class1 is how good the players are, draw is how recruits see the school.
const class1 = v => v < 66 ? v + (66 - v) * .48 : v, draw = t => { const b = brand(t); return b < 74 ? 74 - (74 - b) * .42 : b; }, walkOf = S => { const v = me(S).pres; return clamp(Math.max(v * .62, Math.min(50, 22 + v * .5)), 40, 58); };
const P = (S, id) => S.roster.find(p => p.id === id);
// Tells the newspaper that something happened. It never touches the career's random numbers, and a mistake there never stops the game.
const press = (S, k, x) => { const N = typeof module !== 'undefined' && module.exports ? require('./paper.js') : root.Paper; if (N) try { N.note(API, S, k, x); } catch (e) { N.err = e; } };
const say = (S, t) => { S.news.unshift({ w: S.week, y: S.year, t }); S.news.length = Math.min(S.news.length, 40); };

const PACK = CONFS.map((c, i) => `@${c}|7\n${RAW[i]}`).join('\n');
function parse(txt) {
  const confs = [], teams = [];
  for (const line of String(txt).trim().split(/\r?\n/)) {
    if (line[0] === '@') { const [n, l, k, x] = line.slice(1).split('|'); confs.push({ n, l: +l || 0, k: +k || 0, x: x ? +x || 1 : 0, at: teams.length }); continue; }
    for (const t of line.split(';')) { if (!t.trim()) continue; const [n, m, p, a, b, st] = t.split('|'), c = confs[confs.length - 1]; if (!c || !n || !m || !(+p >= 20 && +p <= 99) || !/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) throw Error('bad team: ' + t); const j = (teams.length - c.at) ^ 1; teams.push({ id: teams.length, n, m, a, b, st: st || '', conf: confs.length - 1, lv: c.l, rv: c.at + j, pres: +p, base: +p, off: +p, def: +p, w: 0, l: 0, cw: 0, cl: 0 }); }
  }
  for (const t of teams) if (!teams[t.rv] || teams[t.rv].conf !== t.conf) t.rv = -1;
  if (teams.length < 48 || /[<>]/.test(txt)) throw Error('not a team file'); return { confs: confs.map(({ at, ...c }) => c), teams };
}
const mkTeams = p => parse(p || PACK).teams;
function mkPlayer(S, pos, pot, yr) {
  const traits = Object.keys(TRAITS);
  // No two players around the program share a last name, so cards stay easy to tell apart.
  const used = new Set([...(S.roster || []), ...(S.board || []), ...(S.pin || [])].map(p => p.n.split(' ').pop())); const free = F2.filter(x => !used.has(x)), ln = pick(S, free.length ? free : F2);
  return { id: S.nid++, n: pick(S, F1) + ' ' + ln, pos, yr, pot: soft(pot), ovr: soft(pot - [0, 13, 8, 5, 3][yr] + norm(S, 0, 2)),
    gpa: +clamp(norm(S, 2.8, .4), 2.05, 4).toFixed(2), mor: ri(S, 58, 75), tr: chance(S, .55) ? pick(S, traits) : '', inj: 0, sus: 0, rs: 0, rsUsed: 0, sit: 0, st: {}, car: {}, from: S.year };
}
// You start short-handed: a quarterback and a kicker for sure, then at least one of each group below with a chance at the others. Walk-ons fill the rest.
// full is for previews, which need every position. yrs caps the class year, so nobody you inherit on a new job is already gone.
function mkRoster(S, pres, full, yrs = 4) {
  S.roster = []; let slots = [];
  if (full) { for (const p of POS) for (let i = 0; i < NEED[p]; i++) slots.push(p); slots.push(pick(S, ['WR', 'RB', 'QB', 'DL', 'LB', 'DB'])); }
  else { const some = (a, c) => { const f = pick(S, a); return a.filter(x => x === f || chance(S, c)); }; slots = ['QB', ...some(['WR', 'TE'], .45), ...some(['RB', 'OL'], .45), ...some(['DL', 'LB', 'DB'], .4), 'K']; }
  const ys = shuffle(S, slots.map((_, i) => 1 + i % yrs));
  // The better the school, the better the players. Every school also has a man or two well above the rest: one who can play now, and often a second, who may still be young.
  // Smaller schools get a little more help across the board, so nobody starts with a whole team of scrubs.
  const low = Math.max(0, 68 - pres), base = class1(pres) + 6 + low * .18 - Math.max(0, pres - 78) * .3, gap = clamp((104 - pres) / 40, .2, 1), up = {}, can = shuffle(S, slots.map((_, i) => i).filter(i => slots[i] !== 'K')), now = can.find(i => ys[i] > 1);
  if (now !== undefined) up[now] = norm(S, 13 + low * .16, 2) * gap; if (chance(S, .6)) { const j = can.find(i => i !== now); if (j !== undefined) up[j] = norm(S, 10 + low * .1, 3) * gap; }
  slots.forEach((p, i) => S.roster.push(mkPlayer(S, p, norm(S, base, 5.5) + (up[i] || 0), ys[i])));
  setMine(S);
}
const avail = p => !p.inj && !p.sus && !p.rs && !p.sit;
function starters(S) {
  const o = {};
  for (const k of POS) o[k] = S.roster.filter(p => p.pos === k && avail(p)).sort((a, b) => b.ovr - a.ovr).slice(0, NEED[k]);
  return o;
}
const isStarter = (S, p) => starters(S)[p.pos].includes(p);
// Ratings run from the mid 30s to 99. Both ends are curved, so each point is harder to reach than the last and a 99 almost never happens.
function soft(v) { return v > 88 ? 88 + 11.4 * (1 - Math.exp(-(v - 88) / 11.4)) : v < 48 ? 48 - 13 * (1 - Math.exp(-(48 - v) / 13)) : v; }
// What each position is made of: [name, weight in the overall rating, what it does in the game].
const ST = ['Stamina', .12, 'Fewer injuries, fresh late.'], SD = ['Stamina', .12, 'Fewer injuries.'], ATT = {
  QB: [['Accuracy', .36, 'Throws land where you aim.'], ['Arm strength', .28, 'How far you can throw.'], ['Poise', .24, 'More time in the pocket.'], ST],
  RB: [['Speed', .3, 'How fast they run.'], ['Power', .24, 'Breaks more tackles.'], ['Hands', .16, 'Catches more passes.'], ['Ball security', .18, 'Fumbles less.'], ST],
  WR: [['Catching', .28, 'Fewer drops, more sky balls.'], ['Speed', .26, 'How fast they run.'], ['Route running', .24, 'Gets more open.'], ['Strength', .1, 'Breaks tackles after a catch.'], ST],
  OL: [['Pass block', .44, 'Holds off the pass rush.'], ['Run block', .44, 'Opens bigger lanes.'], SD],
  DL: [['Pass rush', .36, 'Hurts their passing.'], ['Run stop', .36, 'Hurts their running.'], ['Strip', .16, 'Forces more turnovers.'], SD],
  LB: [['Tackling', .36, 'Hurts their running.'], ['Coverage', .34, 'Hurts their passing.'], ['Ball skills', .18, 'Forces more turnovers.'], SD],
  DB: [['Coverage', .42, 'Hurts their passing.'], ['Tackling', .24, 'Hurts their running.'], ['Ball skills', .22, 'Forces more turnovers.'], SD],
  K: [['Accuracy', .4, 'Easier kicks under 45 yards.'], ['Leg', .36, 'Easier kicks past 45 yards.'], ['Nerve', .24, 'A slower kick marker.']]
}; ATT.TE = ATT.WR;
// Strengths and weaknesses come from the player's id, so they never change, and they average out to the overall rating.
function lean0(p) { const A = ATT[p.pos]; let s = (p.id * 48271 + 977) % 2147483647; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); r(); const d = A.map(() => (r() + r() + r() - 1.5) * 17), m = d.reduce((a, x, i) => a + x * A[i][1], 0) / A.reduce((a, x) => a + x[1], 0); return d.map(x => x - m); }
// p.lo holds the same offsets once a player has been upgraded. The weighted offsets always add up to nothing, so the overall rating stays true.
const lean = p => p.lo || lean0(p);
// The highest overall this program can get out of a player. Training facilities raise it a little.
const capP = (S, p) => (t => t > 93 ? 93 + (t - 93) * .3 : t)(p.pot + fx(S, 'train'));
const attrs = (p, cap = p.pot) => { const d = lean(p), z = lean0(p); return ATT[p.pos].map(([n, , t], i) => ({ n, t, v: soft(p.ovr + d[i]), top: soft(Math.max(cap + z[i], p.ovr + d[i])) })); };
// Skills grow by experience. Playing well fills the XP bar, every level gives one upgrade, and an upgrade adds up to 3 points to one skill, never past its ceiling.
const STEP = 3, xpNeed = l => 80 + 20 * l, xlOf = p => p.xl || (p.xl = [1, 1, 5, 8, 10][p.yr] || 1);
const wSum = p => ATT[p.pos].reduce((a, x) => a + x[1], 0);
const room = (S, p, i) => Math.max(0, capP(S, p) + lean0(p)[i] - p.ovr - lean(p)[i]);
function lift(p, ds) { const s = wSum(p), m = ds.reduce((a, d, i) => a + d * ATT[p.pos][i][1], 0) / s, lo = lean(p); p.lo = lo.map((x, i) => Math.round((x + ds[i] - m) * 1000) / 1000); p.ovr = Math.min(99, p.ovr + m); }
// The most useful upgrade right now, or -1 when every skill is at its ceiling.
function bestUp(S, p) { let b = -1, v = .05; ATT[p.pos].forEach((a, i) => { const x = Math.min(STEP, room(S, p, i)) * a[1]; if (x > v) { v = x; b = i; } }); return b; }
function boost(S, id, i) { const p = P(S, id); if (!p || !p.up) return 'No upgrades left'; const d = Math.min(STEP, room(S, p, i)); if (d < .05) return 'That skill is at its ceiling'; lift(p, ATT[p.pos].map((_, j) => j === i ? d : 0)); p.up--; if (p.up && bestUp(S, p) < 0) p.up = 0; setMine(S); return ''; }
function boostAll(S) { let n = 0; for (const p of S.roster) while (p.up) { const i = bestUp(S, p); if (i < 0) { p.up = 0; break; } boost(S, p.id, i); n++; } return n; }
const upsOf = S => S.roster.reduce((a, p) => a + (p.up || 0), 0);
function addXp(S, p, n) { let l = xlOf(p); p.xp = (p.xp || 0) + n; while (p.xp >= xpNeed(l)) { p.xp -= xpNeed(l); l = ++p.xl; if (bestUp(S, p) >= 0) { p.up = (p.up || 0) + 1; S.lu.push(p.id); } } }
// What one game was worth: a base for playing, a bit for winning, and the rest for how well they did. v is the player's stat score for the game.
function gameXp(p, g, v) { const o = { QB: v * 1.7, RB: v * 3, WR: v * 3.4, TE: v * 4, OL: g.us * 1.2, K: g.us * 1.1 }[p.pos]; return 22 + (g.win ? 12 : 0) + clamp(o === undefined ? (28 - g.them) * 1.1 + v * 6 : o, 0, 80); }
// One attribute as the game uses it. w is what a walk-on gets.
const aval = (p, n, w) => { if (!p) return w; const i = ATT[p.pos].findIndex(a => a[0] === n); return p.ovr + (i < 0 ? 0 : lean(p)[i]) + (p.mor - 60) / 12 - (p.dn || 0); };
function units(S) {
  const s = starters(S), walk = walkOf(S);
  const u = k => { const a = s[k].map(p => p.ovr + (p.mor - 60) / 12 - (p.dn || 0)); while (a.length < NEED[k]) a.push(walk); return a.reduce((x, y) => x + y, 0) / a.length; };
  const ua = (k, n) => { const a = s[k].map(p => aval(p, n, walk)); while (a.length < NEED[k]) a.push(walk); return a.reduce((x, y) => x + y, 0) / a.length; };
  const oc = S.oc ? OCS[S.oc.k] : null, dc = S.dc ? DCS[S.dc.k] : null, ol = S.oc ? S.oc.lv : 0, dl = S.dc ? S.dc.lv : 0;
  const q = u('QB'), r = u('RB'), w = u('WR'), t = u('TE'), o = u('OL'), all = [...s.DL, ...s.LB, ...s.DB], hk = all.length ? all.reduce((a, p) => a + aval(p, p.pos === 'DL' ? 'Strip' : 'Ball skills', walk) - p.ovr, 0) / all.length : 0;
  return { run: r * .45 + o * .45 + t * .1 + (oc ? oc.run * ol : 0), short: q * .4 + w * .25 + t * .2 + o * .15 + (oc ? oc.short * ol : 0), deep: q * .4 + w * .42 + o * .18 + (oc ? oc.deep * ol : 0),
    rd: ua('DL', 'Run stop') * .5 + ua('LB', 'Tackling') * .4 + ua('DB', 'Tackling') * .1 + (dc ? dc.run * dl : 0), pd: ua('DL', 'Pass rush') * .25 + ua('LB', 'Coverage') * .2 + ua('DB', 'Coverage') * .55 + (dc ? dc.pass * dl : 0), hk, k: ua('K', 'Accuracy'), kl: ua('K', 'Leg'), kn: ua('K', 'Nerve') };
}
function setMine(S) { numbers(S); const u = units(S), t = me(S); t.off = (u.run + u.short + u.deep) / 3; t.def = (u.rd + u.pd) / 2; return u; }

/* ---------- career and season set-up ---------- */
function newCareer(o) {
  const pk = parse(o.pack || PACK), S = { v: 2, confs: pk.confs, ch: [], ach: {}, simd: 0, seed: (o.seed || Date.now()) | 0, nid: 1, coach: o.coach || 'Coach', dif: o.dif || 'ext', adapt: 0, year: 1, week: 0, phase: 'pre', d1: 1, me: o.team, teams: pk.teams, roster: [], news: [], cc: 8, fund: 0, rep: 0, sec: 60, tenure: 1,
    fans: 40, fcc: 0, fac: { train: 1, acad: 1, stad: 1 }, oc: null, dc: null, practice: 'mid', board: [], hist: [], legends: [], rec: {}, tot: { w: 0, l: 0, titles: 0, conf: 0, riv: [0, 0] }, slate: 'mid', hot: '', inv: {}, on: {}, led: {}, decl: [] };
  for (const t of S.teams) { t.off = clamp(norm(S, class1(t.pres), 3), 38, 97); t.def = clamp(norm(S, class1(t.pres), 3), 38, 97); }
  S.rep = Math.round(me(S).pres * .6); S.eco = 2; S.fund = Math.min(capOf(S), 60); S.led = { start: S.fund };
  mkRoster(S, me(S).pres); preseason(S); return S;
}
// Facilities run from 1 to 10 boxes. fx turns boxes into the 0 to 5 scale the effects use.
const fx = (S, k) => (S.fac[k] - 1) * 5 / 9;
// Every dollar in or out of the fund is written down, so the MONEY page adds up.
const pay = (S, k, n) => { S.fund -= n; S.led[k] = (S.led[k] || 0) + n; }, earn = (S, k, n) => { S.fund += n; S.led[k] = (S.led[k] || 0) + n; };
// The scholarship fund starts with room for $90K. Raising the limit costs 100 credits a step, as in the original's salary cap.
const CAPUP = 100, CAPSTEP = 20, capOf = S => 90 + CAPSTEP * (S.capL || 0);
function raiseCap(S) { if (S.cc < CAPUP) return 'Not enough credits'; S.cc -= CAPUP; S.capL = (S.capL || 0) + 1; return `The fund can now hold $${capOf(S)}K`; }
function preseason(S) {
  S.week = 0; S.phase = 'pre'; S.fcc = 0; S.lu = []; S.fanr = null; S.po = null; S.g = null; S.ev = null; S.hot = '';
  for (const t of S.teams) Object.assign(t, { w: 0, l: 0, cw: 0, cl: 0, cc: 0, lr: 0, ps: undefined, lw: '', yp: 0, yr: 0, yg: 0, wp: 0, wr: 0 });
  S.recapWk = null; S.tut = []; S.riv = 0; setMine(S); mkBoard(S); mkSched(S); mkGoals(S); rank(S); mkHeis(S); press(S, 'new');
}
function mkGoals(S) {
  S.exp = expWins(S);
  const g = [{ k: 'wins', n: S.exp, t: `Win ${S.exp} regular-season games`, cc: 4 }, { k: 'rival', t: `Beat ${S.teams[S.rival].n} in week ${WEEKS}`, cc: 3 }];
  const more = [{ k: 'gpa', n: 2.6, t: 'Finish with a team GPA of 2.6 or better', cc: 3 }, { k: 'draft', t: 'Send a player to the pros', cc: 3 }, { k: 'class', n: Math.min(clamp(Math.round((me(S).pres - 30) / 13) + 1, 3, 5), Math.max(...S.board.map(r => r.stars))), t: '', cc: 3 }];
  more[2].t = `Sign a ${more[2].n}-star recruit${more[2].n < 5 ? ' or better' : ''}`;
  g.push(pick(S, more)); S.goals = g.map(x => ({ ...x, done: 0 }));
}
function expWins(S) {
  const t = me(S), opp = S.sched.map((_, i) => myGame(S, i)).filter(Boolean).map(g => S.teams[g.h === S.me ? g.a : g.h]), avg = opp.reduce((a, x) => a + x.pres, 0) / opp.length;
  // Your first team at a school is short-handed, so the school asks for less that year.
  const thin = (S.tenure || 0) <= 1 ? clamp(t.pres - rate(t) - 3, 0, 20) * .9 : 0;
  return clamp(Math.round(opp.length / (1 + Math.exp(-(t.pres - thin - avg) / 13)) + .2) - dif(S).exp, 3, 11);
}
const regoal = S => { S.exp = expWins(S); const g = S.goals.find(x => x.k === 'wins'); if (g) { g.n = S.exp; g.t = `Win ${S.exp} regular-season games`; } };
function setSlate(S, k) { if (k === S.slate) return; const g = S.goals[2]; S.slate = k; mkSched(S); mkGoals(S); S.goals[2] = g; rank(S); }
// Conference rounds fill the end of the season and the last one is the rivalry round. Everyone without a conference game that week plays someone from outside.
function mkSched(S) {
  S.black = S.nob = null;
  const wk = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12], sc = Array.from({ length: WEEKS }, () => []), idle = Array.from({ length: WEEKS }, () => []), T = S.teams, met = T.map(() => new Set()), add = (w, a, b) => { sc[w].push([a, b]); met[a].add(b); met[b].add(a); };
  S.confs.forEach((c, ci) => {
    let ids = T.filter(t => t.conf === ci).map(t => t.id); if (!c.k || ids.length < 4) { wk.forEach(w => idle[w].push(...ids)); return; }
    if (ids.includes(S.me)) ids = [S.me, ...ids.filter(i => i !== S.me)];
    const seen = new Set(), a = []; for (const i of ids) if (!seen.has(i)) { const v = T[i].rv, r = ids.includes(v) && !seen.has(v) ? v : [ids.find(j => !seen.has(j) && j !== i && !ids.includes(T[j].rv)), ids.find(j => !seen.has(j) && j !== i)].find(x => x !== undefined); seen.add(i); if (r !== undefined) seen.add(r); a.push([i, r === undefined ? -1 : r]); }
    let arr = a.map(x => x[0]).concat(a.map(x => x[1]).reverse()); const m = arr.length, rounds = []; for (let r = 0; r < m - 1; r++) { const g = []; for (let i = 0; i < m / 2; i++) g.push([arr[i], arr[m - 1 - i]]); rounds.push(g); arr = [arr[0], arr[m - 1], ...arr.slice(1, m - 1)]; }
    const k = Math.min(c.k, m - 1), use = [...shuffle(S, rounds.slice(1)).slice(0, k - 1), rounds[0]], slots = wk.slice(-k); wk.forEach(w => { const r = slots.indexOf(w); if (r < 0) { idle[w].push(...ids); return; } for (const [x, y] of use[r]) x < 0 || y < 0 ? idle[w].push(Math.max(x, y)) : add(w, x, y); });
  });
  const mine = rate(me(S)), shift = { easy: -14, mid: 0, hard: 14 }[S.slate];
  for (const w of wk) {
    const spare = [], pool = shuffle(S, idle[w]), ok = (a, b) => !met[a].has(b) && (T[a].conf !== T[b].conf || !S.confs[T[a].conf].k); const at = pool.indexOf(S.me);
    if (at >= 0) { pool.splice(at, 1); const o = pool.filter(b => ok(S.me, b)).sort((a, b) => Math.abs(rate(T[a]) - mine - shift) - Math.abs(rate(T[b]) - mine - shift)); if (o.length) { const b = o[ri(S, 0, Math.min(3, o.length - 1))]; pool.splice(pool.indexOf(b), 1); add(w, S.me, b); } }
    // Strong independents play a schedule that matches their name.
    for (const a of pool.filter(i => !S.confs[T[i].conf].k && T[i].pres >= 80)) { if (!pool.includes(a)) continue; const b = pool.filter(b => b !== a && ok(a, b)).sort((x, y) => Math.abs(T[x].pres - T[a].pres) - Math.abs(T[y].pres - T[a].pres))[0]; if (b !== undefined) { pool.splice(pool.indexOf(a), 1); pool.splice(pool.indexOf(b), 1); add(w, a, b); } }
    while (pool.length > 1) { const a = pool.pop(), up = chance(S, .3); let j = pool.findIndex(b => ok(a, b) && Math.abs(T[a].lv - T[b].lv) === (up ? 1 : 0)); if (j < 0) j = pool.findIndex(b => ok(a, b)); if (j >= 0) add(w, a, pool.splice(j, 1)[0]); else spare.push(a); }
    pairUp(S, sc[w], [...spare, ...pool], met, ok);
  }
  S.sched = homes(S, sc);
  const rg = myGame(S, WEEKS - 1); let lw = WEEKS - 1; while (lw > 0 && !myGame(S, lw)) lw--; const lg = rg || myGame(S, lw); S.rival = !lg ? S.me ? 0 : 1 : lg.h === S.me ? lg.a : lg.h;
}
// Teams left over in a week take the place of two teams who were going to play each other, so everyone gets a game.
function pairUp(S, G, left, met, ok) {
  const put = (a, b) => { G.push([a, b]); met[a].add(b); met[b].add(a); }; while (left.length > 1) {
    const x = left.pop(), y = left.pop(); if (ok(x, y)) { put(x, y); continue; }
    const free = (a, b) => a !== S.me && b !== S.me && (S.teams[a].conf !== S.teams[b].conf || !S.confs[S.teams[a].conf].k), i = G.findIndex(([a, b]) => free(a, b) && (ok(x, a) && ok(y, b) || ok(x, b) && ok(y, a))); if (i < 0) continue;
    const [a, b] = G.splice(i, 1)[0], z = ok(x, a) && ok(y, b); met[a].delete(b); met[b].delete(a); put(x, z ? a : b); put(y, z ? b : a);
  }
}
// Who plays at home. You go back and forth, rivalry games change sides every year, minor schools travel to major ones, and nobody ends up with nearly all their games at home or on the road.
function homes(S, sc) {
  const T = S.teams, up = (x, y) => (T[x].lv === 2) - (T[y].lv === 2), bal = T.map(() => 0), me1 = sc.flat().filter(g => g.includes(S.me)).map(g => g[0] === S.me ? g[1] : g[0]), n = me1.length, H = me1.map((_, k) => k % 2 === 0 !== (S.year % 2 === 0 && k >= n - 2)); let k = 0; const set = (h, a, fix) => { bal[h]++; bal[a]--; return { h, a, fix }; };
  // A minor school travels to a major one. Yours trades places with another game outside the conference, or one inside it, so you keep as many home games.
  let cs = 0; const out = me1.map((o, i) => i < n - 1 && (T[o].conf !== me(S).conf || !S.confs[T[o].conf].k)); me1.forEach((o, i) => { const u = up(o, S.me); if (!u || !out[i] || H[i] === u > 0) return; const at = c => me1.findIndex((q, j) => j < n - 1 && (c || out[j]) && H[j] === u > 0 && up(q, S.me) !== u); let j = at(0); if (j < 0 && !cs) { j = at(1); cs = 1; } if (j >= 0) { H[j] = H[i]; H[i] = u > 0; } });
  const G = sc.map((w, i) => w.map(g => { const [x, y] = g; if (g.includes(S.me)) { const o = x === S.me ? y : x, home = H[k++]; return home ? set(S.me, o, 1) : set(o, S.me, 1); } return i === WEEKS - 1 && S.teams[x].rv === y ? (S.year + Math.min(x, y)) % 2 ? set(x, y, 1) : set(y, x, 1) : up(x, y) ? up(x, y) > 0 ? set(y, x, 2) : set(x, y, 2) : g; }));
  const all = G.map(w => w.map(g => { if (g.fix) return g; const [x, y] = g, c = chance(S, .5), d = bal[x] - bal[y]; return d < 0 || !d && c ? set(x, y, 0) : set(y, x, 0); }));
  for (let z = 0; z < 4; z++) for (const w of all) for (const g of w) if (!g.fix && bal[g.h] - bal[g.a] > 2 || g.fix === 2 && (bal[g.h] > 4 || bal[g.a] < -4)) { bal[g.h] -= 2; bal[g.a] += 2; [g.h, g.a] = [g.a, g.h]; }
  return all.map(w => w.map(({ h, a }) => ({ h, a })));
}
const myGame = (S, w = S.week) => (S.sched[w] || []).find(g => g.h === S.me || g.a === S.me);

/* ---------- rankings: every point is explainable ---------- */
// Every played game, with the winning margin limited to 24 and home field removed.
function games(S, fin) {
  const G = [], add = (g, neu) => { if (g && g.s && !g.bye && g.a !== null) G.push({ h: g.h, a: g.a, m: clamp(g.s[0] - g.s[1] - (neu ? 0 : 2.5), -24, 24), hw: g.s[0] > g.s[1], neu }); };
  for (const w of S.sched || []) for (const g of w) add(g, 0); const po = S.po; if (po) { for (const g of po.ccs || []) add(g, 1); if (fin) { for (const b of [po, po.other]) if (b) (b.rounds || []).forEach((r, i) => r.forEach(g => add(g, i >= b.home))); for (const g of [po.bowl, ...(po.slate || [])]) add(g, 1); } } return G;
}
// The score is the sum of these parts, kept on each team as t.rk so the game can show them:
//  p strength (points better than the 25th team, from margins and who they came against; starts from the school's name and fades)
//  r record (each win counts for how hard it was, each loss for how easy the game was)
//  l losses (every loss costs more than the one before; staying unbeaten adds a little)   m last week's score, so one odd result does not flip the list
//  s schedule (average strength of the opponents so far)   q big wins and bad losses   c conference title
const LOSS = [0, 1.2, 3, 5.6, 9.2, 13.5, 18, 22, 26, 30, 34, 38, 42, 46], RW = 3.2;
function rank(S, fin) {
  const T = S.teams, G = games(S, fin), wk = S.week, w0 = 6 * Math.max(0, 1 - wk / 10) + .7, pr = T.map(t => (t.pres - 62) * .6), P0 = pr.slice(), by = T.map(() => []);
  for (const g of G) { by[g.h].push([g.a, g.m, g.hw, g.neu ? 0 : 1]); by[g.a].push([g.h, -g.m, !g.hw, g.neu ? 0 : -1]); }
  let p = P0; for (let k = 0; k < 16; k++) p = p.map((_, i) => { let x = w0 * pr[i]; for (const [o, m] of by[i]) x += m + p[o]; return x / (w0 + by[i].length); });
  const lists = [T.filter(t => t.lv < 2), T.filter(t => t.lv === 2)]; S.ord = lists.map((L, li) => {
    if (!L.length) return []; const so = L.map(t => p[t.id]).sort((x, y) => y - x), ref = so[Math.min(24, L.length - 1)], mid = so[L.length >> 1], big = new Set(L.slice().sort((x, y) => p[y.id] - p[x.id]).slice(0, 25).map(t => t.id)), low = so[Math.min(L.length - 1, Math.floor(L.length * .55))];
    for (const t of L) {
      const g = by[t.id]; let r = 0, sos = 0, q = 0; for (const [o, , won, hf] of g) { const e = 1 / (1 + Math.exp(-(ref + hf * 2.5 - p[o]) / 6.5)); r += won ? 1 - e : -e; sos += p[o]; if (won && big.has(o)) q += 1.2; if (!won && p[o] < low) q -= 1.5; }
      const c = t.cc ? [3, 2, 2][t.lv] : 0, d = x => Math.round(x * 10) / 10; const nl = g.filter(x => !x[2]).length; t.rk = { p: d((p[t.id] - ref) * .5), r: d(r * RW), l: d(nl ? -LOSS[Math.min(13, nl)] : g.length > 5 ? 2 : 0), s: d(g.length ? (sos / g.length - mid) * .14 * Math.min(1, g.length / 5) : 0), q: d(q * .8), c, m: 0 }; t.sc = t.rk.p + t.rk.r + t.rk.l + t.rk.s + t.rk.q + t.rk.c; if (!fin && t.ps !== undefined && g.length > 1) { t.rk.m = d((t.ps - t.sc) * .2); t.sc += t.rk.m; } t.nt = '';
      const all = by[t.id].length ? g.map(x => p[x[0]]) : (S.sched || []).flat().filter(x => x.h === t.id || x.a === t.id).map(x => p[x.h === t.id ? x.a : x.h]); t.ss = all.length ? all.reduce((x, y) => x + y, 0) / all.length : -99;
    }
    L.slice().sort((x, y) => y.ss - x.ss).forEach((t, i) => { t.sr = i + 1; delete t.ss; }); const o = L.slice().sort((x, y) => y.sc - x.sc || y.pres - x.pres);
    // Close calls: the head-to-head winner goes ahead, then whoever did better against shared opponents.
    for (let z = 0; z < 2; z++) for (let i = 0; i + 1 < Math.min(o.length, 40); i++) { const A = o[i], B = o[i + 1], gap = A.sc - B.sc; if (gap > 1.6) continue; const h = by[A.id].filter(x => x[0] === B.id), wins = h.filter(x => x[2]).length; let sw = h.length && wins * 2 < h.length ? `Ahead of ${A.n}: won the game between them.` : ''; if (!h.length && gap < .8) { const av = t => { const m = {}; for (const [q, x] of by[t.id]) m[q] = x; return m; }, a = av(A), b = av(B), k = Object.keys(a).filter(q => q in b); if (k.length > 1 && k.reduce((x, q) => x + b[q] - a[q], 0) / k.length > 7) sw = `Ahead of ${A.n}: did better against the same opponents.`; } if (sw) { o[i] = B; o[i + 1] = A; B.nt = sw; const x = A.sc; A.sc = B.sc; B.sc = x; } }
    order2(o, by);
    // A team that lost this week does not jump a team that was ahead of it and did not lose.
    if (!fin) for (let z = 0; z < 6; z++) for (let i = 0; i + 1 < o.length; i++) { const A = o[i], B = o[i + 1]; if (A.lw === 'L' && B.lw !== 'L' && B.lr && A.lr && B.lr < A.lr) { o[i] = B; o[i + 1] = A; const x = A.sc; A.sc = B.sc; B.sc = x; B.nt = `Stays ahead of ${A.n}, who lost.`; } }
    return o.map(t => t.id);
  });
  if (fin) for (const b of [S.po, S.po.other]) if (b && b.win >= 0) { const L = S.ord[+(T[b.win].lv === 2)], f = b.rounds[b.n - 1][0], ru = f.h === b.win ? f.a : f.h; for (const x of [ru, b.win]) { L.splice(L.indexOf(x), 1); L.unshift(x); } }
  S.order = S.ord[+(me(S).lv === 2)]; S.pw = p.map(x => Math.round(x * 10) / 10);
}
// Late in the year an unbeaten major team is ahead of everyone with two losses, and a team with fewer losses is ahead of a team near it that it beat.
function order2(o, by) {
  const net = (B, A) => by[B.id].reduce((x, g) => x + (g[0] === A.id ? g[2] ? 1 : -1 : 0), 0), why = (B, A) => B.l >= A.l ? '' : !B.l && A.l > 1 && !B.lv && by[B.id].length > 6 ? 'unbeaten.' : B.lv <= A.lv && A.sc - B.sc < 6 && net(B, A) > 0 ? 'won the game between them.' : '';
  for (let i = 0, z = 0; i < Math.min(o.length, 40) && z < 200;) { const A = o[i], j = o.findIndex((B, j) => j > i && j < i + 40 && why(B, A)); if (j < 0) { i++; continue; } z++; const B = o[j], v = o.slice(i, j + 1).map(t => t.sc); B.nt = `Ahead of ${A.n}: ${why(B, A)}`; o.splice(j, 1); o.splice(i, 0, B); v.forEach((x, q) => { o[i + q].sc = x; }); }
}
const rankOf = (S, id) => S.ord[+(S.teams[id].lv === 2)].indexOf(id) + 1 || 999; // 999: just changed level, ranked next season
// The number shown next to a name. The minor schools have their own list, so a major team does not see "#3" on one of them.
const seenRank = (S, id) => S.teams[id].lv === 2 && me(S).lv < 2 ? 999 : rankOf(S, id);
// What the next result does to the record part of your score: [points for a win, points for a loss].
function stakes(S, g) { const mine = g.h === S.me, o = mine ? g.a : g.h, L = S.order.map(i => S.pw[i]).sort((a, b) => b - a), ref = L[Math.min(24, L.length - 1)], e = 1 / (1 + Math.exp(-(ref + (S.phase === 'post' ? 0 : mine ? 2.5 : -2.5) - S.pw[o]) / 6.5)); const n = me(S).l; return [(1 - e) * RW, -e * RW - (LOSS[Math.min(13, n + 1)] - LOSS[Math.min(13, n)])]; }

/* ---------- team stats for the match-up screen ---------- */
function allGames(S) { const po = S.po, G = (S.sched || []).flat().slice(); if (po) { G.push(...(po.ccs || [])); for (const b of [po, po.other]) if (b) G.push(...(b.rounds || []).flat()); if (po.bowl) G.push(po.bowl); G.push(...(po.slate || [])); } return G.filter(g => g.s && !g.bye && g.a !== null && g.a !== undefined); }
// Points, yards, form and results against ranked teams, with each team's place among its own level (major or minor).
function teamStats(S, ids) {
  const X = S.teams.map(() => ({ g: 0, pf: 0, pa: 0, f: [], v: [0, 0], best: null })); for (const g of allGames(S)) for (const [a, b, x, y] of [[g.h, g.a, g.s[0], g.s[1]], [g.a, g.h, g.s[1], g.s[0]]]) { const t = X[a], r = rankOf(S, b), k = r <= 25 && S.teams[b].lv < 2 === S.teams[a].lv < 2; t.g++; t.pf += x; t.pa += y; t.f.push(x > y ? 'W' : 'L'); if (k) t.v[x > y ? 0 : 1]++; if (x > y && k && (!t.best || r < t.best[0])) t.best = [r, b]; }
  const mine = S.roster.reduce((o, p) => { o[0] += p.st.py || 0; o[1] += p.st.ry || 0; return o; }, [me(S).wp || 0, me(S).wr || 0]);
  return ids.map(id => { const x = X[id], L = S.ord[+(S.teams[id].lv === 2)], n = x.g || 1, at = f => 1 + L.filter(i => X[i].g && f(X[i]) > f(x)).length, t = S.teams[id], me1 = id === S.me; let st = 0; for (let i = x.f.length - 1; i >= 0 && x.f[i] === x.f[x.f.length - 1]; i--) st++;
    return { g: x.g, ppg: x.pf / n, opp: x.pa / n, ppgR: at(z => z.pf / z.g), oppR: at(z => -z.pa / z.g), py: me1 ? mine[0] / n : t.yg ? t.yp / t.yg : 0, ry: me1 ? mine[1] / n : t.yg ? t.yr / t.yg : 0, form: x.f.slice(-5), streak: x.f.length ? x.f[x.f.length - 1] + st : '-', v25: x.v, best: x.best }; });
}

/* ---------- recruiting ---------- */
// How it runs: every week you get hours to pitch, visit and scout. Each recruit has a decision date somewhere in the season or on signing day.
// On that date they pick from the schools still in it, and the more interest you have, the better your chance. Reach 100 first and they commit on the spot.
// Interest comes from your school's name and conference, so blue-chip players rarely listen to small schools. Each recruit also hears from up to four others.
const PULL = [0, 48, 57, 67, 78, 94];
const pull = (S, r) => clamp(1 - Math.max(0, PULL[r.stars] - draw(me(S))) / 42, .3, 1);
// The ceiling a player with this many stars usually has.
const potOf = n => [0, 68, 72.5, 78, 84, 92][n];
// Average stars of the players who listen to you. It climbs slower among the good majors and faster again at the very top, so only the giants get their pick of the blue-chip players.
// How many of each star a school hears from, 1 to 5, out of 100. Minor schools never see a 5-star. In the other two levels it climbs with the name of the school.
const LIST = [[[60, 0, 12, 52, 30, 6], [75, 0, 4, 48, 36, 12], [85, 0, 0, 36, 40, 24], [92, 0, 0, 20, 40, 40], [97, 0, 0, 8, 32, 60]], [[50, 6, 30, 44, 18, 2], [65, 3, 22, 47, 24, 4], [78, 0, 14, 46, 33, 7]], [[50, 20, 45, 30, 5, 0]]];
const oddsAt = t => { const L = LIST[t.lv], n = L.findIndex(a => t.pres <= a[0]); if (n < 1) return L[n ? L.length - 1 : 0].slice(1); const a = L[n - 1], b = L[n], u = (t.pres - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * u); }, starsAt = t => oddsAt(t).reduce((a, v, k) => a + v * (k + 1), 0) / 100, starFor = (S, t) => { let x = rnd(S) * 100; const o = oddsAt(t); for (let k = 0; k < 5; k++) if ((x -= o[k]) < 0) return k + 1; return t.lv === 2 ? 4 : 5; };
function mkBoard(S) {
  const mine = brand(me(S)), dm = draw(me(S)), lv = me(S).lv; S.board = []; const all = S.teams.filter(t => t.id !== S.me), sts = [...new Set(S.teams.map(t => t.st).filter(Boolean))];
  const pos = shuffle(S, [...POS, ...POS, 'WR', 'OL', 'DL', 'LB', 'DB', 'QB']);
  for (let i = 0; i < 24; i++) {
    const stars = Math.min(lv === 2 ? 4 : 5, starFor(S, me(S)) + (S.on.camp && i >= 17 && i < 20 ? 1 : 0)), pot = norm(S, potOf(stars) + (stars > 3 ? clamp((mine - 92) * .24, 0, 2.2) : 0), 4.5), w = shuffle(S, Object.keys(WANTS)), pl = mkPlayer(S, pos[i], pot, 1), near = chance(S, .3) ? 1 : 0;
    let near4 = shuffle(S, all.filter(t => Math.abs(draw(t) - PULL[stars] - 4) < 12)).slice(0, 4); if (near4.length < 2) near4 = shuffle(S, all.slice().sort((a, b) => stars > 3 ? b.pres - a.pres : a.pres - b.pres).slice(0, 12)).slice(0, 4);
    const tops = near4.map(t => [t.id, ri(S, 14, 38)]).sort((a, b) => b[1] - a[1]), hs = sts.length ? near && me(S).st ? me(S).st : pick(S, sts.filter(x => x !== me(S).st)) : '';
    S.board.push({ ...pl, stars, w: w.slice(0, 2), db: chance(S, .4) ? w[2] : '', i: Math.round(clamp(30 + (dm - PULL[stars]) * .9 + near * 5 + pipeOf(S, pos[i]) + norm(S, 0, 6), 3, 60)), tops, ri: tops[0][1], rv: tops[0][0], sc: S.on.scout ? 1 : 0, cm: decDay(S, stars), pw: 0, off: 0, vis: 0, st: 'open', near, hs });
  }
  S.hours = hoursOf(S); S.rt = 0; for (const t of S.teams) { let c = 0; for (let k = 2 + ri(S, 0, 2); k > 0; k--) c += CPT[t.lv ? starFor(S, t) : clamp(Math.round(norm(S, Math.min(4.2, (brand(t) - 31) / 13), .8)), 1, 5)]; t.cp = c; }
}
// Your class against everyone else's, by the stars signed so far.
const CPT = [0, 1, 2, 4, 7, 11], classPts = S => S.board.filter(r => r.st === 'signed').reduce((a, r) => a + CPT[r.stars], 0);
const classRank = S => { const f = S.phase === 'pre' || S.phase === 'week' || S.phase === 'post' ? Math.min(1, ((S.rt || 0) + 1) / 16) : 1, m = classPts(S), minor = me(S).lv === 2; return 1 + S.teams.filter(t => t.id !== S.me && (t.lv === 2) === minor && Math.floor((t.cp || 0) * f) > m).length; };
// Decision date in weeks; 99 is signing day. Blue-chip players wait longer.
function decDay(S, stars) { const x = rnd(S) + (stars > 3 ? .12 : 0); return x < .18 ? ri(S, 3, 6) : x < .48 ? ri(S, 7, 10) : x < .66 ? ri(S, 11, 13) : 99; }
// Position pipeline: players you sent to the pros in the last three years make recruits at that position listen sooner.
const drafted = (S, pos, n = 3) => S.hist.slice(0, n).filter(h => h.team === S.me).flatMap(h => h.draft).filter(d => d.pos === pos).length;
const pipeOf = (S, pos) => Math.min(12, drafted(S, pos) * 4) + (S.on.pipe && drafted(S, pos, 1) ? 10 : 0);
// What scouting shows about a recruit's ceiling compared with the stars.
const gem = r => { const d = r.pot - potOf(r.stars); return d > 4 ? 'HIDDEN GEM' : d < -4.5 ? 'BUST RISK' : ''; };
// Dealbreaker: this recruit stops at 70 interest until that part of your program improves.
const blocked = (S, r) => !!r.db && fit(S, r, r.db) < .34;
// Adds interest and keeps that promise: a stuck recruit never climbs past 70, and never drops because of it.
const warm = (S, r, n) => { r.i = blocked(S, r) ? Math.max(r.i, Math.min(70, r.i + n)) : r.i + n; };
const lead = r => { r.tops.sort((a, b) => b[1] - a[1]); r.ri = Math.round(r.tops[0][1]); r.rv = r.tops[0][0]; };
// Lists shrink during the season: top 5, then top 3, then two finalists.
function trim(S, r, n) { lead(r); r.tops = r.tops.slice(0, n - 1); }
// Your chance if they decided right now.
function pickPc(S, r) { if (!r.off || spots(S) <= 0) return 0; const w = x => Math.exp(x / 9), a = w(r.i); return clamp(a / (a + r.tops.reduce((s, t) => s + w(t[1]), 0)), .01, .97); }
function commit(S, r) {
  if (chance(S, pickPc(S, r))) { sign(S, r); return 1; } const w = r.tops.map(t => Math.exp(t[1] / 9)); let x = rnd(S) * w.reduce((a, b) => a + b, 0), k = 0; while (k < w.length - 1 && (x -= w[k]) > 0) k++;
  r.st = 'lost'; r.rv = r.tops[k][0]; r.ri = Math.round(r.tops[k][1]); if (r.off || r.i > 45) say(S, `${r.stars}-star ${r.pos} ${r.n} picks ${S.teams[r.rv].n}.`); return 0;
}
function sign(S, r) { r.st = 'signed'; pay(S, 'rec', COST[r.stars]); say(S, `${r.stars}-star ${r.pos} ${r.n} commits to you.`); }
// One week passes: rivals pitch too, lists shrink, and anyone whose date has come decides. Runs in the regular season and after every playoff round.
function recTick(S, won) {
  S.rt = (S.rt || 0) + 1; const D = dif(S).riv; for (const r of S.board) if (r.st === 'open') {
    if (r.cm === undefined) r.cm = 99; if (r.vis && r.vw === S.rt - 1 && won) warm(S, r, 10); for (const t of r.tops) t[1] = Math.min(99, t[1] + (ri(S, 1, 5) + (r.off ? 0 : .5)) * D * (S.rt > 9 ? .3 : .8) * (t[1] > 80 ? .5 : 1)); lead(r); r.pw = 0;
    if (S.rt === 6) trim(S, r, 3); if (S.rt === 10) trim(S, r, 2); decide(S, r); if (r.st === 'open' && r.cm <= S.rt) commit(S, r);
  } S.hours = hoursOf(S); S.tut = [];
}
// Signing day: everyone still undecided puts on a hat. The list is kept so the screen can show it.
function signDay(S) {
  if (S.phase === 'sign') return; S.phase = 'sign'; for (const o of S.pout) if (!o.d) keep(S, o.id, false); S.sd = []; for (const r of S.board.filter(r => r.st === 'open').sort((a, b) => b.off - a.off || b.stars - a.stars || b.i - a.i)) { const pc = pickPc(S, r), ok = commit(S, r); if (r.off || r.i > 45) S.sd.push({ id: r.id, ok, rv: r.rv, pc }); }
  const g = S.goals.find(x => x.k === 'class'); if (g && !g.done && S.tenure && S.board.some(r => r.st === 'signed' && r.stars >= g.n)) { g.done = 1; S.cc += g.cc; say(S, `Goal met on signing day: ${g.t}.`); } press(S, 'sign');
}
const hoursOf = S => 4 + (me(S).pres >= 80 ? 1 : 0) + (S.on.hrs || 0) + (S.on.asst || 0);
function fit(S, r, w) {
  const t = me(S), dep = S.roster.filter(p => p.pos === r.pos && p.yr < 4).length;
  return { play: dep < NEED[r.pos] ? 1 : dep === NEED[r.pos] ? .5 : 0, win: clamp((t.w - t.l + 2) / 6, 0, 1), school: clamp(fx(S, 'acad') / 3 + (teamGpa(S) - 2.3) / 2, 0, 1), gear: clamp(fx(S, 'train') / 3 + t.pres / 250, 0, 1), pros: clamp(S.legends.filter(l => l.rd < 4).length / 5 + t.pres / 220, 0, 1), home: r.near ? 1 : .15 }[w];
}
// Money held for offers that are still out: recruits, and portal bids while the portal is open.
const reserved = S => S.board.filter(r => r.off && r.st === 'open').reduce((a, r) => a + COST[r.stars], 0) + (S.phase === 'portal' ? S.pin.reduce((a, p) => a + (p.off && !p.st8 ? bidCost(p, p.off) : 0), 0) : 0);
const spots = S => CAP - S.roster.filter(p => p.yr < 4 || p.rs).length - S.board.filter(r => r.st === 'signed').length;
const nilOf = r => r.stars > 3 ? 6 : r.stars > 1 ? 4 : 2;
// Chance to flip a recruit who already picked another school. One try per recruit each week, before the season ends.
const flipPc = (S, r) => clamp(.04 + r.i / 260 + (r.off ? .04 : 0) + (pull(S, r) - .5) * .16 - (dif(S).riv - 1) * .2, .03, .45);
function flip(S, r) {
  if (r.fw === S.rt) return 'You already tried this week'; if (S.hours < 2) return 'A flip takes 2 hours'; if (COST[r.stars] > S.fund - reserved(S)) return 'Not enough in the scholarship fund'; if (spots(S) <= 0) return 'No roster spot next season';
  S.hours -= 2; r.fw = S.rt; if (!chance(S, flipPc(S, r))) { r.i = Math.min(100, r.i + 5); return `${r.n} is sticking with ${S.teams[r.rv].n} for now.`; }
  r.st = 'signed'; r.i = 100; pay(S, 'rec', COST[r.stars]); say(S, `You flipped ${r.stars}-star ${r.pos} ${r.n} from ${S.teams[r.rv].n}!`); return '';
}
function recruit(S, id, act) {
  const r = S.board.find(x => x.id === id); if (r && r.st === 'lost' && act === 'flip') return flip(S, r); if (!r || r.st !== 'open') return 'Already decided';
  const i0 = r.i; if (r.i >= 70 && /^(nil|prom|pitch|visit)/.test(act) && blocked(S, r)) return r.db === 'home' ? 'Stuck at 70: you are too far from home' : 'Stuck at 70 until their must-have improves'; if (r.i >= 100 && /^(nil|prom|pitch|visit)/.test(act)) return r.off ? 'No roster spot next season' : 'They are ready to sign. Make the offer';
  if (act === 'nil') { const c = nilOf(r); if ((r.nil || 0) > 1) return 'Two deals is the limit'; if (S.fund - reserved(S) < c) return 'Not enough in the scholarship fund'; pay(S, 'nil', c); r.nil = (r.nil || 0) + 1; r.i += Math.round((r.nil > 1 ? 6 : 11) * pull(S, r)); if (r.i > 70 && blocked(S, r)) r.i = 70; decide(S, r); return ''; }
  if (act === 'prom') { if (r.prom) return 'Already promised'; r.prom = 1; r.i += Math.round((r.w.includes('play') ? 14 : 8) * pull(S, r)); if (r.i > 70 && blocked(S, r)) r.i = 70; decide(S, r); return ''; }
  const need = act === 'visit' ? 2 : act === 'offer' ? 0 : 1; if (S.hours < need) return 'No recruiting hours left this week';
  if (act === 'offer') { if (r.off) { r.off = 0; r.i = Math.max(0, r.i - 14); return ''; } if (COST[r.stars] > S.fund - reserved(S)) return 'Not enough in the scholarship fund'; if (spots(S) <= 0) return 'No roster spot next season'; r.off = 1; r.i += Math.round(10 * pull(S, r)); }
  if (act === 'scout') { if (r.sc) return 'Already scouted'; r.sc = 1; }
  if (act.startsWith('pitch')) { if ((r.pw || 0) > 1) return 'They have heard enough this week'; r.pw = (r.pw || 0) + 1; const w = r.w[+act[5]]; const f = fit(S, r, w); r.i += Math.max(1, Math.round((2.5 + f * 6.5 + rnd(S) * 2.5) * pull(S, r))); }
  if (act === 'visit') { if (r.vis) return 'Visit already used'; const g = myGame(S); if (!['post', 'portal'].includes(S.phase) && (!g || g.h !== S.me)) return 'Visits need a home game this week'; r.vis = 1; r.i += Math.round(13 * pull(S, r)); r.vw = S.rt || 0; }
  if (r.i > 70 && blocked(S, r)) { r.i = Math.max(70, i0); } S.hours -= need; decide(S, r); return '';
}
// The most useful next step with one recruit, and a week of recruiting done for you. It never spends NIL money or makes promises.
const homeWk = S => { const g = myGame(S); return ['post', 'portal'].includes(S.phase) || !!g && g.h === S.me; };
function bestMove(S, r) {
  if (r.st !== 'open') return ''; if (!r.off) return spots(S) > 0 && COST[r.stars] <= S.fund - reserved(S) ? 'offer' : ''; if (r.i >= 100 || r.i >= 70 && blocked(S, r)) return '';
  if (!r.vis && S.hours > 1 && homeWk(S)) return 'visit'; return (r.pw || 0) < 2 && S.hours > 0 ? fit(S, r, r.w[0]) >= fit(S, r, r.w[1]) ? 'pitch0' : 'pitch1' : '';
}
// Who is worth the time: better players, positions you are short at, and races you can still win.
const worth = (S, r) => (r.off ? 18 : 0) + r.stars * 10 + r.i - r.ri * .7 + (fit(S, r, 'play') + (S.board.some(q => q.st === 'signed' && q.pos === r.pos) ? -1 : 0)) * 8;
const targets = S => { const out = S.board.filter(r => r.off && r.st === 'open').length; return S.board.filter(r => r.st === 'open' && bestMove(S, r) && (r.off || out <= spots(S))).sort((a, b) => worth(S, b) - worth(S, a)); };
const canRec = S => ['pre', 'week', 'post', 'portal'].includes(S.phase) && S.hours > 0 && targets(S).length > 0;
function autoRec(S) { const h = S.hours, who = []; for (let n = 0; n < 40 && S.hours > 0; n++) { const r = targets(S)[0]; if (!r || recruit(S, r.id, bestMove(S, r))) break; if (!who.includes(r.n)) who.push(r.n); } return { h: h - S.hours, who }; }
function decide(S, r) {
  if (r.st !== 'open') return; r.i = Math.min(r.i, 100);
  if (r.i >= 100 && r.off && spots(S) > 0) sign(S, r);
}

/* ---------- grades, practice, tutoring ---------- */
const teamGpa = S => S.roster.reduce((a, p) => a + p.gpa, 0) / Math.max(1, S.roster.length);
// Grades move with every game, playoffs and bowls too, so tutors work as long as there is a week to come.
const gradeWk = S => ['pre', 'week'].includes(S.phase) || S.phase === 'post' && !!postGame(S);
const tutorsOf = S => 2 + Math.floor(fx(S, 'acad') + .01);
function gpaDelta(S, p, bye) {
  let d = { hard: -.13, mid: -.07, study: .09 }[S.practice] + fx(S, 'acad') * .012 + (p.tr === 'Scholar' ? .04 : p.tr === 'Partier' ? -.04 : 0);
  if (bye) d += .15; if (p.sus || p.inj || p.rs) d += .1; return d;
}
const risk = (S, p) => { const n = p.gpa + gpaDelta(S, p, S.week === BYE) + (S.tut || []).includes(p.id) * .25; return p.sus ? 'out' : n < GPA_MIN ? 'next' : n < GPA_MIN + .2 ? 'soon' : ''; };
function tutor(S, id) { S.tut = S.tut || []; const i = S.tut.indexOf(id); if (i >= 0) S.tut.splice(i, 1); else if (S.tut.length < tutorsOf(S)) S.tut.push(id); else return 'All tutor sessions are booked this week'; return ''; }
// Redshirts: a player who was in 4 or fewer regular-season games can keep the year. Postseason games do not count, and it works once per player.
const RSMAX = 4, rsOk = p => !p.rs && !p.rsUsed && (p.gp || 0) <= RSMAX;
const gpNow = (S, p) => (p.gp || 0) + (S.g && (S.g.pl || []).includes(p.id) ? 1 : 0); // the game you are in counts
const canRs = (S, p) => !['pre', 'week'].includes(S.phase) ? 'Redshirts are set during the season' : p.rs ? '' : p.rsUsed ? 'Redshirt already used' : gpNow(S, p) > RSMAX ? `Too late: played ${gpNow(S, p)} games (${RSMAX} is the limit)` : '';
function redshirt(S, id) { const p = P(S, id), why = canRs(S, p); if (why) return why; if (p.rs && S.phase !== 'pre') return 'Locked in for the season'; if (!p.rs && p.yr > 3 && spots(S) <= 0) return 'No roster spot next season'; p.rs = p.rs ? 0 : 1; setMine(S); return ''; }

/* ---------- events: at most one a week, each with a cause ---------- */
const EV = {
  party: { c: S => S.roster.filter(p => p.gpa < 2.5), t: p => `${p.n} (${p.gpa.toFixed(2)} GPA) was out late before an exam.`, o: [['Extra study hall', '+0.30 GPA, -8 morale', (S, p) => { p.gpa += .3; p.mor -= 8; }], ['Let it go', '-0.15 GPA, +4 morale', (S, p) => { p.gpa -= .15; p.mor += 4; }]] },
  dean: { c: S => S.roster.filter(p => p.gpa > 3.3), t: p => `${p.n} made the dean's list.`, o: [['Praise it publicly', '+10 morale, team +0.05 GPA', (S, p) => { p.mor += 10; S.roster.forEach(q => q.gpa += .05); }], ['Reward with a film session', '+90 XP', (S, p) => { addXp(S, p, 90); }]] },
  bench: { c: S => S.roster.filter(p => p.yr > 1 && p.yr < 4 && !p.prom && !p.rs && !p.inj && !p.sus && !isStarter(S, p) && (p.gp || 0) * 2 < me(S).w + me(S).l && (p.gp || 0) + WEEKS - S.week > 4), t: p => `${p.n} asks where they stand. They have been behind the starters all season.`, o: [['Be honest about the depth chart', '-4 morale, +60 XP', (S, p) => { p.mor -= 4; addXp(S, p, 60); }], ['Promise a bigger role', '+12 morale now. Under 5 games played: -25 and may transfer', (S, p) => { p.mor += 12; p.prom = 1; }]] },
  booster: { team: 1, c: S => me(S).w >= 3 && S.fund <= capOf(S) - 10 ? S.roster.slice(0, 1) : [], t: () => 'Winning has a booster on the phone, chequebook open.', o: [['Take it for scholarships', '+$10k fund', S => { S.fund = Math.max(S.fund, Math.min(capOf(S), S.fund + 10)); }], ['Steer it to the program', '+3 credits', S => { S.cc += 3; }]] },
  skid: { team: 1, c: S => me(S).l >= 3 ? S.roster.slice(0, 1) : [], t: () => 'The team is flat after the losses. The captains want to talk.', o: [['Players-only meeting', '+6 team morale', S => S.roster.forEach(p => p.mor += 6)], ['Full-pads practice', '+45 XP for everyone, -5 morale', S => S.roster.forEach(p => { addXp(S, p, 45); p.mor -= 5; })]] },
  hosp: { c: S => topOpen(S) ? S.roster.filter(p => p.mor > 65) : [], t: p => `${p.n} organised a visit to the children's hospital.`, o: [['Bring the whole team', '+5 team morale', S => S.roster.forEach(p => p.mor += 5)], ['Bring a recruit along', '+10 interest with your top open target', S => { const r = topOpen(S); if (r) { warm(S, r, 10); decide(S, r); } }]] },
  breakout: { c: S => S.roster.filter(p => p.yr <= 2 && p.pot - p.ovr > 7 && !p.rs && !p.inj), t: p => `${p.n} has been the best player in practice all week.`, o: [['Give extra reps', '+120 XP, -0.10 GPA', (S, p) => { addXp(S, p, 120); p.gpa -= .1; }], ['Keep the routine', '+0.10 GPA, +3 morale', (S, p) => { p.gpa += .1; p.mor += 3; }]] },
  sore: { c: S => S.practice === 'hard' && myGame(S) ? S.roster.filter(p => isStarter(S, p) && !p.inj) : [], t: p => `${p.n} is sore after hard practices.`, o: [['Rest this week', 'Out 1 game, +6 morale', (S, p) => { missOne(S, p); p.mor += 6; }], ['Tape it up', 'Plays; 25% chance of a 3-week injury', (S, p) => { if (chance(S, .25)) { p.inj = 3; return `${p.n} is hurt for 3 weeks`; } return `${p.n} is good to go`; }]] },
  rivalwk: { c: S => S.week === WEEKS - 1 && S.teams[S.rival] ? S.roster.filter(p => isStarter(S, p)) : [], t: (p, S) => `${p.n} told a reporter your team will "run ${S.teams[S.rival].n} off the field."`, o: [['Back your player', '+7 team morale', S => S.roster.forEach(p => p.mor += 7)], ['Make them apologise', '+0.15 GPA, -6 morale', (S, p) => { p.gpa += .15; p.mor -= 6; }]] },
  podcast: { c: S => S.roster.filter(p => p.ovr > me(S).pres + 3), t: p => `${p.n} wants to start a podcast with two teammates.`, o: [['Sounds fun', '+9 morale, -0.10 GPA', (S, p) => { p.mor += 9; p.gpa -= .1; }], ['After the season', '-5 morale', (S, p) => { p.mor -= 5; }]] },
  major: { c: S => S.roster.filter(p => p.gpa < 2.9 && p.yr > 1), t: p => `${p.n} is failing chemistry and wants to change majors.`, o: [['Change majors', '+0.35 GPA, -3 morale', (S, p) => { p.gpa += .35; p.mor -= 3; }], ['Stick it out', '50%: +110 XP, otherwise -0.20 GPA', (S, p) => { if (chance(S, .5)) { addXp(S, p, 110); return 'It clicked. 110 XP earned'; } p.gpa -= .2; return 'That did not work. GPA down 0.20'; }]] },
  family: { c: S => S.fund - reserved(S) < 2 ? [] : S.roster.filter(p => p.yr === 1 && !p.inj && !p.sus), t: p => `${p.n} is homesick and asks for a weekend at home.`, o: [['Go see your family', '+14 morale, misses 1 game', (S, p) => { p.mor += 14; missOne(S, p); }], ['Bring them to campus', '-$2k fund, +8 morale', (S, p) => { S.fund = Math.max(0, S.fund - 2); p.mor += 8; }]] },
  fans: { team: 1, c: S => me(S).w >= 4 && me(S).l <= 1 ? S.roster.slice(0, 1) : [], t: () => 'Students are camping outside the stadium for tickets.', o: [['Buy them pizza', '-1 credit, +8 team morale', S => { S.cc = Math.max(0, S.cc - 1); S.roster.forEach(p => p.mor += 8); }], ['Open practice to them', '+10 fans, -10 XP for everyone', S => { S.fans += 10; S.roster.forEach(p => { p.xp = Math.max(0, (p.xp || 0) - 10); }); }]] },
  flipd: { c: S => topCommit(S) && S.fund - reserved(S) >= 4 ? S.roster.filter(p => p.yr > 1) : [], t: (p, S) => { const r = topCommit(S); return `${p.n} hears that ${S.teams[r.rv].n} is calling your ${r.stars}-star commit, ${r.pos} ${r.n}.`; }, o: [['Add $4k to the deal', '-$4k fund, the commit stays', S => { pay(S, 'nil', 4); topCommit(S).safe = 1; }], ['Trust them', '70% stay. If they leave you get the scholarship money back', S => { const r = topCommit(S); r.safe = 1; if (!chance(S, .7)) { r.st = 'lost'; S.fund += COST[r.stars]; S.led.rec -= COST[r.stars]; say(S, `${r.stars}-star ${r.pos} ${r.n} flips to ${S.teams[r.rv].n}.`); return `${r.n} flips to ${S.teams[r.rv].n}`; } return `${r.n} is staying with you`; }]] },
  poach: { c: S => S.fund - reserved(S) < 6 ? [] : S.roster.filter(p => p.ovr > me(S).pres + 6 && p.yr < 4 && p.tr !== 'Loyal'), t: p => `A bigger school has been talking to ${p.n}.`, o: [['Match with $6k of support', '-$6k fund, +15 morale', (S, p) => { S.fund -= 6; p.mor += 15; }], ['Sell the vision', '50%: +10 morale, otherwise -8', (S, p) => { const y = chance(S, .5); p.mor += y ? 10 : -8; return y ? `${p.n} is all in` : `${p.n} was not convinced`; }]] },
  viral: { c: S => S.roster.filter(p => p.mor > 55), t: p => `A clip of ${p.n} dancing at practice has two million views.`, o: [['Post more of them', '+9 fans, -0.10 GPA', (S, p) => { S.fans += 9; p.gpa -= .1; }], ['Back to work', '+70 XP, -4 morale', (S, p) => { addXp(S, p, 70); p.mor -= 4; }]] },
  mic: { c: S => S.roster.filter(p => isStarter(S, p) && p.ovr > me(S).pres - 2), t: p => `A TV crew wants ${p.n} to wear a microphone this week.`, o: [['Turn it on', '70%: +14 fans, otherwise -6 team morale', S => { if (chance(S, .7)) { S.fans += 14; return 'Great television. +14 fans'; } S.roster.forEach(p => p.mor -= 6); return 'Something private went on air. Team morale down 6'; }], ['No cameras', '+0.08 team GPA', S => S.roster.forEach(p => p.gpa += .08)]] },
  essay: { c: S => S.roster.filter(p => p.gpa < 2.7 && !p.sus), t: p => `A classmate offers to write a term paper for ${p.n}.`, o: [['Report it', '+0.15 GPA, -8 morale', (S, p) => { p.gpa += .15; p.mor -= 8; }], ['Say nothing', '60%: +0.35 GPA, otherwise -0.40', (S, p) => { const y = chance(S, .6); p.gpa += y ? .35 : -.4; return y ? 'Nobody noticed. GPA up 0.35' : 'The professor noticed. GPA down 0.40'; }]] },
  mascot: { c: S => S.week > 2 && myGame(S) ? S.roster.filter(p => p.yr < 4 && !p.inj) : [], t: p => `Another school's mascot costume is in ${p.n}'s dorm room.`, o: [['Send it back', '+5 team morale', S => S.roster.forEach(p => p.mor += 5)], ['Wear it on Saturday', '+12 fans. 40%: misses 1 game', (S, p) => { S.fans += 12; if (chance(S, .4)) { missOne(S, p); return `${p.n} was caught and sits out 1 game`; } return 'The student section loved it'; }]] },
  unis: { team: 1, c: S => S.cc >= 3 ? S.roster.slice(0, 1) : [], t: () => 'The equipment staff has a design for blackout uniforms.', o: [['Order them', '-3 credits, +12 fans, +6 team morale', S => { S.cc -= 3; S.fans += 12; S.roster.forEach(p => p.mor += 6); }], ['Keep the classics', '+3 fans', S => { S.fans += 3; }]] },
  alum: { team: 1, c: S => S.legends.some(l => l.t === S.me && l.nfl) ? S.roster.slice(0, 1) : [], t: (p, S) => { const l = S.legends.find(l => l.t === S.me && l.nfl); return `${l.n} of the ${l.nfl} is back on campus for a day.`; }, o: [['Run a practice', '+60 XP for everyone', S => S.roster.forEach(p => addXp(S, p, 60))], ['Speak to the team', '+9 team morale, +5 fans', S => { S.roster.forEach(p => p.mor += 9); S.fans += 5; }]] },
  kid: { c: S => S.roster.filter(p => isStarter(S, p)), t: p => `A young fan has waited three hours to meet ${p.n}.`, o: [['Give a tour', '+7 fans, +5 morale', (S, p) => { S.fans += 7; p.mor += 5; }], ['Sign and get to film', '+2 fans, +50 XP', (S, p) => { S.fans += 2; addXp(S, p, 50); }]] },
  lift: { c: S => S.roster.filter(p => p.xp !== undefined && p.yr < 4 && !p.rs && !p.inj), t: p => `${p.n} wants to add extra lifting before sunrise.`, o: [['Spot them', '+100 XP. 15%: out 2 weeks', (S, p) => { addXp(S, p, 100); if (chance(S, .15)) { p.inj = Math.max(p.inj, 2); return `${p.n} pulled a muscle: out 2 weeks`; } return `${p.n} gained 100 XP`; }], ['Get some sleep', '+0.12 GPA, +4 morale', (S, p) => { p.gpa += .12; p.mor += 4; }]] }
};
// The recruit with the most interest who can still take more. Missing one game means a real one, so a bye week adds a week.
const topOpen = S => S.board.filter(r => r.st === 'open' && r.i < 100 && !(r.i > 60 && blocked(S, r))).sort((a, b) => b.i - a.i)[0];
const missOne = (S, p) => { p.inj = Math.max(p.inj, myGame(S) ? 1 : 2); };
const topCommit = S => S.board.filter(r => r.st === 'signed' && r.stars > 2 && !r.safe).sort((a, b) => b.stars - a.stars)[0];
function rollEvent(S) {
  S.ev = null; if (!chance(S, .6)) return;
  const ks = shuffle(S, Object.keys(EV).filter(k => k !== S.lastEv)); for (const k of ks) { const c = EV[k].c(S); if (c.length) { S.ev = { k, p: pick(S, c).id }; S.lastEv = k; return; } }
}
function answer(S, i) { const e = S.ev; if (!e) return; const cost = { poach0: 6, flipd0: 4, family1: 2 }[e.k + i]; if (cost && S.fund - reserved(S) < cost) return 'Not enough in the fund after your offers'; if (e.k + i === 'unis0' && S.cc < 3 || e.k + i === 'fans0' && S.cc < 1) return 'Not enough credits'; const p = P(S, e.p); const r = p ? EV[e.k].o[i][2](S, p) : ''; tidy(S); S.ev = null; setMine(S); return typeof r === 'string' ? r : ''; }
const evText = S => { const p = P(S, S.ev.p); return p ? { team: EV[S.ev.k].team, t: EV[S.ev.k].t(p, S), o: EV[S.ev.k].o.map(o => [o[0], o[1]]) } : null; };
const tidy = S => { S.fans = clamp(Math.round(S.fans), 0, 100); S.roster.forEach(p => { p.mor = clamp(p.mor, 0, 100); p.gpa = clamp(p.gpa, 0, 4); p.ovr = Math.min(p.ovr, 99); }); };

/* ---------- weather ---------- */
// Climates: chance of rain, chance of a windy day, chance of snow from week 10 on. The states that share each one.
const WXC = { desert: [.04, .08, 0], dry: [.07, .1, .3], west: [.06, .05, 0], wet: [.28, .05, .05], plains: [.11, .16, 0], cold: [.12, .11, .32], north: [.15, .08, .19], mid: [.17, .07, .06], south: [.18, .04, 0] };
const WXS = {}; for (const [k, l] of Object.entries({ desert: 'AZ NV NM', dry: 'UT CO ID WY MT', west: 'CA HI', wet: 'WA OR', plains: 'TX OK KS', cold: 'MN WI ND SD MI NY VT NH ME NE IA AK', north: 'OH PA IN IL MA CT RI', mid: 'NJ MD DE DC WV MO KY', south: 'FL GA AL MS LA SC NC TN AR VA PR' })) for (const st of l.split(' ')) WXS[st] = k;
// Schools without a state: the made-up league goes by this list, anyone else gets a climate from a hash of the name.
const WXM = 'MA MI PA NY OH IN CT RI KS NE OK SD IA TX MO MN GA LA SC TN MS FL AL FL CA CA WA CO CA OR CA CA NM AZ AZ WY AZ NV UT NV NH VT MA MN NY ME ME CT'.split(' ');
const wxh = (...v) => { let h = 2166136261; for (const x of v) { h = Math.imul(h ^ x, 16777619); h = Math.imul(h ^ h >>> 15, 2246822519); h ^= h >>> 13; } return (h >>> 0) / 4294967296; };
const wxSt = t => t.st || WXM[t.id < 48 ? t.id : Math.floor(wxh(...[...t.n].map(c => c.charCodeAt(0))) * 48)], wxCl = t => WXC[WXS[wxSt(t)] || 'mid'];
const CLEAR = { k: 'clear', p: 0, w: 0 };
// The day two teams get, from a hash of the year, the week and who plays, so it is the same on every load. p is how hard it comes down. w is the wind in yards on a long kick.
// where: 1 a neutral field, mostly clear, 2 the title game, indoors.
function wxAt(S, h, a, where) {
  if (where === 2) return CLEAR; const post = S.phase === 'post', at = post ? 20 + (S.po && S.po.rounds.length ? 1 + S.po.r : 0) : S.week, r = n => wxh(S.year, at, h, a, n), [rain, wind, snow] = wxCl(S.teams[h]), late = post || S.week >= 9;
  const sn = where || !late ? 0 : snow * (post ? 1.25 : 1), wd = where ? .035 : wind * (late ? 1.2 : .9), rn = where ? .035 : rain * (late && snow > .1 ? .5 : 1), x = r(1); if (x >= sn + wd + rn) return CLEAR;
  const p = Math.round((where ? .2 + .35 * r(2) : .2 + .8 * Math.pow(r(2), 1.3)) * 100) / 100, k = x < sn ? 'snow' : x < sn + wd ? 'wind' : 'rain'; return { k, p, w: k === 'wind' ? Math.round((1 + 5 * p) * (r(3) < .5 ? -10 : 10)) / 10 : 0 };
}
// The weather of your next game, or of the one going on.
const wxGame = (S, opp, home, big) => home === null ? wxAt(S, Math.min(opp, S.me), Math.max(opp, S.me), big && (big.k === 'nat' || big.k === 'min') ? 2 : 1) : wxAt(S, home ? S.me : opp, home ? opp : S.me, 0);
function forecast(S) { if (S.g) return S.g.wx || CLEAR; const post = S.phase === 'post', g = post ? postGame(S) : myGame(S); if (!g || g.bye) return CLEAR; const mine = g.h === S.me; return wxGame(S, mine ? g.a : g.h, post && (inCC(S) || S.po.r >= S.po.home || S.po.bowl) ? null : mine, bigGame(S)); }
// Its name and what it does, in a few words.
const wxMph = x => Math.round(6 + Math.abs(x.w) * 4);
const wxText = x => { const n = x.p < .4 ? 0 : x.p < .67 ? 1 : 2; return x.k === 'rain' ? [['LIGHT RAIN', 'RAIN', 'HEAVY RAIN'][n], ['A FEW MORE DROPPED PASSES', 'MORE DROPS, SHORTER KICKS', 'DROPS, FUMBLES, SHORT KICKS'][n]] : x.k === 'snow' ? [['LIGHT SNOW', 'SNOW', 'HEAVY SNOW'][n], ['EVERYONE IS A BIT SLOWER', 'EVERYONE IS SLOWER', 'EVERYONE IS SLOWER, SHORT KICKS'][n]] : x.k === 'wind' ? [['BREEZY', 'WINDY', 'STRONG WIND'][n] + `, ${wxMph(x)} MPH`, ['KICKS DRIFT A LITTLE', 'KICKS AND HIGH PASSES DRIFT', 'KICKS AND HIGH PASSES DRIFT'][n]] : ['CLEAR', '']; };
// The weather as your offense feels it right now. Teams change ends every quarter, so the wind turns around; w above zero is at your back.
const wxNow = g => { const x = g.wx; return !x || x.k === 'clear' ? undefined : x.w && g.q % 2 === 0 && !g.ot ? { ...x, w: -x.w } : x; };
// Yards a kick loses (or gains with the wind behind it). them: the other team is kicking.
const wxKick = (g, them) => { const x = wxNow(g); return !x ? 0 : x.k === 'rain' ? 5 * x.p : x.k === 'snow' ? 4 * x.p : (them && !g.ot ? 1 : -1) * x.w; };
// The same thing as rating points for fgP, so that the chance is that of a kick which is so many yards longer.
const wxLeg = (k, pos, s) => s ? k - 220 * .62 / 3844 * (2 * (117 - pos) * s + s * s) : k;

/* ---------- game day ---------- */
const LOOKS = { box: 'Loaded box', base: 'Balanced', shell: 'Deep shell' };
const MATCH = { run: { box: -2.2, base: 0, shell: 2 }, short: { box: .06, base: 0, shell: .03 }, deep: { box: .13, base: 0, shell: -.13 } };
function startGame(S, opp, home, tag, big) {
  const o = S.teams[opp], u = setMine(S), D = dif(S), d = D.up + target(S), hf = home === null ? 0 : (home ? 1.5 + fx(S, 'stad') * .5 : -1.5), lo = rate(me(S)) - D.floor;
  S.g = { opp, home, tag, us: 0, them: 0, q: 1, clk: S.qlen || 120, side: 'O', pos: 25, down: 1, togo: 10, log: [], over: 0, ot: 0, box: {}, u, oOff: Math.max(o.off + d, lo) - hf, oDef: Math.max(o.def + d, lo) - hf, fake: D.fake, kv: D.kick, lean: .35 + rnd(S) * .3, hf, tgt: target(S), big: big || null, wx: wxGame(S, opp, home, big) };
  S.g.dir = chance(S, .5) ? 1 : -1; S.g.recv = S.g.side = chance(S, .5) ? 'O' : 'D'; S.g.kr = S.g.side === 'O' ? 1 : 0; S.g.pl = Object.values(starters(S)).flat().map(p => p.id); newLook(S); if (blackout(S) === 'on') S.g.blk = 1; pulse(S); return S.g;
}
// Injuries happen on contact, during the game. lv 1 is a knock, 2 is a real injury a player can still try to play on, 3 means they have to come out.
const HURT = [['bruised ribs', 'a sore shoulder', 'a jammed thumb', 'a rolled ankle'], ['a pulled hamstring', 'a high ankle sprain', 'a sprained knee', 'a cracked rib'], ['a concussion', 'a broken collarbone', 'a torn knee ligament', 'a broken foot']];
function ding(S, p, c) {
  const g = S.g; if (!p || g.hurt || p.inj || p.pos === 'K') return;
  if (!chance(S, Math.min(.35, c * clamp(1.6 - aval(p, 'Stamina', 60) / 110, .5, 1.4) * (S.practice === 'hard' ? 1.5 : 1) * (p.dn ? 6 : p.nick ? 2 : 1)))) return;
  const r = rnd(S), lv = p.dn ? Math.min(3, p.hl + 1) : r < .5 ? 1 : r < .84 ? 2 : 3, nm = pick(S, HURT[lv - 1]); g.hurt = { id: p.id, lv, nm, worse: p.dn ? 1 : 0, wk: lv === 1 ? (chance(S, .3) ? 1 : 0) : lv === 2 ? ri(S, 1, 3) : nm === 'a concussion' ? ri(S, 1, 2) : ri(S, 4, 8) };
}
// Who comes in: the best healthy backup at the same position. Players you benched yourself come last.
const subOf = (S, p) => { const st = starters(S)[p.pos]; return S.roster.filter(q => q.pos === p.pos && q !== p && !q.inj && !q.sus && !q.rs && !st.includes(q)).sort((a, b) => a.sit - b.sit || b.ovr - a.ovr)[0] || null; };
const weeks = n => `${n} week${n === 1 ? '' : 's'}`;
// how: 'stay' plays on, weaker and at six times the risk of something worse. 'out' ends their day and brings in a backup if there is one.
function settle(S, how) {
  const g = S.g, h = g && g.hurt; if (!h) return ''; const p = P(S, h.id); g.hurt = null; if (!p) return '';
  if (how === 'stay' && h.lv < 3) { p.dn = h.lv === 1 ? 4 : 9; p.hl = h.lv; p.hw = h.wk; g.u = units(S); return `${p.n} stays in.`; }
  const q = subOf(S, p); p.dn = p.hl = p.hw = 0; p.inj = h.wk + 1; if (q) { q.sit = 0; (g.pl = g.pl || []).push(q.id); } g.u = units(S); if (h.wk) say(S, `${p.pos} ${p.n} has ${h.nm}: out ${weeks(h.wk)}.`); return q ? `${q.n} comes in.` : 'No substitutions. A walk-on fills in.';
}
// The quarterback's arm wears down: every throw costs a little, more with low stamina, and every hit costs a yard or more. Half time gives some back.
const qbw = S => { const g = S.g, q = starters(S).QB[0], k = q ? q.id : 0; g.qw = g.qw || {}; return g.qw[k] = g.qw[k] || { t: 0, h: 0 }; };
const wearOf = S => { const w = qbw(S), q = starters(S).QB[0], st = aval(q, 'Stamina', 50); return clamp(Math.max(0, w.t - 4) * (.12 + clamp(90 - st, 0, 50) / 260) + w.h * 1.3, 0, 14); };
// Success makes opponents play better, and the game screen says so: +2 while ranked in the top 10, +3 per title in the last three seasons.
function target(S) { return (S.order && rankOf(S, S.me) <= 10 ? 2 : 0) + 3 * S.hist.slice(0, 3).filter(h => h.title && h.team === S.me && !!h.lv === !!me(S).lv).length; }
function newLook(S) { const g = S.g, r = rnd(S); g.real = r < .34 ? 'box' : r < .67 ? 'base' : 'shell'; if (g.togo >= 9 && g.down >= 3 && chance(S, .6)) g.real = 'shell'; if (g.togo <= 2 && chance(S, .5)) g.real = 'box'; g.show = chance(S, (g.fake || .2) * 1.5) ? pick(S, Object.keys(LOOKS)) : g.real; }
function snap(S, call, off, def, look, clutch) {
  const e = (off[call] - (call === 'run' ? def.rd : def.pd) + (clutch || 0)) / 11, hk = clamp(1 + (def.hk || 0) / 14, .6, 1.6), m = MATCH[call][look], wx = S.g.wx || CLEAR, wet = wx.k === 'rain' ? wx.p : 0, icy = wx.k === 'snow' ? wx.p : 0, bl = wx.k === 'wind' ? wx.p : 0; let y = 0, r = call, to = 0;
  if (call === 'run') { y = norm(S, 4 + e * 1.1 + m - icy * .5, 3); if (chance(S, .045 + e * .015)) y += ri(S, 10, 45); if (chance(S, .01 * hk * (1 + wet + icy * .3))) to = 1; }
  else if (call === 'short') { if (chance(S, clamp(.64 + e * .06 + m - wet * .038 - icy * .04, .3, .9))) y = Math.max(1, norm(S, 7.2 + e * .7 - icy * .7, 3.6)) + (chance(S, .05) ? ri(S, 8, 30) : 0); else if (chance(S, clamp(.055 - e * .02, .01, .14) * hk)) to = 2; else r = 'inc'; }
  else { if (chance(S, clamp(.065 - e * .02, .02, .14))) { y = -ri(S, 4, 9); r = 'sack'; } else if (chance(S, clamp(.37 + e * .055 + m - wet * .028 - icy * .04 - bl * .035, .08, .75))) y = Math.max(9, norm(S, 22 + e, 8)); else if (chance(S, clamp(.1 - e * .03 - m * .3, .02, .24) * hk)) to = 2; else r = 'inc'; }
  return { y: Math.round(clamp(y, -9, 99)), r, to };
}
// Stats. Keys starting with l are longest plays and keep the best; the rest add up. Each one counts for the season and for today's game.
const bump = (o, k, v) => { o[k] = k[0] === 'l' ? Math.max(o[k] || 0, v) : (o[k] || 0) + v; };
const add = (S, p, k, v) => { if (!p) return; bump(p.st, k, v); if (S.g) { const b = S.g.bx = S.g.bx || {}; bump(b[p.id] = b[p.id] || {}, k, v); } };
const merge = (a, b) => { const o = { ...a }; for (const k in b) bump(o, k, b[k]); return o; };
// College career so far. The season is folded in when it is reviewed.
const careerOf = (S, p) => (p.yrs || []).some(y => y.y === S.year) ? p.car || {} : merge(p.car || {}, p.st || {});
// The record book: S.rx[stat + '.' + p(lay) g(ame) s(eason) c(areer)].
const RK = ['py', 'pt', 'ry', 'rt', 'cy', 'ct', 'fy', 'fg', 'tt', 'sk', 'ic', 'ff', 'kr'], tick1 = (S, k, n = 1) => { S.ct = S.ct || { td: 0 }; S.ct[k] = (S.ct[k] || 0) + n; }, flag = (S, k) => { S.fl = S.fl || {}; if (!S.fl[k]) S.fl[k] = S.year; };
function book2(S) { if (!S.rx) { S.rx = {}; for (const k of ['py', 'ry', 'cy', 'sk']) if (S.rec && S.rec[k] && S.rec[k].y > 0) S.rx[k + '.s'] = { ...S.rec[k], p: { py: 'QB', ry: 'RB', cy: 'WR', sk: 'DL' }[k] }; const all = [...S.roster, ...S.legends]; S.ct = { td: all.reduce((a, p) => { const c = p.gone || !p.st ? p.car || {} : careerOf(S, p); return a + (c.pt || 0) + (c.rt || 0) + (c.kt || 0); }, 0) }; } return S.rx; }
const setRec = (S, k, v, p, p2) => { const r = book2(S); if (p && v > 0 && (!r[k] || v > r[k].v)) r[k] = { ...heldBy(r[k], k, S, p), v, n: p.n, p: p.pos, y: S.year, t: S.me, ...(p2 ? { n2: p2.n, p2: p2.pos } : {}) }; };
// Season and career records are written down during the year. A bad day can take yards back, and then the mark before it may count again (kept in o).
const heldBy = (r, k, S, p) => !r || !/[sc]$/.test(k) ? {} : r.n === p.n && r.y === S.year ? r.o ? { o: r.o } : {} : { o: { ...r, o: undefined } };
const giveBack = (S, k, v, p) => { const r = S.rx, h = r[k]; if (h && h.n === p.n && h.y === S.year && h.t === S.me && (v || 0) < h.v) { if (h.o && h.o.v >= (v || 0)) r[k] = h.o; else h.v = v || 0; } };
// The race for the best player in the country. 24 rivals from other schools build up stats every week, and your own players are judged the same way.
const PWT = { QB: 1.18, RB: 1, WR: 1, TE: 1.1, DL: 1, LB: .9, DB: 1.05 }, hzName = S => realL(S) && me(S).lv < 2 ? 'Heisman Trophy' : 'Player of the Year';
function mkHeis(S) {
  const L = S.ord[+(me(S).lv === 2)].filter(i => i !== S.me), C = []; for (let i = 0; i < 24; i++) { const pos = i < 13 ? 'QB' : i < 19 ? 'RB' : 'WR'; let t, n = 0; do t = L[Math.min(L.length - 1, Math.floor(Math.pow(rnd(S), 1.6) * 60))]; while (C.some(c => c.t === t && c.pos === pos) && n++ < 9); const id = S.nid, x = mkPlayer(S, pos, 80, ri(S, 2, 4)); C.push({ id, n: x.n, pos, yr: x.yr, t, q: norm(S, .5, .8), s: {}, g: 0 }); } S.hz = { y: S.year, c: C, was: [], lv: +(me(S).lv === 2) };
}
function heisWeek(S) { // brings every rival up to the number of games their team has played
  if (!S.hz || S.hz.y !== S.year || S.hz.lv !== +(me(S).lv === 2)) mkHeis(S); const z = S.hz; if (z.win) return; z.was = z.now || []; const k = (S.qlen || 120) / 120, pos = v => Math.max(0, Math.round(v));
  for (const c of z.c) { const t = S.teams[c.t]; while (c.g < t.w + t.l) { c.g++; const o = {}, q = c.q; if (c.pos === 'QB') { o.pa = pos(norm(S, 21, 4) * k); o.pc = Math.min(o.pa, pos(o.pa * norm(S, .6 + q * .04, .06))); o.py = pos(o.pc * norm(S, 10.6 + q * 1.1, 1.6)); o.pt = pos(norm(S, 1.2 + q * .5, .9) * k); o.pi = pos(norm(S, .45 - q * .12, .6) * k); } else if (c.pos === 'RB') { o.ra = pos(norm(S, 14, 3) * k); o.ry = pos(o.ra * norm(S, 5.3 + q * .8, 1.2)); o.rt = pos(norm(S, .55 + q * .32, .65) * k); } else { o.cr = pos(norm(S, 5.6 + q * .7, 1.6) * k); o.cy = pos(o.cr * norm(S, 13 + q, 2.5)); o.ct = pos(norm(S, .45 + q * .28, .6) * k); } for (const s in o) c.s[s] = (c.s[s] || 0) + o[s]; } }
  z.now = heis(S).slice(0, 25).map(x => x.id); // the list as shown, so next week's moves are counted from it
}
function heis(S) { // everyone in the race, best first, with their share of the vote
  const z = S.hz; if (!z) return []; if (z.fin) return z.fin; const k = (S.qlen || 120) / 120, worth = (s, g, pos, t) => { const v = x => s[x] || 0, n = t.w + t.l || 1, r = rankOf(S, t.id); return ((v('py') * .04 + v('pt') * 4 - v('pi') * 2 + (v('ry') + v('cy') + v('kr') * .3) * .1 + (v('rt') + v('ct') + v('kt')) * 6 + v('sk') * 6 + v('ic') * 8 + v('ff') * 6 + v('tt') * .8) / Math.max(1, g) / k * (PWT[pos] || 0) + (t.w / n - .5) * 12 + Math.max(0, 26 - r) / 25 * 4) * Math.min(1, .55 + g / 14); };
  const T = me(S), G = T.w + T.l, l = z.c.map(c => ({ id: c.id, n: c.n, pos: c.pos, yr: c.yr, t: c.t, s: c.s, v: worth(c.s, c.g, c.pos, S.teams[c.t]) })); if (G) for (const p of S.roster) if (PWT[p.pos] && !p.rs) { const g = (p.gp || 0) + (p.pg || 0); if (g) l.push({ id: p.id, n: p.n, pos: p.pos, yr: p.yr, t: S.me, s: p.st, mine: 1, v: worth(p.st, Math.max(g, G * .75), p.pos, T) }); }
  l.sort((a, b) => b.v - a.v); const top = l[0] ? l[0].v : 0, w = l.slice(0, 10).map(x => Math.exp((x.v - top) / 2.2)), sum = w.reduce((a, b) => a + b, 0); return l.map((x, i) => ({ ...x, pc: i < 10 ? Math.round(w[i] / sum * 100) : 0 }));
}
function heisVote(S) { // decided once the conference titles are played
  heisWeek(S); const z = S.hz, l = heis(S), w = l[0]; if (z.win || !w) return; z.fin = l.slice(0, 12).concat(l.slice(12).filter(x => x.mine).slice(0, 1)).map(x => ({ ...x, s: { ...x.s } })); const name = hzName(S); z.win = { id: w.id, n: w.n, pos: w.pos, t: w.t, mine: w.mine || 0, a: name }; (S.hzw = S.hzw || []).unshift({ y: S.year, n: w.n, pos: w.pos, t: w.t, a: name }); S.hzw.length = Math.min(60, S.hzw.length);
  if (w.mine) { const p = P(S, w.id); (p.aw = p.aw || []).push([name, S.year]); say(S, `${p.n} wins the ${name}!`); } else say(S, `${w.n} of ${S.teams[w.t].n} wins the ${name}.`);
}
// After every game: keep each player's line, update the records and note the special days.
function logGame(S, g) {
  book2(S); const bx = g.bx || {}; let team = [0, 0, 0]; for (const p of S.roster) { const o = bx[p.id]; if (!o) continue; p.lg = { ...o, o: g.opp, u: g.us, h: g.them }; const c = careerOf(S, p); for (const k of RK) { if (o[k] < 0) { giveBack(S, k + '.s', p.st[k], p); giveBack(S, k + '.c', c[k], p); } setRec(S, k + '.g', o[k], p); setRec(S, k + '.s', p.st[k], p); setRec(S, k + '.c', c[k], p); } team[0] += o.pa || 0; team[1] += o.pc || 0; team[2] += o.pi || 0; if (o.pa >= 10 && o.pa === o.pc) flag(S, 'perfect'); if (o.cy >= 150) flag(S, 'cy150'); if (o.sk >= 3) flag(S, 'sk3'); }
  recWeek(S); const n = g.tds || 0; for (const k of [3, 5, 8]) if (n >= k) flag(S, 'td' + k); if (g.us >= 50) flag(S, 'pts50'); if (!g.them) flag(S, 'shut'); if (!g.win) return; if (g.ot) flag(S, 'ot'); if ((g.low || 0) <= -14) flag(S, 'back14'); if (g.us - g.them >= 35) flag(S, 'blow'); if (g.us - g.them < 4) flag(S, 'close'); if (team[0] && !team[2] && !g.lost) flag(S, 'clean');
  const st = starters(S); if (!st.QB[0]) flag(S, 'noqb'); if (!S.roster.some(p => p.ovr >= 80)) flag(S, 'nostar'); const r = seenRank(S, g.opp); if (r <= 10) flag(S, 'top10'); if (r === 1) flag(S, 'top1');
}
function credit(S, call, res, td, who, air) {
  const s = starters(S), q = s.QB[0], g = S.g;
  const wo = k => { me(S)[k] = (me(S)[k] || 0) + res.y; }; // yards by a walk-on belong to nobody, but the team gained them
  if (call === 'run') { const b = s.RB[0]; if (!b) wo('wr'); add(S, b, 'ra', 1); add(S, b, 'ry', res.y); add(S, b, 'lr', res.y); setRec(S, 'lr.p', res.y, b); if (res.to) add(S, b, 'fu', 1); if (td) { add(S, b, 'rt', 1); setRec(S, 'tr.p', res.y, b); } g.star = s.RB[0] && s.RB[0].n; return; }
  if (res.r === 'sack') return add(S, q, 'ps', 1); add(S, q, 'pa', 1); if (res.to === 2) return add(S, q, 'pi', 1); if (res.r === 'inc') return; if (res.to && !who) return add(S, q, 'fu', 1);
  const c = who ? { wr1: s.WR[0], wr2: s.WR[1], te: s.TE[0], rb: s.RB[0] }[who] : pick(S, call === 'deep' ? [...s.WR, ...s.WR, ...s.TE] : [...s.WR, ...s.TE, ...s.TE]);
  if (!q) wo('wp'); add(S, q, 'pc', 1); add(S, q, 'py', res.y); add(S, q, 'lp', res.y); add(S, c, 'cy', res.y); add(S, c, 'cr', 1); add(S, c, 'lc', res.y); setRec(S, 'lp.p', res.y, q || c, q && c); if (air) setRec(S, 'la.p', air, q || c, q && c); if (res.to) add(S, c, 'fu', 1); if (td) { setRec(S, 'tp.p', res.y, q || c, q && c); add(S, q, 'pt', 1); add(S, c, 'ct', 1); } g.star = c && c.n;
}
const kickOf = g => wxLeg(g.pos > 72 ? g.u.k : g.u.kl || g.u.k, g.pos, wxKick(g));
const fgP = (k, pos) => clamp(1.12 - Math.pow((117 - pos) / 62, 2) * .62 + (k - 70) / 220, .05, .98);
// Possession changes hands. In overtime both teams get the ball at the 25 until one leads.
function endPoss(S, _, pos) {
  const g = S.g; g.down = 1; g.togo = 10; g.side = g.side === 'O' ? 'D' : 'O'; g.pos = clamp(Math.round(pos), 3, 95); g.turned = 1;
  if (g.ot && !(g.pat && tryOn(g))) turnOT(S);
}
function turnOT(S) { const g = S.g; g.pat = 0; g.half = !g.half; if (!g.half) { if (g.us !== g.them) return over(S); if (++g.ot > 6) { g.us += 3; return over(S); } } g.pos = 75; }
// Runs the clock after a play and handles the end of each quarter.
function tick(S, sec) {
  const g = S.g; if (g.over) return; pulse(S); if (!g.ot) { g.clk -= sec; if (g.clk <= 0) { const len = S.qlen || 120; g.clk = 0; if (g.pat && tryOn(g)) return; g.pat = 0;
    if (g.q === 4) { if (g.us !== g.them) return over(S); g.ot = 1; g.kr = 0; g.half = false; g.side = chance(S, .5) ? 'O' : 'D'; g.pos = 75; g.down = 1; g.togo = 10; g.turned = 1; g.brk = 'Overtime'; }
    else { g.q++; if (g.q === 3) g.outs = 2; if (g.q === 3) for (const k in g.qw) { g.qw[k].t *= .5; g.qw[k].h *= .6; } g.clk = len; g.brk = g.q === 3 ? 'Half time' : `End of quarter ${g.q - 1}`; if (g.q === 3) { g.side = g.recv === 'O' ? 'D' : 'O'; g.pos = 25; g.down = 1; g.togo = 10; g.turned = 1; g.kr = g.side === 'O' ? 1 : 0; } } } }
  if (g.side === 'O' && !g.over) newLook(S);
}
function over(S) { const g = S.g; low(g); g.over = 1; g.win = g.us > g.them ? 1 : 0; if ((g.hand || 0) >= 6) { const m = g.us - g.them; S.adapt = clamp((S.adapt || 0) + (m >= 14 ? 1.5 : m > 0 ? 1 : m > -14 ? -1 : -1.5), -4, 3); } }
// What the hands-on play needs from the current game. The defense adapts to how the player has been doing.
function handOpts(S, c, set) { const g = S.g, s = starters(S), w = walkOf(S), tired = p => p && (g.q === 4 || g.ot) ? Math.max(0, 74 - aval(p, 'Stamina', w)) / 7 : 0, v = (p, n) => aval(p, n, w) - tired(p), oc = S.oc ? OCS[S.oc.k] : 0, b = k => oc ? oc[k] * S.oc.lv : 0, late = g.q === 4 && Object.values(s).flat().some(p => p.tr === 'Clutch') ? 3 : 0; return { los: g.pos, togo: g.togo, call: c, set, show: g.show, real: g.real, qb: v(s.QB[0], 'Accuracy') + late + (b('short') + b('deep')) / 2, arm: aval(s.QB[0], 'Arm strength', w) + late, wear: wearOf(S), poise: v(s.QB[0], 'Poise') + late, rb: v(s.RB[0], 'Speed') + b('run'), wr1: v(s.WR[0], 'Route running') + b('deep'), wr2: v(s.WR[1], 'Route running') + b('deep'), te: v(s.TE[0], 'Route running') + b('short'), ol: v(s.OL[0], 'Pass block'), olr: v(s.OL[0], 'Run block') + b('run') * .5, sec: v(s.RB[0], 'Ball security'), at: { wr1: [v(s.WR[0], 'Speed'), v(s.WR[0], 'Catching'), v(s.WR[0], 'Strength'), aval(s.WR[0], 'Stamina', w)], wr2: [v(s.WR[1], 'Speed'), v(s.WR[1], 'Catching'), v(s.WR[1], 'Strength'), aval(s.WR[1], 'Stamina', w)], te: [v(s.TE[0], 'Speed'), v(s.TE[0], 'Catching'), v(s.TE[0], 'Strength'), aval(s.TE[0], 'Stamina', w)], rb: [v(s.RB[0], 'Speed') + b('run'), v(s.RB[0], 'Hands'), v(s.RB[0], 'Power') + b('run'), aval(s.RB[0], 'Stamina', w)] }, rush: g.oDef, cover: g.oDef, lvl: dif(S).lvl - EASE(S), hard: dif(S).lvl, wx: wxNow(g) }; }
// Kickoff returns. The receiver in the second spot runs them back; a simulated kickoff is a touchback at the 25.
const returner = S => { const s = starters(S); return s.WR[1] || s.RB[0] || s.WR[0]; };
function retOpts(S) { const g = S.g, p = returner(S), w = walkOf(S); return { ret: aval(p, 'Speed', w), pow: aval(p, p && p.pos === 'RB' ? 'Power' : 'Strength', w), fit: aval(p, 'Stamina', w), block: w * .5 + (starters(S).LB[0] ? starters(S).LB[0].ovr : w) * .5, cover: g.oDef, lvl: dif(S).lvl - EASE(S), wx: wxNow(g) }; }
// out: { x, td, to } from the hands-on return, x being the yard line where it ended.
function kickRet(S, out) {
  const g = S.g; if (!g || g.over || !g.kr) return null; g.kr = 0; const p = returner(S), n = p ? p.n : 'Walk-on', x = clamp(Math.round(out.x), 1, 99); if (!out.tb && (out.td || out.x > 0)) { const y = Math.max(0, Math.round((out.td ? 100 : x) - (out.x0 || 0))); add(S, p, 'kr', y); add(S, p, 'kn', 1); add(S, p, 'lq', y); setRec(S, 'lq.p', y, p); book2(S); S.ct.mq = Math.max(S.ct.mq || 0, y); } let txt;
  if (out.td) { g.us += 6; g.pat = 1; add(S, p, 'kt', 1); tick1(S, 'td'); g.tds = (g.tds || 0) + 1; flag(S, 'krtd'); txt = `Kick return touchdown! ${n} goes all the way.`; logp(g, txt, 2); endPoss(S, 'D', 25); }
  else if (out.tb || out.x <= 0) { g.pos = 25; g.down = 1; g.togo = 10; txt = 'Touchback. Your ball at the 25.'; logp(g, txt, 0); }
  else if (out.to) { add(S, p, 'fu', 1); g.lost = 1; txt = 'Fumble on the return! They recover.'; logp(g, txt, -1); endPoss(S, 'D', 100 - x); }
  else { g.pos = x; g.down = 1; g.togo = Math.min(10, 100 - x); txt = `${n} returns it to ${x > 50 ? 'their ' + (100 - x) : x === 50 ? 'midfield' : 'the ' + x}.`; logp(g, txt, x > 39 ? 1 : 0); }
  if (!out.tb && !out.td && out.x > 0) ding(S, p, .008); tick(S, 5); return { txt };
}
const low = g => { g.low = Math.min(g.low || 0, g.us - g.them); };
const logp = (g, t, good) => { low(g); g.log.unshift({ t, good, s: `${g.us}-${g.them}` }); g.last = t; };
// Called on offense. call: run | short | deep | fg | punt
// ext is the outcome of a hands-on play: {r, y, to, spot, who, note}. Without it the engine rolls the result.
// ext.sec is how long a hands-on play took. The rest of its clock runs off before the next snap, unless you call a timeout.
function call(S, c, ext) {
  const g = S.g; if (g) g.ro = 0; const x = callPlay(S, c, ext); if (!x || g.over) return x; const dead = x.r && (x.r.r === 'inc' || x.r.to), all = Math.max(ext && ext.sec ? Math.ceil(ext.sec) : 0, c === 'fg' ? 5 : c === 'punt' ? 8 : dead ? 5 : x.td ? 7 : ext && ext.note === 'oob' ? 7 : c === 'run' ? 15 : 12), part = ext && ext.sec && !dead && !x.td && ext.note !== 'oob' && g.side === 'O' && !g.ot ? Math.min(all, Math.max(1, Math.ceil(ext.sec))) : all, q = g.q;
  tick(S, part); if (part < all && g.q === q && !g.over && !g.ot && g.clk > 0) g.ro = all - part; if (x.td && !ext) pat(S); if (c === 'fg' && x.ok) osDue(S, q); return x;
}
const outs = g => g.outs === undefined ? 2 : g.outs;
// Ends the wait between plays. used: how much of the runoff had already gone when you stopped the clock.
function runoff(S, used) { const g = S.g, r = g.ro || 0; g.ro = 0; if (!r || g.over) return; if (used === undefined || outs(g) < 1) tick(S, r); else { g.outs = outs(g) - 1; if (used > 0) tick(S, Math.min(r, used)); } }
function callPlay(S, c, ext) {
  const g = S.g; if (g && g.pat) pat(S); if (!g || g.over || g.side !== 'O') return null; g.kr = g.tos = 0; const from = g.pos;
  if (c === 'fg') { const ok = ext ? ext.ok : chance(S, fgP(kickOf(g), g.pos)), d = 117 - g.pos, kp = starters(S).K[0]; add(S, kp, 'fa', 1); if (ok) { g.us += 3; add(S, kp, 'fg', 1); add(S, kp, 'fy', d); add(S, kp, 'lk', d); setRec(S, 'lk.p', d, kp); book2(S); S.ct.mk = Math.max(S.ct.mk || 0, d); } logp(g, `${d}-yard field goal is ${ok ? 'good' : 'no good'}.`, ok); endPoss(S, 'D', ok ? 25 : 100 - g.pos); return { c, from, to: 100, ok, txt: g.last }; }
  if (c === 'punt') { const d = Math.round(norm(S, 41, 6) - wxKick(g) * .8); logp(g, `Punt, ${d} yards.`, 0); endPoss(S, 'D', Math.max(100 - (from + d), 12)); return { c, from, to: Math.min(100, from + d), txt: g.last }; }
  const late = g.q === 4 || g.ot, cl = late && Object.values(starters(S)).flat().some(p => p.tr === 'Clutch') ? 3 : 0, look = g.real, fooled = g.show !== g.real;
  if (ext) g.hand = (g.hand || 0) + 1;
  const r = ext ? { y: ext.y, r: ext.r, to: ext.to } : snap(S, c, g.u, { rd: g.oDef, pd: g.oDef }, look, cl); if (r.r !== 'inc') r.y = clamp(r.y, -from, r.to ? 99 - from : 99); let to = Math.min(100, from + r.y), txt; const td = !r.to && to >= 100; if (td) r.y = 100 - from; g.star = ''; credit(S, c, r, td, ext && ext.who, ext && ext.air); if (td) { tick1(S, 'td'); g.tds = (g.tds || 0) + 1; } if (r.to) g.lost = 1; if (r.r !== 'inc' && r.r !== 'sack' && !r.to) { const k = c === 'run' ? 'mr' : 'mp'; book2(S); tick1(S, k + 'n'); S.ct[k] = Math.max(S.ct[k] || 0, r.y); }
  { const s = starters(S), hit = r.r === 'sack' || ext && ext.hit; if (c !== 'run') { const w = qbw(S); if (r.r !== 'sack') w.t++; if (hit) w.h++; if (hit) ding(S, s.QB[0], r.r === 'sack' ? .02 : .008); } if (g.star && !td && !r.to) ding(S, S.roster.find(p => p.n === g.star), .007); ding(S, s.OL[0], .0016); } const who = g.star || 'Walk-on';
  if (r.to) { txt = r.to === 1 ? 'Fumble! Defense recovers.' : 'Intercepted!'; logp(g, txt, -1); endPoss(S, 'D', 100 - (ext ? clamp(Math.round(ext.spot), 2, 98) : r.to === 2 ? Math.min(98, from + (c === 'deep' ? 20 : 7)) : to)); }
  else if (td) { g.us += 6; g.pat = 1; txt = `Touchdown! ${who}, ${r.y} yards.`; logp(g, txt, 2); endPoss(S, 'D', 25); }
  else {
    if (to <= 0) { g.them += 2; txt = 'Safety.'; logp(g, txt, -1); endPoss(S, 'D', 40); return { c, from, to: 0, r, txt }; }
    g.pos = to; g.togo -= r.y; txt = r.r === 'inc' ? (ext && { dropped: 'Dropped.', 'broken up': 'Broken up.', tipped: 'Tipped away.', oob: 'Thrown out of bounds.' }[ext.note] || 'Incomplete.') : r.r === 'sack' ? `Sacked for ${r.y}.` : `${who} for ${r.y}.`;
    if (g.togo <= 0) { g.down = 1; g.togo = Math.min(10, 100 - g.pos); txt += ' First down.'; } else g.down++;
    if (fooled && !ext) txt += ' The look was a disguise.'; logp(g, txt, r.y > 9 ? 1 : 0);
    if (g.down > 4) { txt += ' Turnover on downs.'; g.last = txt; endPoss(S, 'D', 100 - g.pos); }
  }
  return { c, from, to, r, td, txt };
}
// Called on defense: one call sets the whole drive. d: box | base | shell
// How long their drive takes. It never eats a whole quarter. The screen counts down by the same number.
const driveT = (S, n) => Math.min(n * 9 + 6, (S.qlen || 120) - 15);
function defend(S, d) { const g = S.g; if (g && g.pat) pat(S); if (!g || g.over || g.side !== 'D') return null; g.os = g.tos = 0; const them = g.them, left = g.clk, q = g.q, ot = g.ot, x = drive(S, d), st = starters(S), hit = [...st.DL, ...st.LB, ...st.DB], need = x.sec = driveT(S, x.n); if (!ot && q % 2 === 0 && need > left && g.them > them && !chance(S, left / need)) { g.them = them; x.pat = null; x.txt = 'They run out of time.'; g.log[0].t = x.txt; g.log[0].s = `${g.us}-${g.them}`; } if (!g.over) { if (hit.length) ding(S, pick(S, hit), .0011 * x.n * hit.length); tick(S, need); if (!ot && q === 4 && g.them > them) theirOs(S); } return x; }
function drive(S, d) {
  const g = S.g; if (!g || g.over || g.side !== 'D') return null;
  let pos = g.pos, down = 1, togo = 10, n = 0, runs = 0, tr = null; const from = pos, off = { run: g.oOff, short: g.oOff, deep: g.oOff }, nz = noise(S), def = { rd: g.u.rd + nz, pd: g.u.pd + nz, hk: g.u.hk }, ds = starters(S), D7 = [...ds.DL, ...ds.LB, ...ds.LB, ...ds.DB]; let txt;
  for (; ;) {
    if (down === 4) { if (pos > 60) { const ok = chance(S, fgP(wxLeg(70, pos, wxKick(g, 1)), pos)); if (ok) g.them += 3; txt = ok ? `They settle for a field goal after ${n} plays.` : 'Their field goal misses!'; logp(g, txt, ok ? 0 : 1); endPoss(S, 'O', ok ? 25 : 100 - pos); g.kr = ok && !g.ot ? 1 : 0; break; } txt = `Stop! They punt after ${n} plays.`; logp(g, txt, 1); endPoss(S, 'O', Math.max(100 - Math.round(pos + 41 - wxKick(g, 1) * .8), 12)); break; }
    n++; const c = chance(S, clamp(g.lean + (togo < 4 ? .2 : togo > 9 ? -.12 : 0), .1, .9)) ? 'run' : chance(S, .68) ? 'short' : 'deep'; if (c === 'run') runs++;
    const r = snap(S, c, off, def, chance(S, .8) ? d : 'base');
    if (r.to) { txt = r.to === 1 ? 'You recover a fumble!' : 'Interception! Your ball.'; logp(g, txt, 2); { const p = pick(S, ds[r.to === 1 ? 'LB' : 'DB'].concat(ds.DL)); add(S, p, 'tk', 1); add(S, p, r.to === 1 ? 'ff' : 'ic', 1); } endPoss(S, 'O', 100 - Math.min(97, pos + (c === 'deep' ? 18 : 4))); break; }
    if (r.r === 'sack') { const p = pick(S, ds.DL.length ? ds.DL : [null]); add(S, p, 'sk', 1); add(S, p, 'tt', 1); } else if (r.r !== 'inc' && D7.length && pos + r.y < 100 && chance(S, .14 + D7.length * .09)) add(S, pick(S, D7), 'tt', 1);
    pos += r.y; togo -= r.y; if (pos <= 0) { g.us += 2; txt = 'Safety! Two points.'; logp(g, txt, 2); endPoss(S, 'O', 35); break; }
    if (pos >= 100) { g.them += 6; tr = theirTry(S, driveT(S, n)); txt = `They score a touchdown in ${n} plays.`; logp(g, txt + (tr ? tr.txt : ''), -1); endPoss(S, 'O', 25); g.kr = g.ot ? 0 : 1; break; }
    if (togo <= 0) { down = 1; togo = 10; } else down++;
  }
  g.runs = (g.runs || 0) + runs; g.plays = (g.plays || 0) + n; return { d, from, to: clamp(pos, 0, 100), n, txt, pat: tr };
}
// After a touchdown the score stands at 6 and g.pat waits: 1 for the choice, 2 for a try for two that has been picked. The quarter and the game cannot end before it is done.
// On the last play of the game there is a try only if it can change who wins.
const tryOn = g => { const d = g.us - g.them; return !(g.ot ? g.half : g.q === 4 && g.clk <= 0) || d <= 0 && d >= -2; };
// The chart. d: the lead after the six points. Late in the game some leads are worth more than one point.
const goTwo = (g, d, last) => g.ot || last ? d === -2 : g.q === 4 && [-12, -10, -5, -2, 1, 5, 12].includes(d);
// Kicks and rolled tries draw their luck from where the career's random line stands, without moving it on.
const luck = (S, k) => rnd({ seed: S.seed ^ Math.imul(k, 0x9E3779B1) }), foul = g => g.wx && g.wx.k !== 'clear' ? .03 * (g.wx.p || 0) : 0;
const patPc = k => clamp(.88 + (k - 50) / 45 * .11, .88, .99), patP = S => patPc(S.g.u.k || 60) - foul(S.g), twoPc = (o, d) => clamp(.45 + (o - d) / 220, .3, .6);
// how: kick | two. ext is the outcome of a try you played yourself.
function pat(S, how, ext) {
  const g = S.g; if (!g || g.over || !g.pat) return null; const q = g.q, two = how ? how === 'two' : g.pat === 2 || goTwo(g, g.us - g.them, g.q === 4 && g.clk <= 0), ok = two ? ext ? !!ext.td : luck(S, 2) < twoPc(Math.max(g.u.run, g.u.short), g.oDef) : luck(S, 1) < patP(S);
  g.pat = 0; if (ok) g.us += two ? 2 : 1; const txt = two ? ok ? 'Two-point try is good!' : 'The two-point try fails.' : ok ? 'Extra point is good.' : 'The extra point misses!'; logp(g, txt, ok ? 1 : -1);
  if (g.ot) turnOT(S); else if (g.clk <= 0) tick(S, 0); osDue(S, q); return { two, ok, txt };
}
// You picked the try for two: it is saved, and the defense lines up.
function goFor2(S) { const g = S.g; if (g && g.pat && !g.over) { g.pat = 2; newLook(S); } }
function theirTry(S, sec) {
  const g = S.g, d = g.them - g.us, last = g.ot ? g.half : g.q === 4 && sec >= g.clk; if (last && (d > 0 || d < -2)) return null;
  const two = goTwo(g, d, last), ok = luck(S, two ? 4 : 3) < (two ? twoPc(g.oOff, (g.u.rd + g.u.pd) / 2) : patPc(g.oOff + 15) - foul(g)); if (ok) g.them += two ? 2 : 1; return { two, ok, txt: two ? ok ? ' They go for two and get it.' : ' They go for two and miss.' : ok ? '' : ' The kick misses.' };
}
// The onside kick. g.os: you scored in the fourth quarter and still trail, so you may try one. g.tos: they just did, 1 kept the ball, 2 lost it.
const osDue = (S, q) => { const g = S.g; if (q === 4 && !g.over && !g.ot && !g.pat && g.clk > 0 && g.side === 'D' && g.us < g.them) g.os = 1; };
const onsideP = S => { const u = S.g.u, k = u.k || 60; return clamp(.1 + (k * .35 + (u.kl || k) * .3 + (u.kn || k) * .35 - 50) / 42 * .2, .1, .3); };
const wantOs = g => g.side === 'D' && g.clk <= (g.them - g.us > 8 ? 100 : 60), osSec = g => { g.clk -= Math.min(3, g.clk - 1); };
function onside(S) {
  const g = S.g; if (!g || g.over || !g.os || g.side !== 'D') return null; const ok = luck(S, 5) < onsideP(S); g.os = 0; osSec(g); if (ok) { g.side = 'O'; g.pos = 47; } else g.pos = 55; g.down = 1; g.togo = 10; g.kr = 0; g.turned = 1;
  const txt = ok ? 'You get the onside kick! Your ball at the 47.' : 'They fall on the onside kick at your 45.'; logp(g, txt, ok ? 2 : -1); if (ok) newLook(S); return { ok, txt };
}
function theirOs(S) {
  const g = S.g, d = g.us - g.them; if (g.over || g.ot || g.clk <= 0 || g.side !== 'O' || d <= 0 || d > 16 || g.clk > (d > 8 ? 75 : 35)) return; const ok = luck(S, 6) < .12; osSec(g); g.kr = 0; g.down = 1; g.togo = 10; g.tos = ok ? 1 : 2; if (ok) { g.side = 'D'; g.pos = 47; } else g.pos = 55;
  logp(g, ok ? 'They get their own onside kick at their 47.' : 'You fall on their onside kick at their 45.', ok ? -1 : 1);
}
function autoCall(S) {
  const g = S.g; if (g.hurt) settle(S, g.hurt.lv === 1 ? 'stay' : 'out'); if (g.pat) return pat(S); if (g.os && wantOs(g)) return onside(S); if (g.side === 'D') return defend(S, g.lean > .55 ? 'box' : 'base');
  if (g.down === 4) { if (g.togo <= 1 && g.pos > 45) return call(S, 'run'); if (g.pos >= 62) return call(S, 'fg'); if (!(g.q === 4 && g.clk < 45 && g.us < g.them)) return call(S, 'punt'); return call(S, 'deep'); }
  const u = g.u, best = { box: u.deep > u.short + 4 ? 'deep' : 'short', base: 'short', shell: 'run' }[g.show]; return call(S, chance(S, .7) ? best : pick(S, ['run', 'short', 'deep']));
}
/* ---------- the crowd ---------- */
// S.g.pulse is how loud the stadium is, 0 to 100. p0: before the kickoff. pm: the swing of the game so far. The down, the clock and the score add the rest.
const crowdOf = g => g.home === false ? -1 : g.home === null ? 0 : 1; // whose crowd it is: 1 yours, -1 theirs, 0 both
function loud0(S) { // how big the school is, how full the stands are, the rankings, a rivalry and the blackout
  const g = S.g, t = S.teams[g.home === false ? g.opp : S.me], mine = t.id === S.me, full = mine ? S.fans : clamp(45 + (t.w - t.l) * 7, 15, 100), stad = mine ? S.fac.stad : clamp((t.pres - 38) / 6, 1, 10), rk = [S.me, g.opp].reduce((a, i) => { const r = S.ord ? rankOf(S, i) : 999; return a + (r <= 10 ? 5 : r <= 25 ? 3 : 0); }, 0);
  return clamp(Math.round(12 + clamp((t.pres - 40) / 55, 0, 1) * 30 + full * .14 + stad + rk + (g.home === null ? 14 : g.opp === S.rival || g.big && g.big.k === 'riv' ? 8 : 0) + (g.blk ? 14 : 0)), 8, 88);
}
// Safe to call at any time: it looks at what changed since the last call (pz) and moves the crowd once for it.
function pulse(S) {
  const g = S.g; if (!g) return 0; const h = crowdOf(g), z = g.pz, now = [g.us, g.them, g.side, g.pos, g.down, g.log.length]; if (g.p0 === undefined) { g.p0 = loud0(S); g.pm = 0; }
  if (z && z[5] !== now[5]) { // a play or a drive went by: v is how good it was for you
    const u = g.us - z[0], t = g.them - z[1], good = g.log[0] ? +g.log[0].good : 0, lost = z[2] === 'O' && g.side === 'D', y = g.pos - z[3]; let v = (u > 5 ? 24 : u > 1 ? 10 : 0) - (t > 5 ? 22 : t > 1 ? 7 : 0);
    if (!u && !t) v = lost ? good < 0 ? -20 : /^Punt/.test(g.last) ? -7 : -14 : z[2] !== g.side ? good > 1 ? 20 : 11 : good < 0 ? -12 : y >= 15 ? 10 : g.down === 1 && z[4] > 1 ? 5 : y < -2 ? -8 : g.down === 4 ? -8 : 0;
    g.pm = clamp(g.pm * .82 + (h ? v * h : Math.abs(v) * .7) * (.55 + g.p0 / 140), -Math.min(28, g.p0 * .55), 30);
  } g.pz = now;
  const m = g.us - g.them, k = .5 + g.p0 / 130, D = h < 0 ? g.side === 'O' : h > 0 && g.side === 'D'; let x = g.p0 + g.pm + (D ? (h < 0 ? [0, 0, 4, 16, 20][g.down] || 0 : 10) * k : h ? -8 : 0);
  if ((g.q === 4 || g.ot) && Math.abs(m) <= 8) x += (g.ot || g.clk < 60 ? 12 : 8) * k; if (g.q > 2 && h && m * h <= -22) x -= 16; return g.pulse = clamp(Math.round(x), 0, 100);
}
// What your own crowd is worth to your defense: about 1 to 3 points of rating, 3 in a full stadium that is going wild.
const noise = S => S.g.home === true ? clamp(pulse(S) / 33, 0, 3) : 0;
// The blackout: one home game a year. S.black is its week. If you never choose, the biggest home game left becomes it from the second half on, unless you turn that one down (S.nob).
const homeAt = (S, w) => { const g = myGame(S, w); return g && g.h === S.me ? S.teams[g.a] : null; };
function blackout(S) { // 'on' this is the one, 'auto' nobody chose and this is the biggest one left, 'can' you may choose it
  if (!['pre', 'week'].includes(S.phase) || !homeAt(S, S.week)) return ''; if (S.black === S.week) return 'on'; if (S.black !== null && S.black !== undefined) return ''; if (S.week <= BYE) return 'can';
  let best = -1, top = -1; for (let w = S.week; w < WEEKS; w++) { const o = homeAt(S, w); if (!o) continue; const r = rankOf(S, o.id), v = o.pres + (r <= 10 ? 14 : r <= 25 ? 8 : 0) + (o.id === S.rival ? 10 : 0); if (v > top) { top = v; best = w; } } return best === S.week && S.nob !== S.week ? 'auto' : 'can';
}
function setBlack(S) { const k = blackout(S); if (S.g || !k) return ''; const off = k !== 'can'; S.black = off ? null : S.week; if (off) S.nob = S.week; return off ? '' : 'on'; }
function simGame(S) { let n = 0; if (S.g.ro) runoff(S); while (!S.g.over && n++ < 400) autoCall(S); }

/* ---------- weekly flow ---------- */
function quick(S, h, a, neutral) { const wx = wxAt(S, h, a, neutral ? 1 : 0), H = S.teams[h], A = S.teams[a]; let m = (rate(H) - rate(A)) * .6 + (neutral ? 0 : 2.5) + norm(S, 0, 11); if (Math.abs(m) < 1) m = m < 0 ? -3 : 3; const lo = clamp(Math.round(norm(S, 14.98 - wx.p * 3.5, 7)), 0, 35); const real = n => ({ 1: 0, 2: 3, 4: 3, 5: 6, 8: 7, 11: 10 }[n] ?? n), l = real(lo); let w = real(lo + Math.round(Math.abs(m))); if (w <= l) w = l + 3; w = w === 5 ? 6 : w; return m > 0 ? [w, l] : [l, w]; }
function book(S, g, sh, sa, w) {
  g.s = [sh, sa]; const H = S.teams[g.h], A = S.teams[g.a], hw = sh > sa; hw ? (H.w++, A.l++) : (A.w++, H.l++); H.lw = hw ? 'W' : 'L'; A.lw = hw ? 'L' : 'W'; for (const [t, p] of [[H, sh], [A, sa]]) { const y = Math.max(90, 165 + p * 7.4 + norm(S, 0, 38)), k = clamp(norm(S, .59, .07), .35, .8); t.yp = (t.yp || 0) + Math.round(y * k); t.yr = (t.yr || 0) + Math.round(y * (1 - k)); t.yg = (t.yg || 0) + 1; }
  if (H.conf === A.conf && S.confs[H.conf].k && w < WEEKS) { const [x, y] = hw ? [H, A] : [A, H]; x.cw++; y.cl++; }
}
function kickoff(S) { // begins the user's game for the week, if any
  if (S.phase === 'pre') { S.phase = 'week'; }
  const g = myGame(S); if (!g) return null; if (blackout(S) === 'auto') S.black = S.week; const home = g.h === S.me; return startGame(S, home ? g.a : g.h, home, S.week === WEEKS - 1 ? 'Rivalry game' : S.teams[g.h].conf === S.teams[g.a].conf ? 'Conference game' : 'Non-conference game', bigGame(S));
}
// Fans fill three blocks of 33% each. After every game each full block pays one credit. Winning fills them slowly, losing empties them fast.
const BLOCK = 33, fanPay = f => Math.min(3, Math.floor(f / BLOCK));
function crowd(S, x) {
  const f0 = S.fans, m = x.us - x.them, gap = rate(S.teams[x.opp]) - rate(me(S)), n = x.win ? 12 + (m >= 14 ? 2 : 0) + (gap >= 4 ? 4 : 0) + (x.big ? 4 : 0) + (x.blk ? 4 : 0) + Math.round(fx(S, 'stad') * .8) : -(gap >= 6 ? 12 : 17) + Math.round(fx(S, 'stad') * .8) - (m <= -21 ? 5 : 0);
  S.fans = clamp(Math.round(f0 + n), 0, 100); const c = fanPay(S.fans); S.cc += c; S.fcc = (S.fcc || 0) + c; S.fanr = { a: f0, b: S.fans, c };
}
function finishWeek(S) {
  if (S.phase === 'pre') S.phase = 'week'; const bye = !myGame(S), old = rankOf(S, S.me); for (const L of S.ord) L.forEach((id, i) => { const t = S.teams[id]; t.lr = i + 1; t.ps = t.sc; t.lw = ''; });
  for (const g of S.sched[S.week]) { if (g.h === S.me || g.a === S.me) { const x = S.g; g.h === S.me ? book(S, g, x.us, x.them, S.week) : book(S, g, x.them, x.us, S.week); } else { const [a, b] = quick(S, g.h, g.a); book(S, g, a, b, S.week); } }
  const mg = S.g; if (mg) { if (S.week === WEEKS - 1) { S.riv = mg.win; S.tot.riv[mg.win ? 0 : 1]++; } S.last = { opp: mg.opp, us: mg.us, them: mg.them, win: mg.win, big: mg.big }; }
  S.fanr = null; if (mg) crowd(S, mg); after(S, bye, mg); S.week++; rank(S); heisWeek(S); S.recapWk = { from: old, to: rankOf(S, S.me) };
  recTick(S, mg && mg.win); if (mg) press(S, 'week', mg); S.g = null; rollEvent(S); if (S.week >= WEEKS) { S.ev = null; endRegular(S); }
}
function after(S, bye, g) {
  S.lu = []; if (g) { if (g.hurt) settle(S, 'out'); mvp(S); logGame(S, g); const v = P(S, S.mvp); if (v && g.win && g.big && !['riv', 'cc'].includes(g.big.k)) (v.aw = v.aw || []).push(['Bowl MVP', S.year]); }
  const st = Object.values(starters(S)).flat(), lead = S.roster.some(p => p.tr === 'Leader');
  for (const p of S.roster) {
    const on = g && g.pl ? g.pl.includes(p.id) : st.includes(p); if (p.nick) p.nick--; if (p.dn) { const n = p.hw + (p.hl > 1 && chance(S, .5) ? 1 : 0); p.nick = n + 2; p.dn = p.hl = p.hw = 0; if (n) { p.inj = n + 1; say(S, `${p.pos} ${p.n} played hurt: out ${weeks(n)}.`); } } p.gpa += gpaDelta(S, p, bye) + ((S.tut || []).includes(p.id) ? .25 : 0);
    addXp(S, p, (g && on ? gameXp(p, g, p.gv || 0) : 24) * { hard: 1.35, mid: 1, study: .65 }[S.practice] * (1 + fx(S, 'train') * .1) * (p.tr === 'Workhorse' ? 1.3 : 1));
      if (g) { const f = S.phase === 'post' ? 'pg' : 'gp'; p[f] = (p[f] || 0) + (on ? 1 : 0); p.mor += g.win ? 3 : lead ? -1 : -3; }
    p.mor += (on ? 1 : p.yr > 1 && !p.rs ? -1.5 : 0) + (S.practice === 'hard' ? -1 : 0) + (60 - p.mor) * .05 + (S.roster.some(q => q.tr === 'Partier') ? .3 : 0);
    if (p.inj) p.inj--; if (!p.sus && p.gpa < GPA_MIN) { p.sus = 1; say(S, `${p.pos} ${p.n} is suspended until their GPA is back to ${GPA_BACK}.`); } else if (p.sus && p.gpa >= GPA_BACK) { p.sus = 0; say(S, `${p.pos} ${p.n} is eligible again.`); }
  }
  tidy(S); setMine(S);
}

/* ---------- postseason ---------- */
// Standings: conference record, then the tied team that beat all the others it is tied with, then the ranking.
function byConf(S, c) {
  const pc = t => t.cw + t.cl ? t.cw / (t.cw + t.cl) : .5, o = S.teams.filter(t => t.conf === c).sort((a, b) => pc(b) - pc(a) || b.cw - a.cw || b.sc - a.sc);
  const same = (a, b) => pc(a) === pc(b) && a.cw === b.cw, F = o.some((t, i) => i && same(t, o[i - 1])) ? S.sched.flat().filter(g => g.s && S.teams[g.h].conf === c && S.teams[g.a].conf === c) : [], beat = (a, b) => F.some(g => g.h === a && g.a === b && g.s[0] > g.s[1] || g.a === a && g.h === b && g.s[1] > g.s[0]);
  for (let i = 0; i + 1 < o.length; i++) { let j = i; while (o[j + 1] && same(o[j + 1], o[i])) j++; const G = o.slice(i, j + 1), k = G.length > 1 ? G.findIndex(t => G.every(x => x === t || beat(t.id, x.id))) : 0; if (k > 0) { o.splice(i + k, 1); o.splice(i, 0, G[k]); } } return o;
}
const NM = ['National title', 'Semifinal', 'Quarterfinal'];
const seedOrder = n => { let a = [1]; while (a.length < n) { const m = a.length * 2 + 1; a = a.flatMap(x => [x, m - x]); } return a; };
// field: team ids, best seed first. Missing opponents are byes.
function bracket(f, home) { let z = 1; while (z < f.length) z *= 2; const o = seedOrder(z), g = []; for (let i = 0; i < z; i += 2) { const [x, y] = [o[i], o[i + 1]].sort((a, b) => a - b); g.push(f[y - 1] === undefined ? { h: f[x - 1], a: null, bye: 1, s: [1, 0] } : { h: f[x - 1], a: f[y - 1] }); } const n = Math.log2(z); return { rounds: [g], r: 0, n, seeds: f, home, names: Array.from({ length: n }, (_, i) => NM[n - 1 - i] || (n - i === 5 ? 'First round' : i ? 'Second round' : 'First round')) }; }
// Another school's win and loss once a postseason game is over. Yours are counted when you play.
function tally(S, g) { const hw = g.s[0] > g.s[1], W = hw ? g.h : g.a, L = hw ? g.a : g.h; if (W !== S.me) S.teams[W].w++; if (L !== S.me) S.teams[L].l++; }
function advance(S, b) { for (const g of b.rounds[b.r]) { if (!g.s) g.s = quick(S, g.h, g.a, b.r >= b.home); if (!g.bye) tally(S, g); } const w = b.rounds[b.r].map(g => g.s[0] > g.s[1] ? g.h : g.a); b.r++; if (b.r < b.n) { const n = []; for (let i = 0; i < w.length; i += 2) n.push(b.seeds.indexOf(w[i]) < b.seeds.indexOf(w[i + 1]) ? { h: w[i], a: w[i + 1] } : { h: w[i + 1], a: w[i] }); b.rounds.push(n); } else b.win = w[0]; }
function endRegular(S) {
  S.phase = 'post'; S.regW = me(S).w; S.regL = me(S).l; const ccs = []; S.confs.forEach((c, ci) => { if (!c.k) return; const o = byConf(S, ci); ccs.push(c.l < 2 || c.x === 2 ? { c: ci, h: o[0].id, a: o[1].id } : { c: ci, h: o[0].id, a: null, s: [1, 0] }); }); S.crank = S.confs[me(S).conf].k ? byConf(S, me(S).conf).indexOf(me(S)) + 1 : 0;
  S.po = { cc: ccs.find(g => !g.s && (g.h === S.me || g.a === S.me)) || null, ccs, rounds: [], r: 0, n: 9, names: [], champs: [], seeds: [], bowl: null, in: false }; if (!S.po.cc) selectField(S);
}
// The two playoff fields for a list of conference champions. auto: teams that are in no matter where they are ranked.
// Major, 12 teams: every unbeaten team, the power champions, the top-ranked team from a mid-major conference, an independent in the top 12, then the best of the rest.
// Minor (FCS), 24 teams: unbeaten teams and conference champions, then the best of the rest. SWAC and MEAC champions play each other in a bowl instead; the other schools there can still get in.
const clean = t => !t.l && t.w > 9;
// The two teams for that bowl. An unbeaten champion plays for the title, and the next team of the conference goes to the bowl.
const celeb = (S, ch) => { const T = S.teams, x = ch.filter(i => S.confs[T[i].conf].x); return x.length !== 2 ? [] : x.map(i => clean(T[i]) ? byConf(S, T[i].conf).find(t => !clean(t)).id : i); };
function fields(S, ch) {
  const T = S.teams, fill = (auto, list, n) => { auto = [...new Set(auto)].slice(0, n); const f = auto.slice(); for (const i of list) { if (f.length >= n) break; if (!f.includes(i)) f.push(i); } return { f: f.sort((a, b) => rankOf(S, a) - rankOf(S, b)), auto, out: list.filter(i => !f.includes(i)).slice(0, 4) }; };
  const top = S.ord[0].find(i => T[i].lv === 1 && S.confs[T[i].conf].k), ind = S.ord[0].slice(0, 12).filter(i => !S.confs[T[i].conf].k && T[i].pres >= 80), cb = celeb(S, ch), ok = i => !cb.includes(i), un = S.teams.filter(clean).map(t => t.id);
  return { big: fill([...un.filter(i => T[i].lv < 2), ...ch.filter(i => T[i].lv === 0), ...(top === undefined ? [] : [top]), ...ind], S.ord[0], 12), sm: S.ord[1].length > 23 ? fill([...un, ...ch].filter(i => T[i].lv === 2 && ok(i)), S.ord[1].filter(ok), 24) : null };
}
// Bowl games. Each has two conferences it usually takes teams from, best bowls first. Used when the real conferences are loaded; the made-up league has its own.
const BOWLS = `Citrus Bowl|Orlando, FL|SEC|Big Ten;Alamo Bowl|San Antonio, TX|Big 12|Big Ten;Pop-Tarts Bowl|Orlando, FL|ACC|Big 12;ReliaQuest Bowl|Tampa, FL|SEC|Big Ten;Gator Bowl|Jacksonville, FL|SEC|ACC;Texas Bowl|Houston, TX|SEC|Big 12;Las Vegas Bowl|Las Vegas, NV|Big Ten|SEC;Music City Bowl|Nashville, TN|SEC|Big Ten;Holiday Bowl|San Diego, CA|ACC|Big 12;Sun Bowl|El Paso, TX|ACC|Big Ten;Liberty Bowl|Memphis, TN|SEC|Big 12;Duke's Mayo Bowl|Charlotte, NC|ACC|Big Ten;Pinstripe Bowl|Bronx, NY|Big Ten|ACC;Cactus Bowl|Tempe, AZ|Big 12|Big Ten;Gasparilla Bowl|Tampa, FL|SEC|Big 12;Independence Bowl|Shreveport, LA|Big 12|Big Ten;Birmingham Bowl|Birmingham, AL|SEC|American;Military Bowl|Annapolis, MD|ACC|American;Fenway Bowl|Boston, MA|ACC|Sun Belt;Poinsettia Bowl|San Diego, CA|Pac-12|ACC;Armed Forces Bowl|Fort Worth, TX|American|Mountain West;First Responder Bowl|Dallas, TX|American|Sun Belt;Boca Raton Bowl|Boca Raton, FL|American|Independents;Hawaii Bowl|Honolulu, HI|Mountain West|Pac-12;New Mexico Bowl|Albuquerque, NM|Mountain West|American;Frisco Bowl|Frisco, TX|Mountain West|Conference USA;Frisco Football Classic|Frisco, TX|American|MAC;Cure Bowl|Orlando, FL|Sun Belt|MAC;New Orleans Bowl|New Orleans, LA|Sun Belt|Conference USA;68 Ventures Bowl|Mobile, AL|Sun Belt|MAC;Famous Idaho Potato Bowl|Boise, ID|Pac-12|MAC;Arizona Bowl|Tucson, AZ|Mountain West|MAC;Myrtle Beach Bowl|Conway, SC|Sun Belt|Conference USA;Puerto Rico Bowl|Bayamon, PR|MAC|Conference USA;San Juan Bowl|San Juan, PR|Pac-12|Sun Belt;Salute to Veterans Bowl|Montgomery, AL|American|Conference USA`.split(';').map(x => x.split('|'));
const FAKE = 'Tin Lantern Bowl;Saltwater Bowl;Copper Kettle Bowl;Prairie Fire Bowl;Lighthouse Bowl;Harvest Moon Bowl;Big River Bowl;Canyon Bowl'.split(';').map(n => [n, '', '', '']);
const NY6 = { 'Rose Bowl': 'Pasadena, CA', 'Sugar Bowl': 'New Orleans, LA', 'Orange Bowl': 'Miami Gardens, FL', 'Cotton Bowl': 'Arlington, TX', 'Peach Bowl': 'Atlanta, GA', 'Fiesta Bowl': 'Glendale, AZ' }, CITY = { ...NY6, 'Celebration Bowl': 'Atlanta, GA', ...Object.fromEntries(BOWLS.map(b => [b[0], b[1]])) };
const realL = S => ['SEC', 'Big Ten', 'ACC', 'Big 12'].every(n => S.confs.some(c => c.n === n));
// Two of the big six host semifinals and the rest quarterfinals. The Rose Bowl is always a quarterfinal. Year 1 is the 2026 season.
const semis = S => [['Orange Bowl', 'Sugar Bowl'], ['Orange Bowl', 'Cotton Bowl'], ['Fiesta Bowl', 'Peach Bowl']][(S.year - 1) % 3], LIKE = { SEC: 'Sugar Peach Cotton Orange Fiesta Rose', 'Big Ten': 'Rose Fiesta Cotton Peach Orange Sugar', ACC: 'Orange Peach Cotton Sugar Fiesta Rose', 'Big 12': 'Fiesta Cotton Sugar Peach Orange Rose' };
// A strong independent goes where the ACC teams go.
const tie = (S, t) => { const c = S.confs[t.conf]; return !c.k && c.l < 2 && t.pres >= 80 ? 'ACC' : c.n; };
// Seeds 1 to 3 choose their quarterfinal bowl in order and seed 4 gets the one left. want: your own choice.
function bigBowls(S, b, want) { const free = Object.keys(NY6).filter(n => !semis(S).includes(n)), at = [0, 2, 3, 1], q = []; for (let k = 0; k < 4; k++) { const id = b.seeds[k], l = (LIKE[tie(S, S.teams[id])] || 'Fiesta Cotton Peach Sugar Orange Rose').split(' ').map(n => n + ' Bowl'), n = id === S.me && free.includes(want) ? want : l.find(n => free.includes(n)); q[at[k]] = n; free.splice(free.indexOf(n), 1); } return { 1: q, 2: semis(S) }; }
const canPick = S => { const p = S.po; return !!(S.phase === 'post' && p && p.rounds.length && !p.minor && p.bw && p.r === 0 && !p.picked && p.seeds.indexOf(S.me) >= 0 && p.seeds.indexOf(S.me) < 3); };
// Bowls still open when your turn comes.
const openBowls = S => { const p = S.po, k = p.seeds.indexOf(S.me), at = [0, 2, 3, 1], gone = at.slice(0, k).map(j => p.bw[1][j]); return p.bw[1].filter(n => !gone.includes(n)); };
function pickBowl(S, n) { if (!canPick(S) || !openBowls(S).includes(n)) return 'That bowl is taken'; S.po.bw = bigBowls(S, S.po, n); S.po.picked = 1; return ''; }
// Name of round i for your own path through the bracket: the bowl when there is one.
const rn = (S, i, B = S.po) => { const k = B.rounds[0] ? B.rounds[0].findIndex(g => g.h === S.me || g.a === S.me) : -1; return B.bw && B.bw[i] && k >= 0 ? B.bw[i][k >> i] : B.names[i]; };
// Every bowl outside the playoff: six wins gets a team in, and teams with five fill any spots left. Bowls take the best team left from their conferences and avoid rematches.
function mkBowls(S, field, ch, live) {
  const T = S.teams, real = realL(S), list = real ? BOWLS : FAKE, L = S.ord[0].filter(i => !field.includes(i)), won = L.filter(i => T[i].w >= 6), short = L.filter(i => T[i].w === 5), n = Math.min(list.length * 2, won.length + short.length) & ~1; let left = [...won, ...short].slice(0, n); if (won.includes(S.me) && !left.includes(S.me)) left[n - 1] = S.me;
  const met = (a, b) => S.sched.some(w => w.some(g => g.h === a && g.a === b || g.h === b && g.a === a)), out = list.slice(0, real ? list.length : n / 2).map(b => ({ n: b[0], t: [] })), take = (g, i) => { g.t.push(i); left.splice(left.indexOf(i), 1); }, fits = (g, i) => !g.t.length || !met(g.t[0], i) && (T[g.t[0]].conf !== T[i].conf || !S.confs[T[i].conf].k);
  if (real) for (let k = 0; k < list.length; k++) for (const c of [list[k][2], list[k][3]]) { const o = left.filter(i => tie(S, T[i]) === c && fits(out[k], i)); if (o.length) take(out[k], live && o.length > 1 && chance(S, .3) ? o[1] : o[0]); }
  for (const g of out.slice().sort((a, b) => b.t.length - a.t.length)) while (g.t.length < 2 && left.length) take(g, left.find(i => fits(g, i)) ?? left[0]);
  const r = out.filter(g => g.t.length === 2).map(g => ({ n: g.n, h: g.t[0], a: g.t[1] })), x = celeb(S, ch); if (x.length) r.push({ n: 'Celebration Bowl', h: x[0], a: x[1] }); return r;
}
// Bowls you won this season, playoff rounds included.
function wonBowls(S) { const p = S.po, r = p.bowlWin ? [p.bowl.n] : []; if (p.bw) for (const i of [1, 2]) { const k = (p.rounds[i] || []).findIndex(g => g.s && (g.s[0] > g.s[1] ? g.h : g.a) === S.me); if (k >= 0) r.push(p.bw[i][k]); } return r; }
const mkB = (S, x, lv) => x && ((b => { b.names[b.n - 1] = lv ? 'Minor championship' : 'National championship'; return Object.assign(b, { auto: x.auto, out: x.out, minor: lv, bw: !lv && realL(S) ? bigBowls(S, b) : null }); })(bracket(x.f, lv ? 4 : 1)));
// The playoffs as they stand: real once the fields are set, otherwise what they would be if the season ended today.
function outlook(S) {
  const po = S.po; if (po && po.rounds.length) { const all = [...(po.slate || [])]; if (po.bowl) all.splice(po.bowl.at || 0, 0, po.bowl); return { live: 1, big: po.minor ? po.other : po, sm: po.minor ? po : po.other, bowls: all }; }
  const ch = S.confs.map((c, i) => c.k ? byConf(S, i)[0].id : -1).filter(i => i >= 0), f = fields(S, ch); return { live: 0, big: mkB(S, f.big, 0), sm: mkB(S, f.sm, 1), bowls: S.week > 5 ? mkBowls(S, f.big.f, ch, 0) : [] };
}
function selectField(S) {
  const po = S.po, T = S.teams; for (const t of T) t.lw = ''; for (const g of po.ccs) if (g.a !== null) { if (!g.s) g.s = quick(S, g.h, g.a, true); const hw = g.s[0] > g.s[1], H = T[g.h], A = T[g.a]; H.lw = hw ? 'W' : 'L'; A.lw = hw ? 'L' : 'W'; hw ? (H.w++, A.l++) : (A.w++, H.l++); }
  const ch = po.ccs.map(g => g.s[0] > g.s[1] ? g.h : g.a); for (const i of ch) T[i].cc = 1; for (const L of S.ord) L.forEach((id, i) => { T[id].lr = i + 1; T[id].ps = T[id].sc; }); rank(S); S.regRank = rankOf(S, S.me); po.champs = ch; heisVote(S); if (ch.includes(S.me)) { S.tot.conf++; say(S, `${S.confs[me(S).conf].n} champions.`); }
  const F = fields(S, ch), mineL = me(S).lv === 2 && !!F.sm, B = mkB(S, F.big, 0), L = mkB(S, F.sm, 1), my = mineL ? L : B, other = mineL ? B : L;
  Object.assign(po, my, { other, in: my.seeds.includes(S.me), cc: po.cc }); const all = mkBowls(S, B.seeds, ch, 1), at = all.findIndex(g => g.h === S.me || g.a === S.me); if (at >= 0) po.bowl = { ...all.splice(at, 1)[0], at }; po.slate = all; watch(S); press(S, 'field');
}
// Trouble in the locker room. Once the postseason is set, unhappy players start talking about leaving, and more of them do when the season ends early.
function watch(S) {
  const po = S.po, out = !!po && !po.in && !po.bowl, t = me(S); S.wy = S.year; S.meets = 2; if (out) for (const p of S.roster) p.mor = Math.max(0, p.mor - 6);
  for (const p of S.roster) { p.why = ''; if (p.yr > 3 || p.tr === 'Loyal' || p.rs) continue; if (p.mor < 45) p.why = 'Unhappy here'; else if (p.yr > 1 && (p.gp || 0) < 3 && S.tenure) p.why = 'Wants to play'; else if (out && p.ovr > t.pres + 2 && chance(S, .22)) p.why = 'Wants a winner'; else if (p.ovr > t.pres + 5 && chance(S, .28)) p.why = 'A bigger school is calling'; if (p.why) say(S, `${p.pos} ${p.n} may transfer: ${p.why.toLowerCase()}.`); }
}
// One talk per player each round, two talks a round. It always helps morale and may change their mind.
const meetPc = p => clamp(.22 + (p.mor - 40) / 130 - (p.why === 'A bigger school is calling' ? .08 : 0), .08, .75);
function meet(S, id) { const p = P(S, id); if (!p || !p.why) return ''; if (!S.meets) return 'No talks left until the next round'; if (p.mt === S.rt) return 'You already talked this round'; S.meets--; p.mt = S.rt; const ok = chance(S, meetPc(p)); p.mor = Math.min(100, p.mor + 9); if (ok) { p.why = ''; p.mor = Math.max(p.mor, 55); } return ok ? `${p.n} is staying` : `${p.n} is still thinking about it`; }
// What kind of night it is, for the big-game screens.
function bigGame(S) { if (S.phase !== 'post') return S.week === WEEKS - 1 && myGame(S) ? { k: 'riv', n: 'Rivalry game', c: '' } : null; const po = S.po; if (inCC(S)) return { k: 'cc', n: S.confs[po.cc.c].n + ' championship', c: '' }; const n = postName(S), c = CITY[n] || ''; if (po.bowl && !po.bowl.s) return { k: 'bowl', n, c }; const left = po.n - po.r; return left === 1 ? { k: po.minor ? 'min' : 'nat', n, c: !po.minor && realL(S) && S.year === 1 ? 'Las Vegas, NV' : '' } : { k: left < 4 && CITY[n] ? 'ny' : 'po', n, c, r: po.names[po.r] }; }
const inCC = S => !!(S.po && S.po.cc && !S.po.rounds.length);
function postGame(S) { const po = S.po; if (!po) return null; if (inCC(S)) return po.cc; if (po.r >= po.n) return null; if (po.r === 0 && po.bowl && !po.bowl.s) return po.bowl; return po.rounds[po.r].find(g => (g.h === S.me || g.a === S.me) && !g.s) || null; }
const postName = S => inCC(S) ? S.confs[S.po.cc.c].n + ' title game' : S.po.bowl ? S.po.bowl.n : rn(S, S.po.r);
// Under the title on the game screen: which round it is and where it is played.
const postWhere = S => { if (inCC(S)) return ''; const n = postName(S), r = S.po.bowl ? '' : S.po.names[S.po.r]; return [n === r ? '' : r, CITY[n] || ''].filter(Boolean).join(', '); };
function postKick(S) { const g = postGame(S); if (!g) return null; return startGame(S, g.h === S.me ? g.a : g.h, !inCC(S) && S.po.r < S.po.home && !S.po.bowl ? g.h === S.me : null, postName(S), bigGame(S)); }
function finishPost(S) {
  const po = S.po, cc = inCC(S), old = rankOf(S, S.me); if (cc) po.cc = po.ccs.find(g => g.c === po.cc.c) || po.cc; const mine = postGame(S), mg = S.g; if (mine && S.g) { const x = S.g; mine.s = mine.h === S.me ? [x.us, x.them] : [x.them, x.us]; if (!cc) x.win ? me(S).w++ : me(S).l++; crowd(S, x); after(S, false, x); S.last = { opp: x.opp, us: x.us, them: x.them, win: x.win, big: x.big }; if (po.bowl === mine) po.bowlWin = x.win; }
  else if (!cc) { for (const p of S.roster) { if (p.inj) p.inj--; if (p.nick) p.nick--; } setMine(S); } // a week off heals
  S.g = null; if (cc) { if (!mine.s) mine.s = quick(S, mine.h, mine.a, true); recTick(S); return selectField(S); } recTick(S); S.meets = 2;
  if (mine && mine.s && po.bowl === mine) tally(S, mine); for (const g of po.slate || []) if (!g.s) { g.s = quick(S, g.h, g.a, true); tally(S, g); }
  if (po.other && po.other.r < po.other.n) advance(S, po.other); advance(S, po); if (mine && mine.s) press(S, 'post', mg); if (po.r >= po.n) { while (po.other && po.other.r < po.other.n) advance(S, po.other); rank(S, 1); S.recapWk = { from: old, to: rankOf(S, S.me) }; if (po.win === S.me) { S.tot.titles++; say(S, me(S).lv === 2 ? 'Minor champions!' : 'National champions!'); } const row = b => { const g = b && b.rounds[b.n - 1][0]; return g && (g.s[0] > g.s[1] ? [g.h, g.a, g.s[0], g.s[1]] : [g.a, g.h, g.s[1], g.s[0]]); }, m = row(po), o = row(po.other); S.ch.unshift({ y: S.year, big: me(S).lv === 2 ? o : m, fcs: me(S).lv === 2 ? m : o }); S.ch.length = Math.min(60, S.ch.length); review(S); }
}
// One line for the history list: how the season ended.
function outcome(S) { const po = S.po; if (po.win === S.me) return me(S).lv === 2 ? 'Minor champions' : 'National champions'; if (po.bowl) return (po.bowlWin ? 'Won ' : 'Lost ') + po.bowl.n; if (!po.in) return S.po.champs.includes(S.me) ? 'Conference champions' : 'No postseason'; const i = po.rounds.findIndex(r => r.some(g => !g.bye && (g.h === S.me && g.s[0] < g.s[1] || g.a === S.me && g.s[1] < g.s[0]))); return i === po.n - 1 ? 'Lost title game' : po.bw && po.bw[i] ? 'Lost ' + rn(S, i) : 'Lost in ' + po.names[i].toLowerCase(); }

/* ---------- off-season ---------- */
// Honors a player keeps on their profile: [name, year].
function honors(S) {
  const t = me(S), st = Object.values(starters(S)).flat(), up = (t.w - t.l) * .35 + (S.po.win === S.me ? 3 : 0), give = (p, a) => { (p.aw = p.aw || []).push([a, S.year]); }, bar = { QB: 1.5, RB: 1, WR: .5 }, bw = wonBowls(S); let fr = null;
  for (const p of S.roster) { if (S.po.win === S.me && !p.rs) give(p, 'Champion'); if (!p.rs) for (const n of bw) give(p, n); if (!st.includes(p)) continue; const v = p.ovr + up + norm(S, 0, 2); p.hv = v + (bar[p.pos] || 0); if (v >= 93 - [0, 4, 16][t.lv]) give(p, 'All-American'); if (v >= 83 - [0, 12, 22][t.lv]) give(p, 'All-Conference'); if (p.yr === 1 && v >= 80 - [0, 8, 20][t.lv] && (!fr || v > fr[1])) fr = [p, v]; }
  if (fr) give(fr[0], 'Freshman of the Year');
  for (const [a, ps] of [['Offensive Player of the Year', ['QB', 'RB', 'WR', 'TE', 'OL']], ['Defensive Player of the Year', ['DL', 'LB', 'DB']]]) { const b = st.filter(p => ps.includes(p.pos)).sort((x, y) => (y.hv || 0) - (x.hv || 0))[0]; if (b && b.hv > 89 - [0, 10, 21][t.lv]) { give(b, a); say(S, `${b.n} is the conference ${a}.`); } }
  for (const p of S.roster) { delete p.hv; (p.yrs = p.yrs || []).push({ y: S.year, yr: p.yr, rs: p.rs, ovr: Math.floor(p.ovr), xl: xlOf(p), gp: (p.gp || 0) + (p.pg || 0), st: p.st }); }
}
function mvp(S) { const v = p => { const d = k => (p.st[k] || 0) - ((p.pst || {})[k] || 0); return d('py') * .04 + d('pt') * 4 - d('pi') * 3 + (d('ry') + d('cy')) * .1 + (d('rt') + d('ct') + d('kt')) * 6 + d('sk') * 3 + d('tk') * 5; }; let b = null, bv = 0, c = null, cv = 0; for (const p of S.roster) { const x = v(p), y = ['tt', 'fg'].reduce((a, k) => a + ((p.st[k] || 0) - ((p.pst || {})[k] || 0)) * (k === 'fg' ? 3 : 1), 0); p.gv = x; if (x > bv) { bv = x; b = p; } if (y > cv) { cv = y; c = p; } p.pst = { ...p.st }; } b = b || c; if (b) b.mvp = (b.mvp || 0) + 1; S.mvp = b ? b.id : 0; } // on a bad day the best tackler or the kicker
// Job security. A bad year puts you on the hot seat, and the school says so. On the seat you have to clearly improve, and then it is over.
// One terrible year is only the end when the team was also still losing at the finish, and never in your first year.
const seatNeed = S => clamp((S.hist[0] && S.hist[0].team === S.me ? S.hist[0].rw : 0) + 2, S.exp - 3, S.exp - 1);
const lost4 = S => S.sched.map((_, i) => myGame(S, i)).filter(g => g && g.s).slice(-4).filter(g => (g.h === S.me) !== (g.s[0] > g.s[1])).length;
function hotSeat(S, r) {
  const w = S.regW, was = S.seat || 0, dw = w - S.exp, need = was ? seatNeed(S) : 0, won = `${w}-${S.regL}${r.w + r.l > w + S.regL ? ' in the regular season' : ''}`, awful = (dw <= -4 && w <= S.exp * .4 || !w && dw < -1) && S.sec < 45; r.why = ''; S.seat = 0;
  if (was && w < need && !r.title && !r.conf) { r.why = `Another bad year, ${won}. It took ${need} win${need === 1 ? '' : 's'} to stay.`; return true; }
  if (was) { S.sec = Math.max(S.sec, 40); say(S, `You turned it around at ${me(S).n}. The hot seat is gone.`); }
  else if (S.tenure > 1 && awful && lost4(S) > 2 && S.sec < 35) { r.why = `${won}, and they expected ${S.exp} wins. No sign of a turnaround.`; return true; }
  else if (awful || S.sec < 20 && dw < 0) { S.seat = r.seat = 1; S.sec = Math.max(S.sec, 5); r.why = `${won}, and they expected ${S.exp} wins.`; say(S, `You are on the hot seat at ${me(S).n}. They want a better year.`); }
  return false;
}
/* ---------- school records, the chase for them, and what a season leaves behind ---------- */
// S.rec holds the records of the school you coach now: 'py' is one season, 'py.c' a career there. The books of schools you left wait in S.recs.
// Every school starts with records from before your time: [name, position, season: small school, extra at a giant, luck, career: the same three].
const RECS = { py: ['passing yards', 'QB', 1480, 520, 300, 3700, 1300, 700], pt: ['passing touchdowns', 'QB', 14, 5, 5, 34, 12, 10], ry: ['rushing yards', 'RB', 620, 280, 180, 1500, 650, 400], rt: ['rushing touchdowns', 'RB', 7, 3, 3, 16, 7, 6], cy: ['receiving yards', 'WR', 960, 320, 240, 2250, 800, 500], ct: ['touchdown catches', 'WR', 9, 4, 4, 21, 9, 7], sk: ['sacks', 'DL', 5, 2, 2, 11, 4, 4], ic: ['interceptions', 'DB', 8, 2, 3, 18, 5, 5] };
const recHash = (...a) => { let h = 2166136261; for (const x of a) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; } h = Math.imul(h ^ h >>> 16, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
const recName = k => (k.endsWith('.c') ? 'career ' : '') + RECS[k.slice(0, 2)][0];
function oldRec(S, k, c) { const i = Object.keys(RECS).indexOf(k) * 2 + c, id = S.me, h = n => recHash(id * 131 + 7, i, n), r = RECS[k], u = clamp((me(S).pres - 40) / 55, 0, 1), o = 2 + c * 3; return { v: Math.max(2, Math.round((r[o] + u * r[o + 1] + h(1) * r[o + 2]) * (S.qlen || 120) / 120)), n: F1[Math.floor(h(2) * F1.length)] + ' ' + F2[Math.floor(h(3) * F2.length)], p: r[1], y: -Math.floor(2 + h(4) * 27), t: id }; }
// A player's numbers at this school only: someone you brought along starts at zero here.
const hereOf = (S, p) => { const at = y => (S.hist.find(h => h.y === y) || { team: S.me }).team === S.me, a = p.yrs || []; return a.every(y => at(y.y)) ? careerOf(S, p) : a.filter(y => at(y.y)).map(y => y.st || {}).concat(a.some(y => y.y === S.year) ? [] : [p.st || {}]).reduce(merge, {}); };
function recs(S) {
  if (S.rec && S.recT === S.me) return S.rec; const was = S.rec || {}, first = S.recT === undefined; if (!first) { (S.recs = S.recs || {})[S.recT] = was; } S.recT = S.me; if (S.recs && S.recs[S.me]) { S.rec = S.recs[S.me]; delete S.recs[S.me]; return S.rec; }
  // Careers from before the school books: the four records the game already kept stay yours, and so does anything better than the old names.
  const R = S.rec = {}, off = !['pre', 'week', 'post'].includes(S.phase), put = (k, x) => { if (x && x.v > 0 && (x.t === undefined || x.t === S.me) && (x.y < S.year || off) && (!R[k] || x.v > R[k].v)) R[k] = { v: x.v, n: x.n, p: x.p || RECS[k.slice(0, 2)][1], y: x.y, t: S.me, ...(x.id ? { id: x.id } : {}) }; }, mine = y => S.hist.some(h => h.y === y && h.team === S.me);
  if (first && S.hist.some(h => h.team === S.me)) for (const k in was) if (RECS[k]) put(k, was[k]); const kept = Object.keys(R);
  if (S.hist.some(h => h.team === S.me)) { if (S.rx) for (const k in RECS) { put(k, S.rx[k + '.s']); put(k + '.c', S.rx[k + '.c']); } for (const p of [...S.legends, ...(S.hof || []), ...S.roster]) for (const k in RECS) { const a = (p.yrs || []).filter(y => mine(y.y) && y.st); for (const y of a) put(k, { v: y.st[k], n: p.n, p: p.pos, y: y.y, id: p.id }); if (a.length) put(k + '.c', { v: a.reduce((n, y) => n + (y.st[k] || 0), 0), n: p.n, p: p.pos, y: a[a.length - 1].y, id: p.id }); } }
  for (const k in RECS) for (const c of [0, 1]) { const q = c ? k + '.c' : k, o = oldRec(S, k, c); if (!R[q] || !kept.includes(q) && R[q].v < o.v) R[q] = o; } return R;
}
// After every game: which school records fell. S.rbk is this season's list, S.rnew the ones from the last game.
function recWeek(S, end) {
  const R = recs(S); if (!S.rbk || S.rbk.y !== S.year) S.rbk = { y: S.year, l: [] }; if (!end) S.rnew = [];
  for (const p of S.roster) { if (p.rs) continue; const c = hereOf(S, p); for (const k in RECS) for (const q of [k, k + '.c']) { const v = (q === k ? p.st : c)[k] || 0, r = R[q]; if (v <= r.v) continue; if (r.id !== p.id || q === k && r.y !== S.year) { const o = S.rbk.l.find(x => x.k === q); if (o) Object.assign(o, { id: p.id, n: p.n, p: p.pos }); else S.rbk.l.push({ k: q, id: p.id, n: p.n, p: p.pos, o: r.v, on: r.n, oy: r.y }); if (!end) S.rnew = S.rnew.filter(x => x !== q).concat(q); } R[q] = { v, n: p.n, p: p.pos, y: S.year, t: S.me, id: p.id }; } }
}
// A player of yours who can take a school record in the next one to three games at the pace he is on, or null. Your closest and biggest one.
function chase(S) {
  if (!['pre', 'week', 'post'].includes(S.phase)) return null; const R = recs(S), left = S.phase === 'post' ? +!!postGame(S) : S.sched.slice(S.week).filter((_, i) => myGame(S, S.week + i)).length; let best = null, bv = 99;
  for (const p of S.roster) { if (p.rs || p.inj || p.sus) continue; const c = hereOf(S, p), n = (p.gp || 0) + (p.pg || 0), G = n + (p.yrs || []).reduce((a, y) => a + (y.gp || 0), 0); for (const k in RECS) for (const q of [k, k + '.c']) { const r = R[q], s = q === k, have = (s ? p.st : c)[k] || 0, need = r.v + 1 - have, a = n > 2 ? (p.st[k] || 0) / n : G > 5 ? (c[k] || 0) / G : 0; if (need < 1 || !a || r.id === p.id && (!s || r.y === S.year)) continue; const g = need / a; if (g > Math.min(3, left) * 1.1) continue; const x = g - (k[1] === 'y' ? .8 : 0) - (k === 'py' ? .3 : 0) + (s ? 0 : .2); if (x < bv) { bv = x; best = { id: p.id, n: p.n, pos: p.pos, k: q, name: recName(q), have, rec: r.v, need, by: r.n, y: r.y }; } } }
  return best;
}
// The season record keeps every game as one short word: opponent, h(ome) a(way) n(eutral), score, #rank of the opponent, then C(onference title), B(owl) or P and the rounds left.
const gamesOf = r => (r.gs || '').split(' ').filter(Boolean).map(x => { const m = x.match(/^(\d+)([han])(\d+)-(\d+)(?:#(\d+))?(C|B|P\d)?$/); return m && { o: +m[1], at: m[2], us: +m[3], them: +m[4], rk: +m[5] || 0, p: m[6] || '' }; }).filter(Boolean);
const starV = (s, pos) => { const v = k => s[k] || 0; return (v('py') * .04 + v('pt') * 4 - v('pi') * 2 + (v('ry') + v('cy') + v('kr') * .3) * .1 + (v('rt') + v('ct') + v('kt')) * 6 + v('sk') * 6 + v('ic') * 8 + v('ff') * 6 + v('tt') * .8 + v('fg')) * (PWT[pos] || .8); }, SHOW = ['py', 'pt', 'pi', 'ry', 'rt', 'cr', 'cy', 'ct', 'kr', 'kt', 'tt', 'sk', 'ic', 'ff', 'tk', 'fg'];
const AWO = ['Heisman Trophy', 'Player of the Year', 'Offensive Player of the Year', 'Defensive Player of the Year', 'Freshman of the Year', 'All-American', 'Bowl MVP', 'All-Conference'];
// The best player of a season, from everyone still remembered. Works for seasons that were never written down in detail.
function starOf(S, r) { if (r.star) return r.star; let b = null, bv = 0; for (const p of [...S.roster, ...S.legends, ...(S.hof || []), ...(S.out || [])]) { const y = (p.yrs || []).find(y => y.y === r.y); if (!y || !y.st || y.rs === 1) continue; const aw = (p.aw || []).filter(a => a[1] === r.y && !['Champion', ...(r.bw || [])].includes(a[0])).map(a => a[0]), v = starV(y.st, p.pos) + (aw.some(a => /Year|Heisman/.test(a)) ? 25 : 0); if (v > bv) { bv = v; b = { id: p.id, n: p.n, pos: p.pos, yr: y.yr, ovr: Math.floor(y.ovr || p.ovr), s: Object.fromEntries(SHOW.filter(k => y.st[k]).map(k => [k, y.st[k]])), aw: AWO.filter(a => aw.includes(a) && (a !== 'All-Conference' || !aw.includes('All-American'))).slice(0, 4) }; } } return b; }
function seasonIn(S, r) { // at the start of the review: the games, the star, the team's numbers, the spending. Your games are shorter than the others, so places in the conference compare you as if they were as long (z).
  const t = me(S), po = S.po, L = [], add = (g, at, p) => { if (!g || !g.s || g.bye || g.a === null) return; const h = g.h === S.me, o = S.teams[h ? g.a : g.h], k = rankOf(S, o.id), z = h ? g.s : [g.s[1], g.s[0]]; L.push({ s: `${o.id}${at || (h ? 'h' : 'a')}${z[0]}-${z[1]}${k <= 25 && (o.lv === 2) === (t.lv === 2) ? '#' + k : ''}${p}`, win: z[0] > z[1], q: S.pw[o.id] + (p ? 3 : 0) + (at || h ? 0 : 1.5), m: z[0] - z[1] }); };
  for (let i = 0; i < WEEKS; i++) add(myGame(S, i), '', ''); const cc = po.cc && (po.ccs || []).find(g => g.c === po.cc.c); add(cc, 'n', 'C'); add(po.bowl, 'n', 'B'); if (po.in) po.rounds.forEach((x, i) => add(x.find(g => g.h === S.me || g.a === S.me), i < po.home ? '' : 'n', 'P' + (po.n - i))); r.gs = L.map(x => x.s).join(' ');
  const top = (win, f) => L.map((x, i) => [x.win === win ? f(x) : -1e9, i]).sort((a, b) => b[0] - a[0])[0] || [-1e9], b = top(true, x => x.q + clamp(x.m, 0, 28) * .12), w = top(false, x => -x.q - x.m); r.bt = [b[0] > -1e9 ? b[1] : -1, w[0] > -1e9 ? w[1] : -1];
  r.star = starOf(S, r); r.exp = S.exp; r.p0 = Math.round(t.pres); r.dif = S.dif;
  const X = {}, ts = S.teams.filter(x => S.confs[t.conf].k ? x.conf === t.conf : (x.lv === 2) === (t.lv === 2)); for (const x of ts) X[x.id] = { g: 0, f: 0, a: 0, p: x.yg ? x.yp / x.yg : 0, r: x.yg ? x.yr / x.yg : 0 }; for (const g of allGames(S)) for (const [i, x, y] of [[g.h, g.s[0], g.s[1]], [g.a, g.s[1], g.s[0]]]) if (X[i]) { X[i].g++; X[i].f += x; X[i].a += y; } const M = X[S.me], n = M.g || 1, sum = k => S.roster.reduce((a, p) => a + (p.st[k] || 0), 0); for (const x of Object.values(X)) { x.f /= x.g || 1; x.a /= x.g || 1; } M.p = Math.max(sum('py'), sum('cy')) / n; M.r = sum('ry') / n; const oth = Object.values(X).filter(x => x.g && x !== M), avg = oth.reduce((a, x) => a + x.f + x.a, 0) / (oth.length || 1), z = clamp(avg / Math.max(5, M.f + M.a), 1, 3), zy = clamp(avg / 28 * 120 / (S.qlen || 120), 1, 4), at = (k, d) => 1 + oth.filter(x => (x[k] - M[k] * (k < 'g' ? z : zy)) * d > 0).length, d1 = v => Math.round(v * 10) / 10; r.tm = [d1(M.f), at('f', 1), d1(M.a), at('a', -1), Math.round(M.p), at('p', 1), Math.round(M.r), at('r', 1), ts.length]; if (!S.confs[t.conf].k) r.tm.push(1);
  r.sp = Object.fromEntries(['rec', 'nil', 'port', 'keep', 'inv'].filter(k => S.led[k]).map(k => [k, S.led[k]])); r.rb = S.rbk.l.map(({ k, n, p, o, on, oy }) => ({ k, v: S.rec[k].v, n, p, o, on, oy })); for (const x of r.rb) if (x.k.length < 3) r.notes.push(`${x.n} set the school record for ${recName(x.k)}: ${x.v}.`);
}
function seasonOut(S, r) { r.sec1 = S.sec; r.rep1 = S.rep; r.p1 = Math.round(me(S).pres); r.grade = gradeOf(r); keepGoals(S); } // at its end: what changed, and the grade
const keepGoals = S => { const r = S.hist[0]; if (r && r.y === S.year && r.gs !== undefined) r.go = S.goals.map(g => [g.t, g.cc, g.done ? 1 : 0]); };
// The report card. Half of what counts as normal is the win goal, the other half is the name of the school: 8-4 is an A at a small one and a C at a giant.
const GRADES = [['A+', 4.4], ['A', 2.4], ['A-', 1.6], ['B+', .9], ['B', .1], ['B-', -.6], ['C+', -1.2], ['C', -2.5], ['C-', -3.2], ['D+', -3.8], ['D', -4.6], ['D-', -5.4], ['F', -99]];
function gradeOf(r) {
  if (r.title) return 'A+'; const par = r.exp * .55 + (4 + clamp((r.p0 - 40) / 52, 0, 1.1) * 6) * .45 + .3, post = gamesOf(r).filter(g => g.p && g.p !== 'C' && g.us > g.them).length, v = r.rw - par + (r.conf ? 1.2 : 0) + (r.po ? 1 : 0) + post * .5 + (r.riv ? .25 : -.25) + (r.rank <= 10 ? .3 : 0); let i = GRADES.findIndex(g => v >= g[1]);
  if (!r.rl) i = Math.min(i, 1); if (r.w <= r.l) i = Math.max(i, 5); if (r.rw < 4) i = Math.max(i, r.rw < 3 ? 10 : 7); if (r.fired) i = Math.max(i, 10); else if (r.seat) i = Math.max(i, 6); return r.rw ? GRADES[i][0] : 'F';
}
// One line under the grade.
function gradeWhy(r) {
  const g = r.grade || '', d = r.rw - r.exp, big = r.p0 >= 80, n = r.exp + ' wins', po = gamesOf(r).some(g => g.p && g.p !== 'C' && g.us > g.them); if (r.title) return 'Champions. Nobody can ask for more.'; if (r.fired) return `The school asked for ${n}, got ${r.rw} and ran out of patience.`; if (r.conf && d >= 0) return `Asked for ${n}, got ${r.rw} and a conference title.`;
  if (d >= 2 && /^[AB]/.test(g)) return `The school asked for ${n}. You won ${r.rw}.`; if (d >= 0) return /^[AB]/.test(g) ? `The school asked for ${n} and got ${d ? 'one more' : 'exactly that'}.` : `You ${d ? 'beat' : 'met'} the goal of ${n}, but ${big ? 'a school this big wants titles' : 'this school hoped for more'}.`;
  if (/^[AB]/.test(g)) return r.conf ? `Asked for ${n}, got ${r.rw}, but also a conference title.` : po ? `Asked for ${n}, got ${r.rw}, but the postseason made up for it.` : `The school asked for ${n}. ${r.rw} was close enough.`; return big && r.exp > 5 ? `A school this big expects ${n}. ${r.rw} is not enough.` : `The school asked for ${n}. You were ${-d === 1 ? 'one' : -d} short.`;
}
function review(S) {
  honors(S);
  const t = me(S), r = { y: S.year, team: S.me, w: t.w, l: t.l, rank: rankOf(S, S.me), title: S.po.win === S.me, conf: S.po.champs.includes(S.me), po: S.po.in, bowl: S.po.bowlWin, bw: wonBowls(S), riv: S.riv, draft: [], notes: [], lv: t.lv, rw: S.regW, rl: S.regL, cw: t.cw, cl: t.cl, crank: S.crank, out: outcome(S), fan: 1, cn: S.confs[t.conf].n };
  S.tot.w += t.w; S.tot.l += t.l; for (const x of S.roster) x.car = merge(x.car || {}, x.st);
  recWeek(S, 1); seasonIn(S, r);
  shelve(S, r);
  const cls = S.board.filter(x => x.st === 'signed'); for (const g of S.goals) { g.done = +({ wins: () => S.regW >= g.n, rival: () => !!S.riv, gpa: () => teamGpa(S) >= g.n, draft: () => false, class: () => cls.some(x => x.stars >= g.n) }[g.k])(); if (g.done) S.cc += g.cc; }
  const cc = S.fcc || 0; const inc = 2 * Math.round(12 + t.pres * .2 + t.w + [3, 0, -2][t.lv]), gifts = Math.min(20, 2 * S.legends.filter(l => l.t === S.me && l.rd < 4 && S.year - l.y > 0 && S.year - l.y < 5).reduce((a, l) => a + (l.rd === 1 ? 2 : 1), 0)), tot = S.fund + inc + gifts, cap = Math.max(capOf(S), reserved(S)), extra = Math.max(0, tot - cap); S.led = { start: Math.min(cap, S.fund), inc, gifts, over: Math.max(0, Math.min(cap, S.fund) + inc + gifts - cap) }; S.fund = Math.min(cap, tot); const conv = Math.floor(extra / 10); S.cc += conv;
  const dw = S.regW - S.exp; r.money = { inc, gifts, draft: 0, extra, conv, cc }; r.sec0 = S.sec; r.rep0 = S.rep; S.sec = clamp(S.sec + dw * 9 + (S.riv ? 5 : -5) + (r.title ? 30 : r.po ? 12 : 0) + (r.conf ? 8 : 0), 0, 100); S.rep = clamp(Math.round(S.rep + dw * 2.5 + (r.conf ? 3 : 0) + (r.po ? 4 : 0) + (r.title ? 9 : 0) + (t.w >= 10 ? 5 : 0)), 5, 100);
  r.fired = hotSeat(S, r); S.hist.unshift(r); S.phase = 'review'; mkDecl(S);
  // Everyone's reputation moves with results, then ratings follow reputation. A school without a conference is measured against the teams it played.
  for (const x of S.teams) { const m = S.confs[x.conf].k ? S.teams.filter(z => z.conf === x.conf) : [x, ...S.sched.flat().filter(g => g.h === x.id || g.a === x.id).map(g => S.teams[g.h === x.id ? g.a : g.h])], avg = m.reduce((a, z) => a + z.pres, 0) / m.length, e = (x.w + x.l) / (1 + Math.exp(-(x.pres - avg) / 13)), base = x.base; x.np = clamp(x.pres + (x.w - e) * (x.id === S.me ? .9 : .45) + (x.id === S.po.win || S.po.other && x.id === S.po.other.win ? 3 : 0) + (base - x.pres) * (x.id === S.me ? .03 : .12), 35, 97); }
  for (const x of S.teams) { x.pres = x.np; delete x.np; } press(S, 'year');
  seasonOut(S, r);
}
// Before the draft: who can keep a redshirt year, and which underclassmen want to turn pro.
const rdOf = v => v >= 90 ? 1 : v >= 86 ? 2 : v >= 82 ? 3 : v >= 79 ? 4 : v >= 76 ? 5 : v >= 74 ? 6 : 0, stayCost = p => [0, 20, 14, 10, 8, 6, 6][rdOf(p.ovr)], DRAFTK = [4, 20, 14, 10, 6, 4, 4];
function mkDecl(S, all) {
  S.decl = []; if (S.hist[0].fired) return; for (const p of S.roster) {
    if (p.rs) continue; if (rsOk(p)) S.decl.push({ id: p.id, k: 'rs', d: p.yr < 4 ? 'rs' : '' });
    else if ((p.yr === 3 || p.yr === 2 && p.rsUsed) && p.ovr >= 84 && p.tr !== 'Loyal' && (all || chance(S, p.ovr >= 88 ? .65 : .3))) S.decl.push({ id: p.id, k: 'pro', d: '' });
  }
}
const talkPc = (S, p) => clamp(.08 + (p.mor - 40) / 160 + (S.hist[0].po ? .08 : 0) - (rdOf(p.ovr) === 1 ? .12 : 0), .05, .55);
const payPc = (S, p, d) => clamp(talkPc(S, p) + .4 - (d && d.t ? .08 : 0), .3, .9);
// act: rs (switch the redshirt on or off), talk (one free try), pay (one offer, charged only if they say yes). Doing nothing lets them go.
function declare(S, id, act) {
  const d = S.decl.find(x => x.id === id), p = P(S, id); if (!d || S.hist[0].dr) return 'Already decided';
  if (act === 'rs') { if (d.d) { d.d = ''; return ''; } if (p.yr > 3 && spots(S) - S.decl.filter(x => x.d === 'rs' && P(S, x.id).yr > 3).length < 1) return 'No roster spot next season'; d.d = 'rs'; return ''; }
  if (d.d) return 'Already decided';
  if (act === 'pay') { const c = stayCost(p); if (S.fund - reserved(S) < c) return 'Not enough in the fund after your offers'; if (!chance(S, payPc(S, p, d))) { d.d = 'go'; return `${p.n} turned it down and is going pro. You keep the money`; } pay(S, 'keep', c); d.d = 'stay'; p.why = ''; p.mor = Math.max(p.mor, 75); return `${p.n} is coming back`; }
  if (d.t) return 'You already talked'; d.t = 1; if (chance(S, talkPc(S, p))) { d.d = 'stay'; p.why = ''; p.mor = Math.max(p.mor, 55); return `${p.n} is coming back`; } return `${p.n} still wants to go. You can make one offer`;
}
// The draft: seniors, plus the underclassmen who left. Everyone who leaves gets an ending.
function runDraft(S) {
  const r = S.hist[0]; if (r.dr) return; r.dr = 1; r.grads = []; S.out = []; let money = 0;
  for (const p of S.roster.slice()) {
    const d = S.decl.find(x => x.id === p.id); if (d && d.d === 'rs') { p.rs = 2; const y = p.yrs[p.yrs.length - 1]; if (y) y.rs = 2; continue; }
    if (p.rs) continue; const early = !!d && d.k === 'pro' && d.d !== 'stay'; if (p.yr < 4 && !early) continue; const v = p.ovr + norm(S, 0, 2), rd = rdOf(v); p.gone = 1;
    if (rd) { const m = DRAFTK[rd]; money += m; let pk; do pk = (rd - 1) * 32 + ri(S, 1, 32); while (r.draft.some(x => x.pk === pk)); const nfl = proTeam(S), l = keepsake(S, p, { rd, pk, nfl, end: epi(S, rd) }); r.draft.push({ id: p.id, ovr: p.ovr, n: p.n, pos: p.pos, rd, m, early, nfl, pk }); S.out.push(l); S.legends.unshift(l); S.legends.length = Math.min(60, S.legends.length); continue; }
    const g = { id: p.id, ovr: p.ovr, n: p.n, pos: p.pos, k: 'grad' }; if (v >= 69) { g.k = 'free'; money += 2; } else if (p.tr === 'Leader' && !r.fired) { g.k = 'staff'; S.inv.asst = (S.inv.asst || 0) + 1; } else if (p.gpa >= 3.1) { g.k = 'honor'; S.cc++; } if (g.k === 'free') g.nfl = proTeam(S); S.out.push(keepsake(S, p, { rd: 0, nfl: g.nfl || '', end: { free: 'Not drafted, but signed as a free agent.', staff: 'Joined your coaching staff.', honor: 'Graduated with honors.', grad: 'Graduated and started a career.' }[g.k] })); r.grads.push(g);
  }
  S.roster = S.roster.filter(p => !p.gone); r.draft.sort((a, b) => a.pk - b.pk); r.money.draft = money; if (money) earn(S, 'draft', money);
  const g = S.goals.find(x => x.k === 'draft'); if (g && r.draft.length) { g.done = 1; S.cc += g.cc; }
}
// Where the pros go. Real clubs in the real league, invented ones otherwise.
const PROS = 'Arizona Cardinals;Atlanta Falcons;Baltimore Ravens;Buffalo Bills;Carolina Panthers;Chicago Bears;Cincinnati Bengals;Cleveland Browns;Dallas Cowboys;Denver Broncos;Detroit Lions;Green Bay Packers;Houston Texans;Indianapolis Colts;Jacksonville Jaguars;Kansas City Chiefs;Las Vegas Raiders;Los Angeles Chargers;Los Angeles Rams;Miami Dolphins;Minnesota Vikings;New England Patriots;New Orleans Saints;New York Giants;New York Jets;Philadelphia Eagles;Pittsburgh Steelers;San Francisco 49ers;Seattle Seahawks;Tampa Bay Buccaneers;Tennessee Titans;Washington Commanders'.split(';'), PROF = 'Capital City Comets;Harbor Town Kings;Lakeshore Wolves;Motor City Pistoleers;Bay City Breakers;Mile High Yetis;Gold Coast Suns;Iron Valley Forge'.split(';');
const proTeam = S => pick(S, realL(S) ? PROS : PROF);
// Everything worth remembering about a player who leaves: stats by year, the level and skills they reached, and every award.
const keepsake = (S, p, x) => ({ n: p.n, pos: p.pos, y: S.year, t: S.me, ovr: Math.floor(p.ovr), xl: xlOf(p), at: attrs(p).map(a => Math.floor(a.v)), yrs: (p.yrs || []).map(({ y, yr, rs, ovr, gp, st, xl }) => ({ y, yr, rs, ovr, gp, st, xl })), car: p.car, aw: p.aw || [], mvp: p.mvp || 0, lg: p.lg || null, early: p.yr < 4 ? 1 : 0, id: p.id, no: numOf(S, p), ...x });
const findL = (S, id) => [...(S.hof || []), ...(S.out || []), ...S.legends].find(l => l.id === id);
function fav(S, id) { S.hof = S.hof || []; const i = S.hof.findIndex(l => l.id === id); if (i >= 0) { const [o] = S.hof.splice(i, 1); if (!findL(S, id)) (S.out = S.out || []).push(o); return 'Taken out of your Hall of Fame'; } const l = findL(S, id); if (!l) return ''; if (S.hof.length >= 60) return 'Your Hall of Fame is full'; S.hof.unshift(JSON.parse(JSON.stringify(l))); return `${l.n} is in your Hall of Fame`; }
/* ---------- jersey numbers, the rivalry trophy and the trophy room ---------- */
// A steady number from two others, for things that must never change and may not touch the seed.
const mix = (a, b = 0) => { let h = Math.imul(a + 1, 2654435761) ^ Math.imul(b + 7, 1597334677); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) >>> 0; };
// The numbers each position wears.
const NUMS = Object.fromEntries(Object.entries({ QB: '1-19', RB: '1-9 20-39', WR: '1-19 80-89', TE: '80-89 40-49', OL: '50-79', DL: '90-99 50-59', LB: '40-59 1-9', DB: '1-9 20-39', K: '30-49 90-99' }).map(([k, v]) => [k, v.split(' ').flatMap(r => { const [a, b] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); })]));
const RETMAX = 8, offNo = (S, t = S.me) => (S.retd || []).filter(r => r.t === t), freeNo = (p, bad) => { const l = NUMS[p.pos] || NUMS.QB, k = mix(p.id) % l.length; for (let i = 0; i < l.length; i++) { const n = l[(k + i) % l.length]; if (!bad(n)) return n; } for (let n = 1; n < 100; n++) if (!bad(n)) return n; return l[k]; };
// Everyone on the roster wears their own number. Whoever has been around longest keeps it, new players take what is free, and a retired number is never handed out again.
function numbers(S) {
  const seen = new Set(), off = new Set(offNo(S).map(r => r.no)), l = S.roster.slice().sort((a, b) => a.id - b.id); for (const p of l) if (p.no && !seen.has(p.no)) seen.add(p.no); else p.no = 0;
  for (const p of l) if (!p.no) seen.add(p.no = freeNo(p, n => seen.has(n) || off.has(n)));
}
// The number of one player, also for those who left before numbers were kept.
const numOf = (S, p) => { if (!p.no && S.roster.includes(p)) numbers(S); return p.no || freeNo(p, n => offNo(S, p.t).some(r => r.no === n && r.id !== p.id)); };
// '' when this player's number can be retired today, or the reason it cannot.
function canRetire(S, l) { const w = offNo(S); return l.t !== S.me ? 'Only your own school' : w.some(r => r.id === l.id) ? 'Retired' : !(S.hof || []).some(x => x.id === l.id) ? 'Hall of Fame first' : w.length >= RETMAX ? 'The wall is full' : w.some(r => r.y === S.year) ? 'One a year' : w.some(r => r.no === numOf(S, l)) ? 'Already on the wall' : ''; }
function retire(S, id) { const l = findL(S, id); if (!l) return ''; const w = canRetire(S, l); if (w) return w; const no = numOf(S, l); S.retd = S.retd || []; S.retd.push({ no, n: l.n, pos: l.pos, y: S.year, id: l.id, t: S.me, ly: l.y }); for (const x of [...S.legends, ...S.hof, ...(S.out || [])]) if (x.id === l.id) x.no = no; S.fans = clamp((S.fans || 0) + 6, 0, 100); say(S, `Number ${no} is retired for ${l.pos} ${l.n}.`); return `No new player here gets number ${no} again`; }
// Every pair of rivals plays for one old thing. Its picture and its name are picked by the two schools.
const RIVT = 'bucket:Sap Bucket,Well Bucket,Fire Bucket,Dairy Pail,Berry Pail;jug:Cider Jug,Molasses Jug,Syrup Jug,Vinegar Jug,Harvest Jug;axe:Timber Axe,Settler Axe,Ice Axe,Frontier Axe,Camp Axe;bell:Ferry Bell,Mill Bell,Depot Bell,Market Bell,Beacon Bell;horseshoe:Iron Horseshoe,Mule Shoe,Plowman Shoe,Smithy Shoe,Canal Horseshoe;boot:Marching Boot,River Boot,Trail Boot,Drover Boot,Lineman Boot;drum:Field Drum,Parade Drum,Powder Drum,Signal Drum,Town Drum;wheel:Mill Wheel,Buggy Wheel,Plow Wheel,Carriage Wheel,Paddle Wheel'.split(';').flatMap(x => { const [k, l] = x.split(':'); return l.split(',').map(n => [k, 'The ' + n]); });
const relicOf = (a, b) => RIVT[mix(Math.min(a, b), Math.max(a, b)) % RIVT.length];
// The rivalry at one of your schools: the trophy, who has it, and the series since you arrived. Before the first game there the stronger school usually has it.
function rivalry(S, t = S.me) {
  const rows = S.hist.filter(h => h.team === t && h.riv !== undefined && h.rv !== -1).map(h => ({ y: h.y, o: h.rv, win: !!h.riv, s: h.rs })), l = rows.find(h => h.o !== undefined), o = t === S.me && S.rival !== undefined ? S.rival : l ? l.o : S.teams[t].rv >= 0 ? S.teams[t].rv : -1; if (!(o >= 0) || !S.teams[o]) return null;
  const now = t === S.me && !(S.hist[0] && S.hist[0].y === S.year) && derby(S); if (now) rows.unshift(now); const g = rows.filter(h => h.o === undefined || h.o === o), [k, n] = relicOf(t, o), first = mix(o * 31 + t, 5) % 100 < clamp(50 + (S.teams[t].base - S.teams[o].base) * 2.5, 10, 90);
  let from = 0; for (const h of g) { if (h.win !== g[0].win) break; from = h.y; } return { t, o, k, n, w: g.filter(h => h.win).length, l: g.filter(h => !h.win).length, mine: g.length ? g[0].win : first, was: g.length > 1 ? g[1].win : first, from, last: g[0] || null, now: now || null };
}
function derby(S) { const g = S.sched && myGame(S, WEEKS - 1); if (!g || !g.s) return null; const h = g.h === S.me ? 0 : 1; return { y: S.year, o: h ? g.h : g.a, win: g.s[h] > g.s[1 - h], s: [g.s[h], g.s[1 - h]] }; }
// What this season has won so far: [kind, name, opponent, us, them]. It is kept on the season's record together with the awards.
const LAUR = ['Heisman Trophy', 'Player of the Year', 'Offensive Player of the Year', 'Defensive Player of the Year', 'Freshman of the Year', 'Bowl MVP', 'All-American', 'All-Conference'];
function haul(S) {
  const po = S.po, l = [], id = S.me, vs = g => { const h = g.h === id ? 0 : 1; return [h ? g.h : g.a, g.s[h], g.s[1 - h]]; }, of = L => { const g = (L || []).find(g => g.s && !g.bye && g.a !== null && (g.h === id || g.a === id)); return g ? vs(g) : []; }; if (!po) return l;
  if ((po.champs || []).includes(id)) l.push(['conf', S.confs[me(S).conf].n, ...of(po.ccs)]); if (po.bowlWin && po.bowl) l.push(['bowl', po.bowl.n, ...of([po.bowl])]); if (po.bw) for (const i of [1, 2]) { const k = (po.rounds[i] || []).findIndex(g => g.s && (g.s[0] > g.s[1] ? g.h : g.a) === id); if (k >= 0) l.push(['bowl', po.bw[i][k], ...of([po.rounds[i][k]])]); }
  if (po.win === id) l.push([me(S).lv === 2 ? 'min' : 'nat', '', ...of(po.rounds[po.n - 1])]); return l;
}
const laurels = (L, y) => { const seen = new Set(); return L.filter(p => !seen.has(p.id) && seen.add(p.id)).flatMap(p => (p.aw || []).filter(a => a[1] === y && LAUR.includes(a[0])).map(a => [a[0], p.n, p.pos, p.id])); };
function shelve(S, r) { const d = derby(S); r.tg = haul(S); r.aw = laurels(S.roster, S.year); r.rv = d ? d.o : -1; if (d) r.rs = d.s; }
// The trophy rooms, one for each school you have coached, today's first. Seasons from before scores were kept are filled in from the lists of champions and players.
function hall(S) {
  const t = me(S), live = !(S.hist[0] && S.hist[0].y === S.year), rows = [...(live ? [{ y: S.year, team: S.me, w: t.w, l: t.l, tg: haul(S), aw: laurels(S.roster, S.year), rank: S.ord ? rankOf(S, S.me) : 0, live: 1 }] : []), ...S.hist], all = [...S.roster, ...S.legends, ...(S.hof || []), ...(S.out || [])];
  return [...new Set([S.me, ...S.hist.map(h => h.team)])].map(id => {
    const R = rows.filter(h => h.team === id), o = { t: id, y0: Math.min(...R.map(h => h.y), S.year), y1: Math.max(...R.map(h => h.y), 0), now: id === S.me, w: R.reduce((a, h) => a + h.w, 0), l: R.reduce((a, h) => a + h.l, 0), nat: [], conf: [], bowl: [], aw: [], retd: offNo(S, id), riv: rivalry(S, id) };
    for (const h of R) {
      const put = (k, n, opp, us, them) => o[k === 'min' ? 'nat' : k].push({ k, n, y: h.y, w: h.w, l: h.l, rank: h.rank || 0, live: h.live, o: opp, us, them });
      if (h.tg) for (const x of h.tg) put(...x); else { const c = h.title && (S.ch || []).find(c => c.y === h.y), x = c && c[h.lv === 2 ? 'fcs' : 'big']; if (h.title) put(h.lv === 2 ? 'min' : 'nat', '', ...(x && x[0] === id ? x.slice(1) : [])); if (h.conf) put('conf', h.cn || ''); const b = h.bw && h.bw.length ? h.bw : h.bowl ? [/^Won /.test(h.out || '') ? h.out.slice(4) : ''] : []; for (const n of b) put('bowl', n); }
      for (const [a, n, pos, pid] of h.aw || laurels(all, h.y)) o.aw.push({ k: 'aw', a, n, pos, id: pid, y: h.y });
    } return o;
  });
}
const epi = (S, rd) => pick(S, rd === 1 ? ['Ten-year starter, two rings.', 'Rookie of the year, then five all-star seasons.', 'Franchise cornerstone.', 'Big contract, bad knee, great broadcaster.'] : ['Solid starter for seven seasons.', 'Special-teams captain, fan favourite.', 'Played for four clubs in nine years.', 'Came home to coach high school ball.']);
// A number from 0 to 1 that depends on where the career stands. It does not use up the career's own random numbers.
const hsh = (S, k) => { let t = (S.seed ^ Math.imul(k + 1, 0x9E3779B1) ^ Math.imul(S.year * 64 + S.me, 0x85EBCA6B)) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// How hard a job is to get: the school's name plus a step for its conference. The strongest major conference is the hardest to get into, then the second, then the other majors.
// Strength is the average rating in the team file, so it works in any league. A big independent counts like the second conference.
const confRank = S => { const a = i => { const m = S.teams.filter(t => t.conf === i); return m.reduce((x, t) => x + (t.fb || t.base), 0) / m.length; }; return S.confs.map((c, i) => i).filter(i => S.confs[i].l === 0 && S.confs[i].k).map(i => [i, a(i)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); };
const jobStep = (S, t, L = confRank(S)) => { const i = L.indexOf(t.conf); return i < 0 ? !S.confs[t.conf].k && t.pres >= 80 ? 7 : 0 : [10, 7][i] || 3; };
const CALL = 15, jobNeed = (S, t, L) => t.pres + jobStep(S, t, L);
// What the offers screen shows. at: the coach rating they call at. wins: a normal goal there. hard: 0 to 4.
function jobInfo(S, id, L = confRank(S)) {
  const t = S.teams[id], at = clamp(Math.ceil(jobNeed(S, t, L) - CALL), 5, 100), c = S.confs[t.conf], m = S.teams.filter(x => x.conf === t.conf), k = Math.min(c.k, 12), all = S.teams.filter(x => (x.lv === 2) === (t.lv === 2)), avg = k ? (m.reduce((a, x) => a + x.pres, 0) / m.length * k + t.pres * (12 - k)) / 12 : all.reduce((a, x) => a + x.pres, 0) / all.length;
  return { at, hard: at >= 84 ? 4 : at >= 70 ? 3 : at >= 58 ? 2 : at >= 44 ? 1 : 0, wins: clamp(Math.round(12 / (1 + Math.exp(-(t.pres - avg) / 13)) + .2) - dif(S).exp, 3, 11) };
}
// The next better school that does not call yet, and the hardest job of all.
function jobNext(S) { const L = confRank(S), n = t => jobNeed(S, t, L), a = S.teams.filter(t => t.id !== S.me && n(t) > S.reach && n(t) > n(me(S)) && t.pres > me(S).pres).sort((x, y) => n(x) - n(y)); return a.length ? [a[0].id, a[a.length - 1].id] : []; }
function toJobs(S) { // reach = how hard a job you can get. It is always shown.
  runDraft(S); const f = S.hist[0].fired, reach = S.rep + (f ? -4 : CALL), L = confRank(S), need = t => jobNeed(S, t, L), mine = need(me(S)); S.reach = reach; S.wild = -1; let c = S.teams.filter(t => t.id !== S.me && need(t) <= reach && (f || need(t) > mine - 4)).sort((a, b) => need(b) - need(a));
  if (f && c.length < 3) c = S.teams.filter(t => t.id !== S.me).sort((a, b) => a.pres - b.pres).slice(0, 5); S.offers = shuffle(S, c.slice(0, 7)).slice(0, 3).map(t => t.id); if (!f) wildCall(S, need, reach); S.offers.sort((a, b) => need(S.teams[b]) - need(S.teams[a])); S.phase = 'jobs';
  S.invite = null; const t = me(S); if (!f && t.lv > 0 && S.tenure > 1 && t.w >= 9 && t.pres >= [0, 68, 58][t.lv]) { const c = S.confs.map((c, i) => i).filter(i => S.confs[i].l === t.lv - 1 && S.confs[i].k && S.teams.filter(x => x.conf === i).length < 20), av = i => { const m = S.teams.filter(x => x.conf === i); return m.reduce((a, x) => a + x.pres, 0) / m.length; }; if (c.length) S.invite = c.sort((a, b) => av(a) - av(b))[Math.min(c.length - 1, ri(S, 0, 2))]; }
}
// A great season can bring one call from well above your level.
function wildCall(S, need, reach) {
  const r = S.hist[0], dw = r.rw - S.exp; if (!(r.title || dw >= 4 || r.po && dw >= 2) || hsh(S, 1) > (r.title ? .9 : .5)) return;
  const a = S.teams.filter(t => t.id !== S.me && need(t) > reach && need(t) <= reach + (r.title ? 20 : 14) && t.pres > me(S).pres + 3); if (!a.length) return; S.wild = a[Math.floor(hsh(S, 2) * a.length)].id; S.offers = [...S.offers.slice(0, 2), S.wild];
}
function takeJob(S, id, bring) {
  if (id !== S.me) { flag(S, 'job'); const b = P(S, bring), old = S.me; S.me = id; S.tenure = 0; S.seat = 0; S.sec = 60; S.fans = 40; { const n = clamp(Math.round((me(S).pres - 40) / 11), 1, 5); S.fac = { train: n, acad: n, stad: n }; } S.oc = S.dc = null; S.invite = null; S.pin = b ? [b] : []; mkRoster(S, me(S).pres, 0, 3); if (b) { b.mor = 85; b.why = ''; b.prom = 0; if (offNo(S).some(r => r.no === b.no)) b.no = 0; S.roster.push(b); numbers(S); } moveBoard(S, old); S.fund = Math.min(capOf(S), 2 * (22 + Math.round(me(S).pres / 8))); S.led = { start: S.fund }; S.inv = {}; say(S, `You take over at ${me(S).n}.`); press(S, 'job', b ? { with: b.n } : {}); }
  mkPortal(S);
}
// On a new job the class you signed stays at the old school, and recruits who had picked the new school are yours.
function moveBoard(S, old) {
  for (const r of S.board) { const mine = r.st === 'lost' && r.rv === S.me && spots(S) > 0, was = r.st === 'signed'; r.tops = r.tops.filter(t => t[0] !== S.me); if (was || !r.tops.length) r.tops.unshift([old, Math.min(99, Math.round(r.i))]); r.st = mine ? 'signed' : 'lost'; if (was) { r.rv = old; r.ri = r.tops[0][1]; } else if (r.rv === S.me) lead(r); }
}
function joinConf(S, c) { const t = me(S); t.fb = t.fb || t.base; t.conf = c; t.lv = S.confs[c].l; t.rv = -1; t.base = Math.max(t.base, t.pres - 6); S.invite = null; say(S, `${t.n} joins the ${S.confs[c].n}.`); }
// The transfer portal lasts three days. Everyone in it names the day they decide, and other schools are bidding too.
const KIND = { grad: '1 year left', up: 'Small-school star', down: 'Buried backup', late: 'High school senior' };
function mkPortal(S) {
  if (S.wy !== S.year && S.tenure) watch({ ...S, po: null, news: [] }); S.phase = 'portal'; S.pday = 1; S.pvis = 1; const t = { pres: class1(me(S).pres) - Math.max(0, me(S).pres - 74) * .6 + Math.max(0, me(S).pres - 88) * .5 }; S.pout = []; for (const p of S.roster) {
    let why = ''; if (p.prom) { if ((p.gp || 0) < 5) { p.mor -= 25; why = 'You broke a promise'; } p.prom = 0; } if (p.tr === 'Loyal' || p.rs === 1 && !why) continue; if (why); else if (p.why) why = p.why; else if (p.mor < 45) why = 'Unhappy here';
    if (why) S.pout.push({ id: p.id, why, cost: 2 * Math.max(1, Math.ceil((p.ovr - 52) / 6)), d: '', to: landing(S, p.ovr, why[0] === 'A' ? 6 : 0) });
  }
  S.pin = []; const need = POS.filter(k => S.roster.filter(p => p.pos === k).length + S.board.filter(r => r.st === 'signed' && r.pos === k).length < NEED[k]), pos = () => need.length && chance(S, .5) ? pick(S, need) : pick(S, POS);
  const add = (p, kind, extra) => { const all = S.teams.filter(x => x.id !== S.me && Math.abs(x.pres - p.ovr) < 14 && x.id !== extra.was), riv = shuffle(S, all).slice(0, ri(S, 1, 3)).map(x => x.id); if (!riv.length) riv.push(landing(S, p.ovr, 0)); S.pin.push({ near: chance(S, .25) ? 1 : 0, w: pick(S, Object.keys(WANTS)), ...p, prom: 0, kind, riv, day: ri(S, 1, 3), off: 0, vis: 0, st8: '', cost: 2 * Math.max(2, Math.round((p.ovr * .75 + p.pot * .25 - 46) / 3.8)), ...extra }); };
  const from = f => { const a = S.teams.filter(x => x.id !== S.me && f(x)); return (a.length ? pick(S, a) : S.teams[S.me ? 0 : 1]).id; };
  for (let i = 0; i < 3; i++) { const p = mkPlayer(S, pos(), norm(S, t.pres + 7, 5), 3); p.ovr = soft(p.ovr + 2); add(p, 'grad', { was: from(x => Math.abs(x.pres - t.pres) < 12) }); }
  for (let i = 0; i < 3; i++) add(mkPlayer(S, pos(), norm(S, t.pres + 6, 5), ri(S, 1, 2)), 'up', { was: from(x => x.pres < t.pres - 6) });
  for (let i = 0; i < 3; i++) add(mkPlayer(S, pos(), norm(S, t.pres + 11, 4), 1), 'down', { was: from(x => x.pres > t.pres + 6) });
  for (let i = 0; i < 3; i++) add(mkPlayer(S, pos(), norm(S, t.pres + 2, 6), 1), 'late', { yr: 0, was: -1, near: 0, from: S.year + 1 }); S.hours = hoursOf(S);
}
const landing = (S, ovr, up) => { const a = S.teams.filter(t => t.id !== S.me).sort((x, y) => Math.abs(x.pres - ovr + 4 - up) - Math.abs(y.pres - ovr + 4 - up)); return a[ri(S, 0, 5)].id; };
function keep(S, id, yes) { const o = S.pout.find(x => x.id === id); if (o.d) return 'Already decided'; const p = P(S, id); if (yes) { if (S.fund - bids(S) < o.cost) return 'Not enough in the fund'; pay(S, 'keep', o.cost); o.d = 'kept'; p.mor = Math.max(70, p.mor + 15); } else { o.d = 'left'; S.roster = S.roster.filter(p => p.id !== id); say(S, `${p.pos} ${p.n} transfers to ${S.teams[o.to].n}.`); } return ''; }
// A promise of playing time is free, but it can fail, and breaking it next season costs you the player.
const vowPc = (S, o) => { const p = P(S, o.id); return clamp(.3 + (p.mor - 40) / 150 + ({ 'Wants to play': .3, 'You broke a promise': -.3 }[o.why] || 0), .08, .85); };
function vow(S, id) { const o = S.pout.find(x => x.id === id), p = P(S, id); if (o.d) return 'Already decided'; if (chance(S, vowPc(S, o))) { o.d = 'kept'; p.prom = 1; p.mor = Math.max(62, p.mor + 8); return `${p.n} believes you and stays`; } keep(S, id, false); return `${p.n} did not buy it and leaves for ${S.teams[o.to].n}`; }
const bidCost = (p, k) => k === 2 ? Math.ceil(p.cost * 1.5) : p.cost, bids = S => S.phase === 'portal' ? reserved(S) : 0;
// The chance shown on the card is the real one: your offer, what they want, your school's name, a promise and a visit, against how many schools are after them.
const bidPc = (S, p, k = p.off) => k ? clamp(.12 + [0, .2, .4][k] + fit(S, p, p.w) * .25 + clamp((brand(me(S)) - p.ovr + 6) / 70, -.15, .15) + (p.prom ? .12 : 0) + (p.vis ? .12 : 0) - p.riv.length * .05 - (dif(S).riv - 1) * .4, .04, .93) : 0;
// k: 0 no offer, 1 fair, 2 big. The money is held while the offer is out and spent only if the player signs.
function bid(S, id, k) { const p = S.pin.find(x => x.id === id); if (p.st8) return 'Already decided'; if (p.off === k) k = 0; const held = bids(S) - (p.off ? bidCost(p, p.off) : 0); if (k && S.fund - held < bidCost(p, k)) return 'Not enough in the fund'; if (k && spotsNow(S) <= 0) return 'Roster is full'; p.off = k; return ''; }
function portalVisit(S, id) { const p = S.pin.find(x => x.id === id); if (p.st8 || p.vis) return 'Already visited'; if (!S.pvis) return 'One campus visit a day'; S.pvis--; p.vis = 1; return ''; }
function portalDay(S) {
  if (S.pday > 3) return []; const out = []; for (const p of S.pin.filter(p => p.day === S.pday && !p.st8).sort((a, b) => b.off - a.off || b.ovr - a.ovr)) {
    const mine = p.off > 0, room = spotsNow(S) > 0; if (mine && room && chance(S, bidPc(S, p))) { p.st8 = 'in'; pay(S, 'port', bidCost(p, p.off)); const { cost, kind, riv, day, off, vis, st8, was, w, near, ...q } = p; S.roster.push({ ...q, mor: 72 }); out.push(`${p.n} signs with you!`); say(S, `${p.pos} ${p.n} joins from ${kind === 'late' ? 'high school' : S.teams[was].n}.`); }
    else { p.st8 = 'out'; p.to = pick(S, p.riv); if (mine) out.push(room ? `${p.n} picks ${S.teams[p.to].n}.` : `No spot left for ${p.n}.`); }
  } S.pday++; S.pvis = 1; recTick(S); return out;
}
// Money you can put into next season before it starts. ok: whether it makes sense now.
const INV = { hrs: { n: 'Extra recruiter', d: '+1 recruiting hour every week', c: 12, max: 2 }, scout: { n: 'Scouting trip', d: 'The whole class starts scouted', c: 8, max: 1 }, camp: { n: 'Summer camp', d: 'Three better recruits look at you', c: 10, max: 1 }, pipe: { n: 'Pro day', d: "+10 where you just had players drafted", c: 8, max: 1 }, cc: { n: 'Coaching credits', d: 'Turn fund money into 2 credits', c: 10, max: 9 } };
const invOk = (S, k) => (S.inv[k] || 0) >= INV[k].max ? 'Bought' : k === 'pipe' && !(S.hist[0] && S.hist[0].team === S.me && S.hist[0].draft.length) ? 'Nobody was drafted' : S.fund - bids(S) < INV[k].c ? 'Not enough in the fund' : '';
function invest(S, k) { const w = invOk(S, k); if (w) return w; pay(S, 'inv', INV[k].c); S.inv[k] = (S.inv[k] || 0) + 1; if (k === 'cc') S.cc += 2; return ''; }
const spotsNow = S => CAP - S.roster.length - S.board.filter(r => r.st === 'signed').length;
// After a great season a good coordinator gets a head coaching job, about one time in four, and never both in one year. S.coLeft lists them, newest first.
function coLeave(S) {
  const h = S.hist[0], T = S.teams, t = me(S); if (!h || h.team !== S.me || !(h.w >= 10 || h.title) || hsh(S, 3) >= .25) return;
  const k = ['oc', 'dc'].filter(k => S[k] && S[k].lv > 1).sort((a, b) => S[b].lv - S[a].lv || hsh(S, 4) - .5)[0]; if (!k) return;
  const fit = T.filter(x => x.id !== S.me && (x.lv === 2) === (t.lv === 2) && x.pres < t.pres - 3 && x.pres > t.pres - 30), near = fit.filter(x => x.conf === t.conf), a = near.length && hsh(S, 5) < .5 ? near : fit; if (!a.length) return;
  const b = a.sort((x, y) => (x.w - x.l) - (y.w - y.l) || x.id - y.id)[Math.floor(hsh(S, 6) * Math.min(12, a.length))]; S.coLeft = [{ s: k, k: S[k].k, lv: S[k].lv, t: b.id, y: S.year }, ...(S.coLeft || [])].slice(0, 6); S[k] = null; say(S, `Your ${COS[k]} coordinator is the new head coach at ${b.n}.`);
}
const COS = { oc: 'offensive', dc: 'defensive' }, coAt = (S, id) => (S.coLeft || []).find(c => c.t === id && S.year - c.y < 6);
function nextYear(S) {
  signDay(S); S.on = S.inv; S.inv = {}; S.pin = []; S.decl = [];
  for (const p of S.roster) { if (p.rs) { p.rs = 0; p.rsUsed = 1; } else p.yr++; p.gpa = clamp(p.gpa + .35, 2.2, 4); p.mor = clamp(p.mor + 5, 50, 90); lift(p, ATT[p.pos].map((_, i) => Math.max(0, p.pot + lean0(p)[i] - p.ovr - lean(p)[i]) * .12)); p.inj = p.sus = p.sit = p.gp = p.pg = p.nick = p.dn = 0; p.why = ''; p.mt = -1; p.st = {}; p.pst = {}; }
  for (const r of S.board.filter(r => r.st === 'signed')) { const { stars, w, i, ri: a, rv, sc, off, vis, near, vw, st, tops, db, nil, fw, safe, cm, pw, ...p } = r; S.roster.push({ ...p, st: {}, from: S.year + 1 }); }
  for (const t of S.teams) if (t.id !== S.me) { t.off = clamp(t.off * .35 + norm(S, class1(t.pres), 4) * .65, 36, 97); t.def = clamp(t.def * .35 + norm(S, class1(t.pres), 4) * .65, 36, 97); }
  coLeave(S); for (const k of ['oc', 'dc']) if (S[k] && --S[k].yrs <= 0) { say(S, `Your ${k === 'oc' ? 'offensive' : 'defensive'} coordinator's contract is up. An interim takes over.`); S[k] = null; }
  keepGoals(S); S.year++; S.tenure++; S.fans = Math.round(S.fans * .6 + 20); preseason(S);
}
const facCost = lv => lv < 10 ? lv + 2 : 0;
function build(S, k) { const c = facCost(S.fac[k]); if (S.fac[k] >= 10) return 'Fully built'; if (S.cc < c) return 'Not enough credits'; S.cc -= c; S.fac[k]++; return ''; }
const hireCost = lv => [0, 5, 10, 16][lv];
function hire(S, side, k, lv) { const c = hireCost(lv); if (S.cc < c) return 'Not enough credits'; S.cc -= c; S[side] = { k, lv, yrs: 3 }; flag(S, side); if (lv > 2) flag(S, side + '5'); setMine(S); return ''; }
function cut(S, id) { if (S.phase !== 'pre') return 'Roster moves happen before week 1'; flag(S, 'cut'); S.roster = S.roster.filter(p => p.id !== id); S.tut = (S.tut || []).filter(x => x !== id); setMine(S); return ''; }

// Gives a career that is already running the ratings of a newer team file. Schools are found by name and move by the difference between the new file and the one the career started with.
// Results, players, money and conferences stay. Returns how many schools changed. dry: only count.
function rerate(S, txt, dry) {
  const f = parse(txt), N = {}; let n = 0; for (const t of f.teams) N[t.n] = t.base; const moved = t => S.hist.some(h => h.team === t.id && h.cn && h.cn !== S.confs[t.conf].n);
  // An older career did not write down the file rating of a school that joined another conference. Its difference is unknown, so it stays as it is.
  for (const t of S.teams) { if (!t.fb && N[t.n] && moved(t)) { if (!dry) t.fb = N[t.n]; continue; } const b = t.fb || t.base, d = N[t.n] - b; if (!d) continue; n++; if (dry) continue; t.base = clamp(t.base + d, 20, 99); t.pres = clamp(t.pres + d, 35, 97); if (t.fb) t.fb = N[t.n]; } return n;
}
// 10 credits buys a donor event worth $20k for the scholarship fund.
function donate(S) { if (S.cc < 10) return 'Not enough credits'; if (S.fund > capOf(S) - 20) return 'The fund needs room for $20K'; S.cc -= 10; earn(S, 'donor', 20); return ''; }
// Careers from the first version: keep the coach, roster, money and history, and restart the season in the new format.
// Careers from before small schools got better players: lift the small schools, and swap the recruits you have not started on for new ones. Runs once.
function division1(S) {
  S.d1 = 1; const v = me(S).pres, up = class1(v) - v - Math.max(0, 68 - v) * .04; for (const t of S.teams) if (t.id !== S.me) { const d = class1(t.pres) - t.pres; t.off = clamp(t.off + d, 36, 97); t.def = clamp(t.def + d, 36, 97); }
  if (up > 0) for (const p of S.roster) { const d = up * clamp((84 - p.ovr) / 20, 0, 1); p.ovr += d; p.pot = Math.max(p.pot + d, p.ovr); }
  if (!S.board.length || !['pre', 'week', 'post', 'portal'].includes(S.phase)) return;
  const mine = S.board.filter(r => r.st !== 'open' || r.off || r.vis || r.pw || r.nil || r.prom), h = S.hours, rt = S.rt, cp = S.teams.map(t => t.cp); if (S.board.length <= mine.length) return;
  const n = S.board.length - mine.length; mkBoard(S); S.hours = h; S.rt = rt; S.teams.forEach((t, i) => { t.cp = cp[i]; });
  S.board = [...mine, ...S.board.slice(0, n)]; for (const r of S.board) if (r.st === 'open' && !mine.includes(r)) r.cm = Math.max((rt === undefined ? S.week : rt) + 1, r.cm);
}
function upgrade(S) {
  const pre5 = !S.inv; if (pre5) { S.inv = {}; S.on = {}; S.decl = []; S.led = { start: S.fund }; for (const h of S.hist) h.dr = 1; }
  if (S.v === 1) old1(S);
  if (!S.dif) { S.dif = { '-1': 'easy', 0: 'dyn', 1: 'hard' }[S.diff] || 'dyn'; delete S.diff; S.adapt = clamp(S.adapt || 0, -4, 3); for (const k in S.fac) S.fac[k] = 1 + Math.round(S.fac[k] * 9 / 5); if (S.po && S.phase !== 'post') S.po.ccs = S.po.ccs || []; rank(S); }
  // Fans arrived later: start from this season's record, and pay the credits its wins had already earned.
  if (S.fans === undefined) { const t = me(S), on = ['pre', 'week', 'post'].includes(S.phase); S.fans = clamp(40 + (on ? (t.w - t.l) * 6 : 0), 0, 100); S.fcc = on ? t.w : 0; S.cc += S.fcc; S.lu = []; delete S.speed; }
  // Money doubled when the fund limit went to $90K, so everything saved in the old size doubles too.
  if (!S.eco) { S.eco = 2; S.fund *= 2; for (const k in S.led) S.led[k] *= 2; for (const l of [S.pin, S.pout]) for (const p of l || []) p.cost *= 2; S.capL = Math.round(fx(S, 'stad')); const h = S.hist[0]; if (h && h.money) { for (const k of ['inc', 'gifts', 'draft', 'extra']) h.money[k] = (h.money[k] || 0) * 2; for (const d of h.draft || []) if (d.m) d.m *= 2; } }
  S.out = S.out || []; S.hof = S.hof || []; S.legends.forEach((l, i) => { if (!l.id) l.id = 9e6 + i; });
  if (pre5 && S.phase === 'portal') mkPortal(S);
  if (!S.d1) division1(S);
  numbers(S);
  if (S.rt === undefined) { S.rt = S.week; for (const r of S.board) if (r.st === 'open') r.cm = Math.max(S.week + 1, decDay(S, r.stars)); if (S.phase === 'post' && S.po && S.po.rounds.length) S.wy = S.year; }
  return S;
}
function old1(S) {
  const d = parse(PACK); S.v = 2; S.confs = d.confs; S.ch = []; S.ach = {}; S.simd = 0; S.teams.forEach((t, i) => { t.lv = d.confs[t.conf].l; t.base = d.teams[i].pres; t.rv = i ^ 1; t.st = ''; }); S.tut = S.tut || [];
  for (const h of S.hist) { h.rw = h.w; h.rl = h.l; h.cn = ''; h.lv = 0; h.out = h.title ? 'National champions' : h.po ? 'Playoff' : h.bowl !== undefined ? h.bowl ? 'Bowl win' : 'Bowl loss' : 'No postseason'; }
  S.po = null; S.g = null; S.ev = null; if (['pre', 'week', 'post'].includes(S.phase)) { for (const p of S.roster) { p.gp = 0; p.st = {}; p.pst = {}; } preseason(S); } else { rank(S); S.board.forEach(r => { r.tops = [[r.rv, r.ri]]; r.db = ''; }); S.po = { win: -1, champs: [], ccs: [], rounds: [], names: [], seeds: [], r: 0, n: 0, bowl: null }; S.invite = null; }
}
/* ---------- previews: throwaway careers played ahead to one moment ---------- */
function auto(S, stop) {
  for (let n = 0; n < 700 && !stop(S); n++) {
    boostAll(S);
    if (S.ev) { answer(S, 0); continue; } const p = S.phase;
    if (p === 'pre' || p === 'week') { for (const x of S.roster.slice().sort((a, b) => a.gpa - b.gpa)) if (!S.tut.includes(x.id)) tutor(S, x.id); for (const r of S.board.slice().sort((a, b) => b.i - a.i)) { if (r.st !== 'open' || !S.hours) continue; if (!r.off) recruit(S, r.id, 'offer'); if (r.off) while (S.hours && r.st === 'open' && !blocked(S, r)) if (recruit(S, r.id, 'pitch0')) break; } if (kickoff(S)) simGame(S); finishWeek(S); }
    else if (p === 'post') { if (postKick(S)) simGame(S); finishPost(S); } else if (p === 'review') toJobs(S); else if (p === 'jobs') takeJob(S, S.hist[0].fired ? S.offers[0] : S.me);
    else { for (const x of S.pin) if (S.roster.filter(q => q.pos === x.pos).length < NEED[x.pos] && S.fund - bids(S) > x.cost + 8) bid(S, x.id, 1); while (S.pday < 4) portalDay(S); if (S.phase !== 'sign') { signDay(S); continue; } nextYear(S); }
  } return stop(S);
}
const top3 = (S, lv) => S.teams.filter(t => t.lv === lv && S.confs[t.conf].k).sort((a, b) => b.pres - a.pres).slice(0, 3), live = S => S.phase === 'post' && S.po.rounds.length > 0, myPo = S => live(S) && S.po.in && !!postGame(S);
// key: [level, roster strength, stop when]
const DEMO = { pre: [0, 0, () => 1], mid: [0, 0, S => S.week >= 7], squad: [0, 0, S => S.week >= 3], dil: [0, 0, S => !!S.ev && S.week > 2], cc: [0, 97, inCC], big: [0, 99, S => myPo(S)], champ: [0, 99, S => myPo(S) && S.po.r === S.po.n - 1], watch: [0, 66, S => live(S) && S.roster.filter(p => p.why).length > 1], sign: [0, 85, S => S.phase === 'sign' && S.sd.length > 1 && S.sd.some(x => x.ok)], nat: [0, 99, S => myPo(S) && S.po.r === S.po.n - 1], sm: [2, 90, S => myPo(S)], smf: [2, 92, S => myPo(S) && S.po.r === S.po.n - 1], pick: [0, 99, S => canPick(S)], bowl: [0, 76, S => S.phase === 'post' && !!S.po.bowl && !S.po.bowl.s], rev: [0, 99, S => S.phase === 'review'], draft: [0, 95, S => S.phase === 'review' && S.roster.some(p => p.yr === 4 && p.ovr > 84)], decl: [0, 90, S => S.phase === 'review'], inv: [0, 95, S => S.phase === 'portal' && S.hist[0].draft.length > 0], jobs: [1, 90, S => S.phase === 'jobs' && S.offers.length > 0], fired: [0, 45, S => S.phase === 'review'], invite: [2, 92, S => S.phase === 'jobs'], portal: [0, 0, S => S.phase === 'portal'], years: [2, 0, S => S.year > 5 && S.week > 0] };
function demo(pk, key) {
  const [lv, str, stop] = DEMO[key]; let S; for (let z = 0; z < 25; z++) {
    const t0 = parse(pk || PACK), ls = top3({ teams: t0.teams, confs: t0.confs }, t0.confs.some(c => c.l === lv) ? lv : 1), team = ls[z % ls.length].id; S = newCareer({ pack: pk, team, seed: 40 + z * 97, dif: str > 80 ? 'easy' : 'med' }); S.demo = key; if (key !== 'pre') { mkRoster(S, str || me(S).pres, 1); S.exp = expWins(S); }
    if (key === 'fired') { S.tenure = 3; S.sec = 1; S.seat = 1; S.hist = []; } if (auto(S, stop)) { if (key === 'fired' && !S.hist[0].fired) continue; break; }
  }
  if (key === 'squad') { const st = starters(S), b = S.roster.find(p => !isStarter(S, p)); st.WR[1].sit = 1; st.LB[0].inj = 3; st.DB[0].sus = 1; st.DB[0].gpa = 1.9; if (b) { b.rs = 1; } setMine(S); }
  if (key === 'champ' && postKick(S)) { Object.assign(S.g, { us: 34, them: 27, over: 1, win: 1 }); finishPost(S); }
  if (key === 'draft') runDraft(S);
  if (key === 'decl') { const k = S.roster.filter(p => !p.rs), j = k.filter(p => p.yr < 4), s = k.find(p => p.yr === 4); j.slice(0, 2).forEach(p => { p.yr = 3; p.ovr = 91; p.tr = ''; p.gp = 12; }); j.slice(2, 4).forEach((p, i) => { p.gp = 1 + i * 2; p.rsUsed = 0; }); if (s) { s.gp = 3; s.rsUsed = 0; } mkDecl(S, 1); }
  if (key === 'portal') { S.roster.slice(0, 5).filter((_, i) => i % 2 === 0).forEach(p => { p.mor = 30; p.tr = ''; p.rs = 0; }); mkPortal(S); }
  if (key === 'jobs') S.invite = null; if (key === 'invite') S.invite = S.confs.findIndex(c => c.l === 1 && c.k); S.dif = 'ext'; return S;
}
const API = { jobInfo, jobNext, jobNeed, confRank, seatNeed, coAt, coLeave, COS, rerate, starsAt, oddsAt, allGames, seenRank, pulse, noise, blackout, setBlack, recs, chase, recName, RECS, gamesOf, starOf, gradeOf, gradeWhy, press, heis, heisWeek, hzName, book2, careerOf, flag, settle, subOf, wearOf, weeks, mkRoster, CONFS, LV, brand, parse, PACK, pull, blocked, byConf, postName, inCC, donate, upgrade, DIF, dif, regoal, fx, outlook, stakes, demo, DEMO, POS, NEED, CAP, WEEKS, BYE, GPA_MIN, GPA_BACK, POSS, YEARS, COST, WANTS, TRAITS, OCS, DCS, FAC, LOOKS, mkTeams, newCareer, me, rate, P, starters, isStarter, units, setMine, capOf, setSlate, myGame, rank, rankOf, target, hoursOf, fit, reserved, spots, spotsNow, recruit, raiseCap, CAPUP, CAPSTEP, DRAFTK, payPc, findL, fav, EV, PROS, bestMove, targets, canRec, autoRec, homeWk, capP, STEP, xpNeed, xlOf, room: (S, p, i) => p ? room(S, p, i) : hall(S), numOf, numbers, retire, canRetire, RETMAX, rivalry, relicOf, RIVT, boost, boostAll, bestUp, upsOf, fanPay, teamGpa, gradeWk, tutorsOf, gpaDelta, risk, tutor, redshirt, canRs, answer, evText, handOpts, wxAt, forecast, wxText, wxMph, wxNow, wxKick, wxSt, call, runoff, outs, defend, autoCall, simGame, pat, patP, goFor2, goTwo, onside, onsideP, fgP, kickoff, finishWeek, postGame, attrs, ATT, soft, kickOf, postKick, finishPost, kickRet, retOpts, returner, signDay, recTick, bigGame, teamStats, pickPc, classRank, classPts, meet, meetPc, watch, postWhere, canPick, openBowls, pickBowl, rn, CITY, BOWLS, mkBowls, tie, realL, toJobs, takeJob, joinConf, keep, vow, vowPc, bid, bids, bidPc, portalVisit, portalDay, KIND, INV, invest, invOk, runDraft, declare, talkPc, stayCost, rdOf, rsOk, RSMAX, pipeOf, gem, nilOf, flipPc, nextYear, facCost, build, hireCost, hire, cut, clamp };
if (typeof module !== 'undefined') module.exports = API; else root.E = API;
})(typeof self !== 'undefined' ? self : this);
