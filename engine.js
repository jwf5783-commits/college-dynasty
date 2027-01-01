// Saturday Dynasty engine. No DOM. All state is one plain JSON object (S), so saves are JSON.
(function (root) {
'use strict';
// Built-in made-up league: @conference|level|conference games. Level 0 = power, 1 = smaller FBS, 2 = FCS.
// Teams: name | mascot | prestige | main colour | trim | state. Neighbouring pairs are rivals. A loaded team file uses the same format.
const CONFS = ['Iron Coast|0', 'Heartland|0', 'Magnolia|0', 'Pacific Crest|0', 'High Desert|1', 'Granite|1', 'Timberline|2', 'Sandhills|2', 'Lantern|2', 'Low Country|2', 'North Shore|2', 'Red Clay|2', 'Millstone|2', 'Three Forks|2'];
const RAW = [
`Port Kessler|Stevedores|90|#b3202c|#f2f2f2;Lake Marrow|Herons|84|#1c4f9c|#f5c542;Fort Alder|Sentries|77|#2f5d3a|#e9e2c8;Bell Harbor|Foghorns|73|#e0672a|#1f2a44;Coldwater|Pike|69|#157f8c|#f4f4f4;Steelton|Rivets|66|#5b6470|#ffcf3a;Dunmore|Ferrymen|62|#6b2d73|#e8d9f0;Quay City|Gulls|59|#2c8ad1|#ffffff`,
`Grand Prairie Tech|Combines|88|#d1a114|#23211c;Wheatland|Threshers|82|#8c2f1d|#f4dfb0;Bluestem|Bison|78|#27448f|#f0f0f0;Silo Springs|Roosters|72|#c9342f|#ffd95c;Cedar Fork|Badgers|68|#3f3f46|#e84b3c;Plainview|Twisters|65|#4f6f8f|#e8f1f7;Ogden Mills|Millers|61|#7a4a1e|#f7e7c4;Three Rivers|Otters|58|#1f7a6d|#f5b83d`,
`Magnolia State|Hornets|92|#5a1230|#f0c14b;Bayou Verret|Gators|86|#1d6b45|#f28b30;Savannah Bluff|Admirals|80|#14305c|#d8dde6;Pine Hollow|Hounds|75|#a3341f|#f3ead7;Delta Union|Riverboats|70|#7d1f3f|#9fd3e6;Cypress|Cottonmouths|67|#3b5b2a|#efe9d0;Peach Tree|Bobcats|63|#ea7a55|#2d2a32;Gulf Tech|Tarpons|60|#0f8a9d|#fbd34d`,
`Redwood|Lumberjacks|89|#7a1f1f|#e7d8b1;Golden Bay|Sea Lions|83|#1f3f77|#f2b531;Cascadia|Orcas|79|#16423c|#c8f0e2;Mount Tolliver|Avalanche|74|#3769b0|#ffffff;San Amaro|Conquest|71|#c2371f|#ffcc4d;Willow Glen|Rainmakers|66|#4a7c59|#dff0d8;Vista Del Sur|Surfers|62|#eb8f1c|#17527a;Tidewater Poly|Crabs|58|#c74433|#f7efe3`,
`Mesa Verde A&T|Scorpions|64|#a8431c|#f5dfb5;Dry Lake|Coyotes|60|#8a6d3b|#fff3d1;Copper Basin|Miners|57|#b5622d|#26313a;Sagebrush|Mustangs|54|#5e7d5a|#f2efe1;Cactus Flats|Roadrunners|51|#2f7f86|#ffb347;Silver Wash|Prospectors|49|#66707a|#ffffff;Canyon Rim|Condors|46|#7b2e2a|#f0c9a0;Alkali|Sidewinders|44|#9b8b1f|#1e1e1e`,
`Granite State Poly|Rams|62|#33425b|#e6e9ee;Maple Ridge|Moose|59|#9e2b25|#f2e6cf;Whitfield|Minutemen|56|#1e3d73|#d9b44a;Northfield Falls|Loons|53|#245c5a|#f4f4f4;Harrow|Ravens|50|#3b2a4f|#d6c7ea;Birchmont|Beavers|48|#6d4a2f|#cfe3c4;Penobscot Bay|Lobsters|45|#cf3a2b|#fbeedb;Ashford|Colonials|43|#4b6a88|#f7d774`,
`Bitter Creek|Trappers|60|#4a3222|#e9c46a;Snowline State|Wolves|53|#2b4c6f|#eaf4fb;Elk Hollow|Buglers|50|#6e3b1f|#f1e3c6;Fir Crossing|Loggers|47|#1f5135|#f2c14e;Lookout Pass|Rangers|45|#8b2e2e|#e7e2d3;Hailstone|Ice Hawks|42|#3a86b7|#ffffff;Kettle Falls|Kingfishers|39|#1b5e7a|#f58a3c;Thimble Rock|Climbers|36|#5d5a66|#f7d154`,
`Dusty Plains|Wranglers|59|#9a5a1c|#fff0cf;Buffalo Wells|Stampede|54|#3a2a1e|#e05a33;Windmill Tech|Gales|51|#2f6db0|#f4f4f4;Long Furrow|Plowmen|48|#3f6b2a|#f6e27a;Meadowlark|Larks|45|#d9a514|#2a2a2a;Grain Valley|Harvesters|43|#a83a1e|#f5deb0;Sod House|Homesteaders|40|#6b5a34|#e8efe0;Amber Fields|Pheasants|37|#b8691b|#274b3a`,
`Candlewick|Lamplighters|57|#26324f|#ffcf5a;Old Wharf|Whalers|52|#17404f|#d9e7ec;Saltbox|Clippers|49|#2d5fa3|#f6efe0;Bellwether|Knights|47|#4b2458|#e3d3ea;Stone Chapel|Monks|44|#6a4a36|#efe4d2;Covered Bridge|Drovers|42|#a12b2b|#f3f3f3;Hearthside|Foxes|39|#c8551f|#2b2622;Inkwell|Scribes|36|#1d1d2b|#9fc3e8`,
`Spanish Moss|Egrets|58|#3c6e57|#f7f3e3;Marsh Island|Pelicans|53|#1d6fa0|#f6c667;Oyster Point|Shuckers|50|#5c6f7b|#ffd9c2;Tidal Creek|Skippers|47|#0f4c5c|#f2f2f2;Live Oak|Squirrels|45|#6d4b2a|#c9e0a5;Brackish Bay|Stingrays|43|#264f7d|#7fe0d2;Sandbar|Pirates|40|#1f1f24|#e6c98f;Cape Sorrow|Wreckers|37|#7b2140|#d7dbe0`,
`Ore Dock|Haulers|60|#7d2b1a|#d8d8d8;Frost Lake|Walleyes|54|#1f6f6b|#e9f7c8;Muskeg|Muskrats|51|#553a28|#9ed0b0;Birch Bay|Voyageurs|48|#c23b3b|#fbf7ec;Thunder Cove|Storm|46|#3d3f8f|#ffe14d;Whitecap|Breakers|43|#2a7fc4|#ffffff;Lone Buoy|Lightkeepers|40|#d5472c|#1f2b45;Icehouse|Sled Dogs|37|#46617a|#dff3ff`,
`Brickyard Tech|Masons|59|#a63d24|#f1e6dc;Loomis Mill|Weavers|54|#37407a|#f0d9a8;Kudzu Valley|Vipers|51|#2c7a35|#1b1b1b;Sweetwater|Fiddlers|48|#c98a1b|#4a1f2d;Hickory Gap|Axemen|46|#5a2d1a|#e8b04a;Possum Trot|Possums|43|#6f6f78|#f7b7c5;Muscadine|Vintners|40|#5b1f57|#cfe08a;Clay Hollow|Potters|36|#b5532e|#fbe9d7`,
`Furnace Hill|Smelters|61|#2a2a2e|#ff7a2f;Coal Run|Canaries|55|#e0b51c|#17171a;River Bend Tech|Tugboats|52|#155a8a|#f5f0e1;Gristmill|Grinders|49|#7a6a52|#fff6df;Canal City|Bargemen|46|#1f5c48|#e9d27c;Tollgate|Highwaymen|44|#3b1f2b|#d9c3a0;Glassworks|Sparks|41|#0e8f8a|#fff3b8;Whistle Stop|Conductors|37|#2c3e6b|#e85d4a`,
`Painted Mesa|Firebirds|57|#c13d1b|#ffc94a;Salt Flat State|Flyers|52|#6c7a8c|#ffffff;Juniper|Hares|50|#3e6b5c|#efdcc0;Tumbleweed Tech|Drifters|48|#a98142|#3a2415;Rattler Gulch|Rattlers|45|#59702a|#f3e6b3;Ghost Town|Phantoms|42|#3a3350|#e6e1f5;Adobe Wells|Javelinas|39|#a14f33|#8fd0cf;Echo Canyon|Echoes|35|#7a2f55|#f6d9a6`];
const POS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'K'];
const NEED = { QB: 1, RB: 1, WR: 2, TE: 1, OL: 1, DL: 1, LB: 1, DB: 1, K: 1 };
// NEED: without that many a walk-on plays. FIELD: how many of a position may play at once on defense, so a second and third good one help too.
const FIELD = { DL: 2, LB: 2, DB: 3 }, most = k => FIELD[k] || NEED[k];
const CAP = 12, WEEKS = 14, OFF = [4, 9], GPA_MIN = 2.0, GPA_BACK = 2.2, POSS = 5;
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
const EASE = S => S.dif === 'ext' ? 26 : 30;
const OD = 8, OO = S => ({ ext: 6, hard: 6.5 })[S.dif] ?? 9; // taken off the other defense in every game: deep balls are covered better and the pocket holds less long. OO: the same for their offense, since real passing numbers score less than the old ones
const DIF = {
  dyn: { n: 'DYNAMIC', up: -1, floor: 99, lvl: 0, fake: .2, riv: 1, exp: 0, kick: 1 },
  easy: { n: 'EASY', up: -6, floor: 99, lvl: -3, fake: .08, riv: .85, exp: 0, kick: .85 },
  med: { n: 'MEDIUM', up: -1, floor: 99, lvl: 0, fake: .2, riv: 1, exp: 0, kick: 1 },
  hard: { n: 'HARD', up: 1, floor: 11, lvl: 1.5, fake: .3, riv: 1.1, exp: 1, kick: 1.15 },
  ext: { n: 'EXTREME', up: 1.5, floor: 4, lvl: 3, fake: .4, riv: 1.2, exp: 2, kick: 1.35 }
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
  const used = new Set([...(S.roster || []), ...(S.board || []), ...(S.pin || []), ...(S.tw && S.tw.jr || [])].map(p => p.n.split(' ').pop())); const free = F2.filter(x => !used.has(x)), ln = pick(S, free.length ? free : F2);
  return { id: S.nid++, n: pick(S, F1) + ' ' + ln, pos, yr, pot: soft(pot), ovr: soft(pot - [0, 13, 8, 5, 3][yr] + norm(S, 0, 2)),
    gpa: +clamp(norm(S, 2.8, .4), 2.05, 4).toFixed(2), mor: ri(S, 58, 75), tr: chance(S, .55) ? pick(S, traits) : '', inj: 0, sus: 0, rs: 0, rsUsed: 0, sit: 0, st: {}, car: {}, from: S.year };
}
// You start short-handed: a quarterback and a kicker for sure, then at least one of each group below with a chance at the others. Walk-ons fill the rest.
// full is for previews, which need every position. yrs caps the class year, so nobody you inherit on a new job is already gone.
// Who a school has when you arrive: the chances for a first, second (and third) great player, 88 or better, and for good ones, 78 to 87. The others are ordinary, a little better at a bigger school.
const GREAT = [[88, [1, .85, .3], [1, .8, .3]], [78, [.5, .06], [1, .6, .15]], [66, [.08], [.65, .2]], [0, [.015], [.4]]];
function menOf(S, pres, slots, ys) {
  const [, a, g] = GREAT.find(x => pres >= x[0]), at = {}, free = shuffle(S, slots.map((_, i) => i).filter(i => slots[i] !== 'K')), old = free.filter(i => ys[i] > 1), take = l => { const i = l.find(i => at[i] === undefined); return i === undefined ? free.find(i => at[i] === undefined) : i; };
  for (const p of a) if (chance(S, p)) { const i = take(old); if (i !== undefined) at[i] = clamp(norm(S, 91, 1.7), 88.5, 96); } for (const p of g) if (chance(S, p)) { const i = take(free); if (i !== undefined) at[i] = clamp(norm(S, 81, 2.2), 78, 86.5); }
  return slots.map((p, i) => (at[i] === undefined ? Math.min(77.5, norm(S, clamp(66 + (pres - 55) * .45, 57, 80), 4.6) + (p === 'K' ? 5 : 0)) : at[i]) + [0, 13, 8, 5, 3][ys[i]]);
}
function mkRoster(S, pres, full, yrs = 4) {
  S.roster = []; let slots = [];
  if (full) { for (const p of POS) for (let i = 0; i < NEED[p]; i++) slots.push(p); slots.push(pick(S, ['WR', 'RB', 'QB', 'DL', 'LB', 'DB'])); }
  else { const some = (a, c) => { const f = pick(S, a); return a.filter(x => x === f || chance(S, c)); }; slots = ['QB', ...some(['WR', 'TE'], .45), ...some(['RB', 'OL'], .45), ...some(['DL', 'LB', 'DB'], .4), 'K']; }
  const ys = shuffle(S, slots.map((_, i) => 1 + i % yrs));
  // The better the school, the better the players. Every school also has a man or two well above the rest: one who can play now, and often a second, who may still be young.
  // Smaller schools get a little more help across the board, so nobody starts with a whole team of scrubs.
  const low = Math.max(0, 68 - pres), base = class1(pres) + 6 + low * .18 - Math.max(0, pres - 78) * .3, gap = clamp((104 - pres) / 40, .2, 1), up = {}, can = shuffle(S, slots.map((_, i) => i).filter(i => slots[i] !== 'K')), now = can.find(i => ys[i] > 1);
  if (now !== undefined) up[now] = norm(S, 13 + low * .16, 2) * gap; if (chance(S, .6)) { const j = can.find(i => i !== now); if (j !== undefined) up[j] = norm(S, 10 + low * .1, 3) * gap; }
  const men = full ? 0 : menOf(S, pres, slots, ys); slots.forEach((p, i) => S.roster.push(mkPlayer(S, p, men ? men[i] : norm(S, base, 5.5) + (up[i] || 0), ys[i])));
  setMine(S);
}
const avail = p => !p.inj && !p.sus && !p.rs && !p.sit;
function starters(S) {
  const o = {};
  for (const k of POS) o[k] = S.roster.filter(p => p.pos === k && avail(p)).sort((a, b) => b.ovr - a.ovr).slice(0, most(k));
  return o;
}
const isStarter = (S, p) => starters(S)[p.pos].includes(p);
// Ratings run from the mid 30s to 99. Both ends are curved, so each point is harder to reach than the last and a 99 almost never happens.
function soft(v) { return v > 88 ? 88 + 11.4 * (1 - Math.exp(-(v - 88) / 11.4)) : v < 48 ? 48 - 13 * (1 - Math.exp(-(48 - v) / 13)) : v; }
// What each position is made of: [name, weight in the overall rating, what it does in the game].
const ST = ['Stamina', .12, 'Fewer injuries, fresh late.'], SD = ['Stamina', .12, 'Fewer injuries.'], ATT = {
  QB: [['Accuracy', .36, 'Throws land where you aim.'], ['Arm strength', .28, 'How far you can throw.'], ['Poise', .24, 'More time, calm when rushed.'], ['Stamina', .12, 'Faster runs, fewer injuries.']],
  RB: [['Speed', .3, 'How fast they run.'], ['Power', .24, 'Breaks more tackles.'], ['Hands', .16, 'Catches more passes.'], ['Ball security', .18, 'Fumbles less.'], ST],
  WR: [['Catching', .28, 'Fewer drops, more sky balls.'], ['Speed', .26, 'How fast they run.'], ['Route running', .24, 'Gets more open.'], ['Strength', .1, 'Breaks more tackles.'], ST],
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
const aval = (p, n, w) => { if (!p) return w; const i = ATT[p.pos].findIndex(a => a[0] === n); return p.ovr + (i < 0 ? 0 : lean(p)[i]) + (p.mor - 60) / 12 - (p.dn || 0) - worn(p); };
// A defense is a group. Each defender counts from 0 (a walk-on) to a little over 1 (a star, STAR and up), and LIFT is what that many of them together add to a team of walk-ons: the first star little, the second and third the most. With fewer than two real ones it is worse than the walk-ons are one by one: everybody throws and runs away from the one good man.
const STAR = 88, LIFT = [-13, -9, 8, 24, 31, 34, 36];
// THIN: what a simulated game gives back of that, by the same count, so that SIM GAME stays as fair as it was.
const THIN = [13, 15, 10, 2, 0, 0, 0], goods = (L, walk) => L.reduce((a, p) => a + clamp((p.ovr + (p.mor - 60) / 12 - (p.dn || 0) - worn(p) - walk) / Math.max(12, STAR - walk), 0, 1.1), 0), along = (A, n) => { const i = Math.min(A.length - 2, Math.floor(n)); return A[i] + (A[i + 1] - A[i]) * Math.min(1, n - i); };
const wall = (L, walk) => walk + along(LIFT, goods(L, walk)), thin = S => { const s = starters(S); return along(THIN, goods([...s.DL, ...s.LB, ...s.DB], walkOf(S))); };
// What a coordinator gives besides his own kind of football, by stars: 0 is an interim, and he costs a little.
// line: pass protection and a calm passer. up: his whole side. take: more takeaways, in percent. learn: how much faster his players learn, in percent. ear: how much better recruits on his side listen, in percent.
const STAFF = { line: [-2, 3, 6, 9], up: [-1, 0, 1, 3], take: [-10, 10, 20, 35], learn: [0, 10, 20, 30], ear: [0, 8, 16, 24] };
const gives = (S, sd, n) => { const lv = n === undefined ? S[sd] ? clamp(S[sd].lv | 0, 1, 3) : 0 : n, o = { lv }; for (const k in STAFF) o[k] = STAFF[k][lv]; o.plays = sd === 'oc' && lv > 2 ? 1 : 0; return o; };
const sideOf = pos => ['DL', 'LB', 'DB'].includes(pos) ? 'dc' : 'oc', learn = (S, p) => 1 + gives(S, sideOf(p.pos)).learn / 100;
function units(S) {
  const go = gives(S, 'oc'), gd = gives(S, 'dc');
  const s = starters(S), walk = walkOf(S);
  const u = k => { const a = s[k].slice(0, NEED[k]).map(p => p.ovr + (p.mor - 60) / 12 - (p.dn || 0) - worn(p)); while (a.length < NEED[k]) a.push(walk); return a.reduce((x, y) => x + y, 0) / a.length; };
  const ua = (k, n) => { const a = s[k].slice(0, NEED[k]).map(p => aval(p, n, walk)); while (a.length < NEED[k]) a.push(walk); return a.reduce((x, y) => x + y, 0) / a.length; };
  const oc = S.oc ? OCS[S.oc.k] : null, dc = S.dc ? DCS[S.dc.k] : null, ol = S.oc ? S.oc.lv : 0, dl = S.dc ? S.dc.lv : 0;
  const q = u('QB'), r = u('RB'), w = u('WR'), t = u('TE'), o = u('OL'), all = [...s.DL, ...s.LB, ...s.DB], hk = all.length ? all.reduce((a, p) => a + aval(p, p.pos === 'DL' ? 'Strip' : 'Ball skills', walk) - p.ovr, 0) / all.length : 0;
  let rd = ua('DL', 'Run stop') * .5 + ua('LB', 'Tackling') * .4 + ua('DB', 'Tackling') * .1, pd = ua('DL', 'Pass rush') * .25 + ua('LB', 'Coverage') * .2 + ua('DB', 'Coverage') * .55; const dm0 = (rd + pd) / 2; { const m = dm0, v = wall(all, walk); rd = v + (rd - m) * .5; pd = v + (pd - m) * .5; }
  return called(S, { dm: dm0 + gd.up + (dc ? (dc.run + dc.pass) * dl / 2 : 0), run: go.up + r * .45 + o * .45 + t * .1 + (oc ? oc.run * ol : 0), short: go.up + q * .4 + w * .25 + t * .2 + o * .15 + (oc ? oc.short * ol : 0), deep: go.up + q * .4 + w * .42 + o * .18 + (oc ? oc.deep * ol : 0),
    rd: rd + gd.up + (dc ? dc.run * dl : 0), pd: pd + gd.up + (dc ? dc.pass * dl : 0), hk: hk + gd.take * .14, k: ua('K', 'Accuracy'), kl: ua('K', 'Leg'), kn: ua('K', 'Nerve') });
}
// Your own coach gets better too. S.sk: r recruiter, c play caller, t teacher, 0 to SKMAX boxes each. S.skp: points not spent yet. Both go with him to a new school.
// SKV is what one box gives: r share more interest from pitches and visits, c rating points in games, t share more XP, g grade points a week.
const SKMAX = 5, SKV = { r: .05, c: .25, t: .06, g: .008 };
// A career from before this starts with one point for every two winning seasons, at most 6.
function skills(S) { if (!S.sk) { S.sk = { r: 0, c: 0, t: 0 }; S.skp = Math.min(6, Math.floor((S.hist || []).filter(h => h.w > h.l).length / 2)); } return S.sk; }
const callUp = S => skills(S).c * SKV.c, skEar = S => 1 + SKV.r * skills(S).r, teach = S => 1 + SKV.t * skills(S).t, skHours = S => (skills(S).r > 2) + (skills(S).r > 4);
// After a season: 1 point for reaching the goal for wins, 2 with a conference title or a place in the playoff, 3 for a national title. None after a losing season, and never more than there are empty boxes.
function skillPts(S, r) {
  const k = skills(S), n = r.w < r.l || r.fired ? 0 : Math.min(3 * SKMAX - k.r - k.c - k.t - S.skp, r.title ? 3 : r.conf || r.po ? 2 : r.rw >= r.exp ? 1 : 0);
  if (n > 0) { S.skp += n; r.skp = [n, r.title ? 'title' : r.conf ? 'conf' : r.po ? 'po' : 'goal']; }
}
function skillUp(S, k) { const s = skills(S), h = skHours(S); if (!(k in s) || s[k] >= SKMAX) return 'That skill is full'; if (S.skp < 1) return 'No skill point to spend'; S.skp--; s[k]++; S.hours += skHours(S) - h; setMine(S); return ''; }
// The play caller raises what both sides are worth on the field. dm stays, so he does not make the schedule or the other teams harder; setMine takes him out of the offense for the same reason.
function called(S, u) { const n = callUp(S); if (n) for (const k of ['run', 'short', 'deep', 'rd', 'pd']) u[k] += n; return u; }
function setMine(S) { numbers(S); const u = units(S), t = me(S); t.off = (u.run + u.short + u.deep) / 3 - callUp(S); t.def = u.dm; t.dw = (u.rd + u.pd) / 2; return u; } // def: the plain average, for the schedule and the rankings. dw: what the defense is worth on the field.

/* ---------- career and season set-up ---------- */
function newCareer(o) {
  const pk = parse(o.pack || PACK), S = { v: 2, confs: pk.confs, ch: [], ach: {}, simd: 0, seed: (o.seed || Date.now()) | 0, nid: 1, coach: o.coach || 'Coach', dif: o.dif || 'ext', adapt: 0, year: 1, week: 0, phase: 'pre', d1: 1, sh: 1, me: o.team, teams: pk.teams, roster: [], news: [], cc: 8, fund: 0, rep: 0, sec: 60, tenure: 1, qlen: 60, ck: 2, mvx: 1,
    fans: 40, fcc: 0, fac: { train: 1, acad: 1, stad: 1 }, oc: null, dc: null, practice: 'mid', board: [], hist: [], legends: [], rec: {}, tot: { w: 0, l: 0, titles: 0, conf: 0, riv: [0, 0] }, slate: 'mid', hot: '', inv: {}, on: {}, led: {}, decl: [] };
  for (const t of S.teams) { t.off = clamp(norm(S, class1(t.pres), 3), 38, 97); t.def = clamp(norm(S, class1(t.pres), 3), 38, 97); }
  S.rep = Math.round(me(S).pres * .6); S.eco = 2; S.fund = Math.min(capOf(S), 60); S.led = { start: S.fund };
  { const n = clamp(Math.round((me(S).pres - 40) / 11), 1, 5); S.fac = { train: n, acad: n, stad: n }; } mkRoster(S, me(S).pres); preseason(S); return S;
}
// Facilities run from 1 to 10 boxes. fx turns boxes into the 0 to 5 scale the effects use.
const fx = (S, k) => (S.fac[k] - 1) * 5 / 9;
// Every dollar in or out of the fund is written down, so the MONEY page adds up.
const pay = (S, k, n) => { S.fund -= n; S.led[k] = (S.led[k] || 0) + n; }, earn = (S, k, n) => { S.fund += n; S.led[k] = (S.led[k] || 0) + n; };
// The scholarship fund starts with room for $90K. Raising the limit costs 100 credits a step, as in the original's salary cap.
const CAPUP = 100, CAPSTEP = 20, capOf = S => 90 + CAPSTEP * (S.capL || 0);
function raiseCap(S) { if (S.cc < CAPUP) return 'Not enough credits'; S.cc -= CAPUP; S.capL = (S.capL || 0) + 1; return `The fund can now hold $${capOf(S)}K`; }
// The week before week 1, from the second season on. S.camp is 1 until it is over. Nothing has to be done in it; at its end everybody has trained and there are new hours for recruiting.
function endCamp(S) { S.camp = 0; for (const r of S.board) r.pw = 0; for (const p of S.roster) { addXp(S, p, 30 * learn(S, p) * (p.tr === 'Workhorse' ? 1.3 : 1) * (1 + fx(S, 'train') * .1) * teach(S)); p.mor = clamp(p.mor + 2, 0, 100); } S.hours = hoursOf(S) + Math.min(1, S.hours); S.pp = ''; setMine(S); say(S, 'Training camp is over. Week 1 is next.'); }
function preseason(S) {
  S.camp = S.year > 1 ? 1 : 0; S.week = 0; S.phase = 'pre'; S.fcc = 0; S.lu = []; S.fanr = null; S.po = null; S.g = null; S.ev = null; S.hot = '';
  lastYear(S); for (const t of S.teams) Object.assign(t, { w: 0, l: 0, cw: 0, cl: 0, cc: 0, lr: 0, ps: undefined, lw: '', yp: 0, yr: 0, yg: 0, wp: 0, wr: 0, dr: 0, dp: 0 });
  S.recapWk = null; S.tut = []; S.riv = 0; setMine(S); mkBoard(S); mkSched(S); mkGoals(S); rank(S); mkHeis(S); farRace(S); press(S, 'new');
}
// S.gx: how many wins the difficulty took off the goal when it was set. The vote for Coach of the Year goes by it, whatever the difficulty is by then.
function mkGoals(S) {
  S.exp = expWins(S); S.gx = dif(S).exp;
  const g = [{ k: 'wins', n: S.exp, t: `Win ${S.exp} regular-season games`, cc: 4 }, { k: 'rival', t: `Beat ${S.teams[S.rival].n} in week ${wkN(S)}`, cc: 3 }];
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
const regoal = S => { S.exp = expWins(S); S.gx = dif(S).exp; const g = S.goals.find(x => x.k === 'wins'); if (g) { g.n = S.exp; g.t = `Win ${S.exp} regular-season games`; } };
function setSlate(S, k) { if (k === S.slate) return; const g = S.goals[2]; S.slate = k; mkSched(S); mkGoals(S); S.goals[2] = g; rank(S); }
// Conference play starts in week 3 for every league and the last round is the rivalry round. LATE: which of the later playing weeks a league leaves open for a game outside it, the first ones first. A league with more games leaves fewer open, so there is always somebody to play. Everyone without a conference game that week plays someone from outside.
const LATE = [5, 8, 3, 7, 10, 4, 9, 6], leagueWks = (wk, k) => k > 10 ? wk.slice(-k) : wk.filter((_, i) => i > 1 && !LATE.slice(0, 10 - k).includes(i));
// How many weeks this season has, and whether nobody plays in week w.
const wkN = S => S && S.sched && S.sched.length || WEEKS, offWk = (S, w) => !!(S.sched && S.sched[w] && !S.sched[w].length);
function mkSched(S) {
  S.black = S.nob = S.gd = null;
  const wk = Array.from({ length: WEEKS }, (_, i) => i).filter(i => !OFF.includes(i)), sc = Array.from({ length: WEEKS }, () => []), idle = Array.from({ length: WEEKS }, () => []), T = S.teams, met = T.map(() => new Set()), add = (w, a, b) => { sc[w].push([a, b]); met[a].add(b); met[b].add(a); };
  S.confs.forEach((c, ci) => {
    let ids = T.filter(t => t.conf === ci).map(t => t.id); if (!c.k || ids.length < 4) { wk.forEach(w => idle[w].push(...ids)); return; }
    if (ids.includes(S.me)) ids = [S.me, ...ids.filter(i => i !== S.me)];
    const seen = new Set(), a = []; for (const i of ids) if (!seen.has(i)) { const v = T[i].rv, r = ids.includes(v) && !seen.has(v) ? v : [ids.find(j => !seen.has(j) && j !== i && !ids.includes(T[j].rv)), ids.find(j => !seen.has(j) && j !== i)].find(x => x !== undefined); seen.add(i); if (r !== undefined) seen.add(r); a.push([i, r === undefined ? -1 : r]); }
    let arr = a.map(x => x[0]).concat(a.map(x => x[1]).reverse()); const m = arr.length, rounds = []; for (let r = 0; r < m - 1; r++) { const g = []; for (let i = 0; i < m / 2; i++) g.push([arr[i], arr[m - 1 - i]]); rounds.push(g); arr = [arr[0], arr[m - 1], ...arr.slice(1, m - 1)]; }
    const k = Math.min(c.k, m - 1), use = [...shuffle(S, rounds.slice(1)).slice(0, k - 1), rounds[0]], on = use.findIndex((r, i) => i < k - 1 && r.some(g => g.includes(S.me) && !g.includes(-1))); if (on > 0) [use[0], use[on]] = [use[on], use[0]]; const slots = leagueWks(wk, k); wk.forEach(w => { const r = slots.indexOf(w); if (r < 0) { idle[w].push(...ids); return; } for (const [x, y] of use[r]) x < 0 || y < 0 ? idle[w].push(Math.max(x, y)) : add(w, x, y); });
  });
  const mine = S.tenure > 1 ? rate(me(S)) : (rate(me(S)) + class1(me(S).pres)) / 2, shift = { easy: -14, mid: 0, hard: 14 }[S.slate];
  for (const w of wk) {
    const spare = [], pool = shuffle(S, idle[w]), ok = (a, b) => !met[a].has(b) && (T[a].conf !== T[b].conf || !S.confs[T[a].conf].k); const at = pool.indexOf(S.me);
    if (at >= 0) { pool.splice(at, 1); const o = pool.filter(b => ok(S.me, b)).sort((a, b) => Math.abs(rate(T[a]) - mine - shift) - Math.abs(rate(T[b]) - mine - shift)); if (o.length) { const b = o[ri(S, 0, Math.min(3, o.length - 1))]; pool.splice(pool.indexOf(b), 1); add(w, S.me, b); } }
    // Strong independents play a schedule that matches their name.
    for (const a of pool.filter(i => !S.confs[T[i].conf].k && T[i].pres >= 80)) { if (!pool.includes(a)) continue; const b = pool.filter(b => b !== a && ok(a, b)).sort((x, y) => Math.abs(T[x].pres - T[a].pres) - Math.abs(T[y].pres - T[a].pres))[0]; if (b !== undefined) { pool.splice(pool.indexOf(a), 1); pool.splice(pool.indexOf(b), 1); add(w, a, b); } }
    while (pool.length > 1) { const a = pool.pop(), up = chance(S, .3); let j = pool.findIndex(b => ok(a, b) && Math.abs(T[a].lv - T[b].lv) === (up ? 1 : 0)); if (j < 0) j = pool.findIndex(b => ok(a, b)); if (j >= 0) add(w, a, pool.splice(j, 1)[0]); else spare.push(a); }
    pairUp(S, sc[w], [...spare, ...pool], met, ok);
  }
  S.sched = homes(S, sc);
  const rg = myGame(S, wkN(S) - 1); let lw = wkN(S) - 1; while (lw > 0 && !myGame(S, lw)) lw--; const lg = rg || myGame(S, lw); S.rival = !lg ? S.me ? 0 : 1 : lg.h === S.me ? lg.a : lg.h;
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
  const G = sc.map((w, i) => w.map(g => { const [x, y] = g; if (g.includes(S.me)) { const o = x === S.me ? y : x, home = H[k++]; return home ? set(S.me, o, 1) : set(o, S.me, 1); } return i === sc.length - 1 && S.teams[x].rv === y ? (S.year + Math.min(x, y)) % 2 ? set(x, y, 1) : set(y, x, 1) : up(x, y) ? up(x, y) > 0 ? set(y, x, 2) : set(x, y, 2) : g; }));
  const all = G.map(w => w.map(g => { if (g.fix) return g; const [x, y] = g, c = chance(S, .5), d = bal[x] - bal[y]; return d < 0 || !d && c ? set(x, y, 0) : set(y, x, 0); }));
  for (let z = 0; z < 4; z++) for (const w of all) for (const g of w) if (!g.fix && bal[g.h] - bal[g.a] > 2 || g.fix === 2 && (bal[g.h] > 4 || bal[g.a] < -4)) { bal[g.h] -= 2; bal[g.a] += 2; [g.h, g.a] = [g.a, g.h]; }
  return all.map(w => w.map(({ h, a }) => ({ h, a })));
}
const myGame = (S, w = S.week) => (S.sched[w] || []).find(g => g.h === S.me || g.a === S.me);

/* ---------- rankings: every point is explainable ---------- */
// Every played game, with the winning margin limited to 24 and home field removed.
function games(S, fin) {
  const G = [], add = (g, neu, tg) => { if (g && g.s && !g.bye && g.a !== null) G.push({ h: g.h, a: g.a, m: clamp((g.s[0] - g.s[1]) / (g.h === S.me || g.a === S.me ? 1 : lgf(S, 'pts')) - (neu ? 0 : 2.5), -24, 24), hw: g.s[0] > g.s[1], neu, tg }); };
  for (const w of S.sched || []) for (const g of w) add(g, 0); const po = S.po; if (po) { for (const g of po.ccs || []) add(g, 1, 1); if (fin) { for (const b of [po, po.other]) if (b) (b.rounds || []).forEach((r, i) => r.forEach(g => add(g, i >= b.home))); for (const g of [po.bowl, ...(po.slate || [])]) add(g, 1); } } return G;
}
// The list. It works like the real ones: how hard was it to reach this record with this schedule comes first, then how strong the team looks and who it beat.
// The weights were fitted on 12 real selection-day lists and 15 years of real weekly polls. The score is the sum of these parts, kept on each team as t.rk so the game can show them:
//  r wins   l losses (each costs more than the one before)   s schedule (how often an average top 25 team would lose these games, against the average schedule)
//  q wins over top 25 teams   p strength (margins, adjusted for the opponent)   k conference (a smaller one starts lower; minor conferences by how strong they are)   c conference title (a loss in the title game costs only TL of a normal one)
//  e preseason (the school's name, last year's finish, who is back; it fades out by week 9)   m last week (a list does not start from nothing: a winner keeps part of its place, a loser takes an extra hit that is bigger early in the year)
// What is given back for a loss in the title game: n losses with it.
const titleOff = n => (rankLoss(n) - rankLoss(n - 1)) * (1 - RW.TL);
const RW = { win: 2, K: 2.1, X: [0, 1.5, 4.7, 7.8, 12, 19.5, 27, 34, 41, 48, 55, 62, 69, 76], at: 16, A: .3, V: 5.2, C: .15, Q: .6, T: 3, TL: .4, W: .38, LP: .8, B: .9, fd: 9, F: 6, R: .4, g1: .6, g2: .5 };
// What people think of a team before the season, in points. t.fr is last year's finish.
const rankEarly = t => [(t.pres - 62) * .6, t.fr > 0 && t.fr < 26 ? RW.F * (26 - t.fr) / 25 : 0, (rate(t) - class1(t.pres)) * .6 * RW.R], rankPrior = t => rankEarly(t).reduce((a, x) => a + x, 0);
// Strength: the margins, each measured against how strong the opponent is. The school's name fades out of it, and the level of its conference stays as a small anchor.
function rankPower(S, G, pr, fade) {
  const T = S.teams, N = T.length, nc = S.confs.map(() => 0), kc = S.confs.map(c => !!c.k), cf = T.map(t => t.conf), n = new Float64Array(N), H = G.map(g => g.h), A = G.map(g => g.a), M = G.map(g => g.m), w0 = 6 * fade + .7; for (const c of cf) nc[c]++; for (const g of G) { n[g.h]++; n[g.a]++; }
  let p = Float64Array.from(pr); const x = new Float64Array(N), o = new Float64Array(N); for (let k = 0; k < 20; k++) {
    const c = nc.map(() => 0); for (let i = 0; i < N; i++) { c[cf[i]] += p[i] / nc[cf[i]]; x[i] = o[i] = 0; } for (let j = 0; j < G.length; j++) { const h = H[j], a = A[j]; x[h] += M[j] + p[a]; x[a] += p[h] - M[j]; o[h] += p[a]; o[a] += p[h]; }
    const q = new Float64Array(N); for (let i = 0; i < N; i++) q[i] = (x[i] + w0 * (fade * pr[i] + (1 - fade) * (kc[cf[i]] ? c[cf[i]] : n[i] ? o[i] / n[i] : pr[i]))) / (n[i] + w0); p = q;
  } return p;
}
// How often an average top 25 team would lose a game against o. hf: 1 at home, -1 away, 0 neutral. vs: strengths of everyone on the list, best first.
const rankTough = (vs, o, hf) => 1 - 1 / (1 + Math.exp(-(vs[Math.min(RW.at, vs.length) - 1] + hf * 2.5 - o) / 6.5)), byBest = a => a.sort((x, y) => y - x);
// A win over number i + 1 on the list, and what the next loss costs after n of them.
const rankBig = i => i >= 0 && i < 25 ? RW.Q * (25 - i) / 25 : 0, rankLoss = n => RW.X[Math.min(13, n)], rankHit = wk => RW.LP * Math.max(0, 1 - wk / WEEKS);
function rank(S, fin) {
  const T = S.teams, G = games(S, fin), wk = S.week, fade = fin ? 0 : Math.max(0, 1 - wk / RW.fd), pr = T.map(rankPrior), p = rankPower(S, G, pr, fade), by = T.map(() => []), next = T.map(() => []), d = x => Math.round(x * 10) / 10;
  for (const g of G) { by[g.h].push([g.a, g.m, g.hw, g.neu ? 0 : 1, g.tg]); by[g.a].push([g.h, -g.m, !g.hw, g.neu ? 0 : -1, g.tg]); } if (!G.length) for (const w of S.sched || []) for (const g of w) { next[g.h].push([g.a, 0, 0, 1]); next[g.a].push([g.h, 0, 0, -1]); }
  // A career from before this list keeps more of its old places for three weeks, so nobody jumps on the day of the update.
  if (S.rkw === undefined || !wk) S.rkw = wk; const soft = S.rkw ? Math.max(0, .45 - .15 * (wk - S.rkw)) : 0, all = []; S.ord = [T.filter(t => t.lv < 2), T.filter(t => t.lv === 2)].map((L, li) => {
    all[li] = 0; if (!L.length) return []; const n = L.length, vs = byBest(L.map(t => p[t.id])), r25 = vs[Math.min(24, n - 1)], mid = vs[n >> 1], p25 = byBest(L.map(t => pr[t.id]))[Math.min(24, n - 1)], hd = {}, cs = {};
    for (const t of L) { const g = by[t.id].length ? by[t.id] : next[t.id]; let x = 0; for (const [o, , , hf] of g) x += rankTough(vs, p[o], hf); all[li] += (hd[t.id] = g.length ? x / g.length : 0) / n; if (li) (cs[t.conf] = cs[t.conf] || []).push(p[t.id]); }
    for (const t of L) {
      const g = by[t.id], w = g.filter(x => x[2]).length, c = S.confs[t.conf], k = li ? c.k ? (cs[t.conf].reduce((a, x) => a + x, 0) / cs[t.conf].length - mid) * RW.C : 0 : t.lv && (c.k || t.pres < 80) ? -RW.V : 0;
      t.rk = { r: d(w * RW.win), l: d((g.some(x => x[4] && !x[2]) ? titleOff(g.length - w) : 0) - rankLoss(g.length - w)), s: d(g.length * RW.K * (hd[t.id] - all[li])), q: 0, p: d((p[t.id] - r25) * RW.A * (1 - fade)), k: d(k * Math.min(1, g.length / 12)), c: t.cc ? RW.T : 0, e: d(fade * RW.B * (pr[t.id] - p25)), m: 0 }; const z = t.rk; t.sc = z.r + z.l + z.s + z.p + z.k + z.c + z.e; t.nt = '';
    }
    const o = L.slice().sort((x, y) => y.sc - x.sc), at = new Map(o.slice(0, 25).map((t, i) => [t.id, i])); for (const t of L) { for (const [x, , won] of by[t.id]) if (won && at.has(x)) t.rk.q += rankBig(at.get(x)); t.rk.q = d(t.rk.q); t.sc += t.rk.q; }
    // Last week's place is worth what that place is worth in the new list.
    if (!fin) { const v = byBest(L.map(t => t.sc)); for (const t of L) if (t.lr && by[t.id].length) { const lost = t.lw === 'L'; t.rk.m = d((v[Math.min(n, t.lr) - 1] - t.sc + t.rk.c) * (lost ? soft * .6 : RW.W + soft) - (lost ? rankHit(wk) : 0)); t.sc += t.rk.m; } }
    for (const t of L) t.sc = d(t.sc); L.slice().sort((x, y) => hd[y.id] - hd[x.id]).forEach((t, i) => { t.sr = i + 1; }); o.sort((x, y) => y.sc - x.sc || y.pres - x.pres);
    // Close calls: the head-to-head winner goes ahead, then whoever did better against shared opponents.
    const swap = (i, w, why) => { const A = o[i], B = o[i + 1]; o[i] = B; o[i + 1] = A; B.nt = w; if (why) A.nt = A.nt || why; const x = A.sc; A.sc = B.sc; B.sc = x; };
    for (let z = 0; z < 2; z++) for (let i = 0; i + 1 < Math.min(n, 40); i++) { const A = o[i], B = o[i + 1], gap = A.sc - B.sc; if (gap > RW.g1 || B.l > A.l + 1) continue; const h = by[A.id].filter(x => x[0] === B.id), wins = h.filter(x => x[2]).length; if (h.length) { if (wins * 2 < h.length) swap(i, `Ahead of ${A.n}: won the game between them.`, `Behind ${B.n}: lost the game between them.`); continue; } if (gap > RW.g2) continue; let k = 0, x = 0; for (const u of by[A.id]) { const v = by[B.id].find(v => v[0] === u[0]); if (v) { k++; x += v[1] - u[1]; } } if (k > 1 && x / k > 7) swap(i, `Ahead of ${A.n}: did better against the same opponents.`, `Behind ${B.n}, who did better against the same opponents.`); }
    order2(o, by);
    // A team that lost this week does not jump a team that was ahead of it and did not lose.
    if (!fin) for (let z = 0; z < 6; z++) for (let i = 0; i + 1 < n; i++) { const A = o[i], B = o[i + 1]; if (A.lw === 'L' && B.lw !== 'L' && B.lr && A.lr && B.lr < A.lr) swap(i, `Stays ahead of ${A.n}, who lost.`); }
    return o.map(t => t.id);
  }); S.hda = all.map(x => Math.round(x * 1000) / 1000);
  if (fin) for (const b of [S.po, S.po.other]) if (b && b.win >= 0) { const L = S.ord[+(T[b.win].lv === 2)], f = b.rounds[b.n - 1][0], ru = f.h === b.win ? f.a : f.h; for (const x of [ru, b.win]) { L.splice(L.indexOf(x), 1); L.unshift(x); } }
  S.order = S.ord[+(me(S).lv === 2)]; S.pw = Array.from(p, d);
}
// One sentence on why a team is where it is: its losses, then what sets it apart most from the other teams with as many. Every part is a plain fact about its season.
function whyRank(S, id) {
  const T = S.teams, t = T[id], li = +(t.lv === 2), L = S.ord[li], at = L.indexOf(id), k = t.rk, no = i => L.indexOf(i) + 1 || 999, N = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] || String(n), th = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), up = x => x[0].toUpperCase() + x.slice(1); if (at < 0 || !k || k.e === undefined) return '';
  const po = S.po, ch = po && [po, po.other].find(b => b && b.win >= 0 && +(T[b.win].lv === 2) === li); if (ch) { const f = ch.rounds[ch.n - 1][0]; if (ch.win === id) return 'Won the championship'; if (f.h === id || f.a === id) return 'Lost the championship game'; }
  if (!(t.w + t.l)) { const [, b, c] = rankEarly(t), n = L.filter(i => T[i].pres > t.pres).length + 1; return `The ${n > 1 ? th(n) + ' ' : ''}biggest name on the list` + (b > 2 && b > Math.abs(c) ? `, and ${th(t.fr)} last season` : c > 1 ? ', and good players to go with it' : c < -1 ? ', but too few good players for it' : ''); }
  const g = {}, W = i => (g[i] = g[i] || [[], []]); for (const x of allGames(S)) { const [w, l] = x.s[0] > x.s[1] ? [x.h, x.a] : [x.a, x.h]; W(w)[0].push(no(l)); W(l)[1].push(no(w)); }
  const top = L.slice(0, 25).filter(i => i !== id).map(i => T[i]), like = L.slice(0, Math.max(40, at + 15)).filter(i => i !== id && T[i].l === t.l).map(i => T[i]), P = like.length > 1 ? like : top, avg = f => P.reduce((a, x) => a + ((x.rk || {})[f] || 0), 0) / P.length, df = f => k[f] - avg(f), good = !like.length || like.filter(x => L.indexOf(x.id) < at).length <= like.length / 2, C = [], add = (v, a) => C.push([v, a]);
  const best = Math.min(...W(id)[0], 999), other = Math.min(...L.filter(i => i !== id).map(i => Math.min(...W(i)[0], 999))), big = W(id)[0].filter(n => n < 26).length, lost = W(id)[1], s = df('s'), q = df('q');
  if (s > 0) add(s, t.sr === 1 ? 'the hardest schedule of all' : at < 25 && top.every(x => x.sr > t.sr) ? 'the hardest schedule in the top 25' : t.sr < 41 ? `the ${th(t.sr)} hardest schedule` : 'a harder schedule than most teams like it'); else add(s, at < 25 && top.every(x => x.sr < t.sr) ? 'the easiest schedule in the top 25' : `only the ${th(t.sr)} hardest schedule`);
  if (big) add(q > 0 ? q + (best < other ? 2 : best < 6 ? .6 : 0) : q, best < other ? `the best win of all, over #${best} ${T[L[best - 1]].n}` : big > 1 ? `${N(big)} wins over top 25 teams` : `a win over #${best} ${T[L[best - 1]].n}`); else if (q < 0 && t.w > 3) add(q - .3, 'no win over a top 25 team');
  const p = df('p'); add(p, p > 0 ? 'bigger wins than most teams like it' : t.w > t.l ? 'too many close games' : 'too many heavy losses'); if (k.k < -1 && df('k') < 0) add(df('k'), li ? 'a weak conference' : 'a smaller conference'); if (k.c) add(k.c, 'a conference title');
  const e = df('e'); if (Math.abs(e) > .5) add(e, e > 0 ? t.fr > 0 && t.fr < 16 ? `finishing ${th(t.fr)} last season still counts` : 'a big name still counts this early' : 'little was expected of it'); if (t.lw === 'L') add(-1, t.l === 1 ? 'it came this week' : 'the last one came this week');
  const all = C.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])), x = all.find(c => c[0] > 0 === good) || all[0], few = t.l < 3, head = !t.l ? 'No losses' : t.l === 1 ? 'One loss' : `${up(N(t.l))} losses`;
  if (t.l && good && t.l < 5 && lost.every(n => n < 11) && Math.abs(x[0]) < 3) return `${head}, ${t.l === 1 ? 'to a' : t.l === 2 ? 'both to' : 'all to'} top 10 team${t.l > 1 ? 's' : ''}`; return `${head}, ${x[0] > 0 === few ? 'and' : 'but'} ${x[1]}`;
}
// Late in the year an unbeaten major team is ahead of everyone with two losses, and a team with fewer losses is ahead of a team near it that it beat.
function order2(o, by) {
  const net = (B, A) => by[B.id].reduce((x, g) => x + (g[0] === A.id ? g[2] ? 1 : -1 : 0), 0), why = (B, A) => B.l >= A.l ? '' : !B.l && A.l > 1 && !B.lv && by[B.id].length > 6 ? 'unbeaten.' : B.lv <= A.lv && A.sc - B.sc < 6 && net(B, A) > 0 ? 'won the game between them.' : '';
  for (let i = 0, z = 0; i < Math.min(o.length, 40) && z < 200;) { const A = o[i], j = o.findIndex((B, j) => j > i && j < i + 40 && why(B, A)); if (j < 0) { i++; continue; } z++; const B = o[j], v = o.slice(i, j + 1).map(t => t.sc); B.nt = `Ahead of ${A.n}: ${why(B, A)}`; o.splice(j, 1); o.splice(i, 0, B); v.forEach((x, q) => { o[i + q].sc = x; }); }
}
const rankOf = (S, id) => S.ord[+(S.teams[id].lv === 2)].indexOf(id) + 1 || 999; // 999: just changed level, ranked next season
// The number shown next to a name. The minor schools have their own list, so a major team does not see "#3" on one of them.
const seenRank = (S, id) => S.teams[id].lv === 2 && me(S).lv < 2 ? 999 : rankOf(S, id);
// What the next game is worth in the ranking: [points for a win, points for a loss]. The same sums the list does afterwards, with the opponent as strong as they are today.
function stakes(S, g) {
  const T = S.teams, t = me(S), li = +(t.lv === 2), home = g.h === S.me, o = home ? g.a : g.h, post = S.phase === 'post', x = RW.K * (rankTough(byBest(S.ord[li].map(i => S.pw[i])), S.pw[o], post ? 0 : home ? 1 : -1) - ((S.hda || [])[li] ?? .13));
  return [RW.win + x + ((T[o].lv === 2) === !!li ? rankBig(S.ord[li].indexOf(o)) : 0) + (inCC(S) ? RW.T : 0), x - rankLoss(t.l + 1) + rankLoss(t.l) + (inCC(S) ? titleOff(t.l + 1) : 0) - (post ? 0 : rankHit(S.week + 1))];
}
// Remembers where everyone finished, for the next preseason list. Whoever changed level starts without it.
function lastYear(S) { (S.ord || []).forEach((L, k) => L.forEach((id, i) => { const t = S.teams[id]; t.fr = +(t.lv === 2) === k ? i + 1 : 0; })); }

/* ---------- team stats for the match-up screen ---------- */
function allGames(S) { const po = S.po, G = (S.sched || []).flat().slice(); if (po) { G.push(...(po.ccs || [])); for (const b of [po, po.other]) if (b) G.push(...(b.rounds || []).flat()); if (po.bowl) G.push(po.bowl); G.push(...(po.slate || [])); } return G.filter(g => g.s && !g.bye && g.a !== null && g.a !== undefined); }
// Points, yards, form and results against ranked teams, with each team's place among its own level (major or minor).
function teamStats(S, ids) {
  const X = S.teams.map(() => ({ g: 0, pf: 0, pa: 0, f: [], v: [0, 0], best: null })); for (const g of allGames(S)) for (const [a, b, x, y] of [[g.h, g.a, g.s[0], g.s[1]], [g.a, g.h, g.s[1], g.s[0]]]) { const t = X[a], r = rankOf(S, b), k = r <= 25 && S.teams[b].lv < 2 === S.teams[a].lv < 2; t.g++; t.pf += x; t.pa += y; t.f.push(x > y ? 'W' : 'L'); if (k) t.v[x > y ? 0 : 1]++; if (x > y && k && (!t.best || r < t.best[0])) t.best = [r, b]; }
  const mine = S.roster.reduce((o, p) => { o[0] += p.st.py || 0; o[1] += p.st.ry || 0; return o; }, [me(S).wp || 0, me(S).wr || 0]);
  const oth = X.filter((x, i) => x.g && i !== S.me), fa = allowed(S, oth.reduce((a, x) => a + x.pa / x.g, 0) / (oth.length || 1), X[S.me].g), per = (i, k) => X[i][k] / (X[i].g || 1) * (i !== S.me && k === 'pa' ? fa : 1);
  return ids.map(id => { const x = X[id], L = S.ord[+(S.teams[id].lv === 2)], n = x.g || 1, at = (k, d) => 1 + L.filter(i => X[i].g && (per(i, k) - per(id, k)) * d > 0).length, t = S.teams[id], me1 = id === S.me; let st = 0; for (let i = x.f.length - 1; i >= 0 && x.f[i] === x.f[x.f.length - 1]; i--) st++;
    return { g: x.g, rf: x.pf / n, ra: x.pa / n, ppg: per(id, 'pf'), opp: per(id, 'pa'), ppgR: at('pf', 1), oppR: at('pa', -1), py: me1 ? mine[0] / n : t.yg ? t.yp / t.yg * lgf(S, 'py') : 0, ry: me1 ? mine[1] / n : t.yg ? t.yr / t.yg * lgf(S, 'ry') : 0, form: x.f.slice(-5), streak: x.f.length ? x.f[x.f.length - 1] + st : '-', v25: x.v, best: x.best }; });
}

/* ---------- recruiting ---------- */
// How it runs: every week you get hours to pitch, visit and scout. Each recruit has a decision date somewhere in the season or on signing day.
// On that date they pick from the schools still in it, and the more interest you have, the better your chance. Reach 100 first and they commit on the spot.
// Interest comes from your school's name and conference, so blue-chip players rarely listen to small schools. Each recruit also hears from up to four others.
const PULL = [0, 48, 57, 67, 78, 94];
const pull = (S, r) => (1 + gives(S, sideOf(r.pos)).ear / 100) * clamp(1 - Math.max(0, PULL[r.stars] - draw(me(S))) / 42, .3, 1) * (hears(S, r) ? REACH[me(S).lv].pull[door(S)] : 1);
// The ceiling a player with this many stars usually has.
const potOf = n => [0, 68, 72.5, 78, 84, 92][n];
// Average stars of the players who listen to you. It climbs slower among the good majors and faster again at the very top, so only the giants get their pick of the blue-chip players.
// How many of each star a school hears from, 1 to 5, out of 100. Minor schools never see a 5-star. In the other two levels it climbs with the name of the school.
const LIST = [[[60, 0, 12, 52, 30, 6], [75, 0, 4, 48, 36, 12], [85, 0, 0, 36, 40, 24], [92, 0, 0, 20, 40, 40], [97, 0, 0, 8, 32, 60]], [[50, 6, 30, 44, 18, 2], [65, 3, 22, 47, 24, 4], [78, 0, 14, 46, 33, 7]], [[50, 20, 45, 30, 5, 0]]];
const oddsAt = t => { const L = LIST[t.lv], n = L.findIndex(a => t.pres <= a[0]); if (n < 1) return L[n ? L.length - 1 : 0].slice(1); const a = L[n - 1], b = L[n], u = (t.pres - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * u); }, starsAt = t => oddsAt(t).reduce((a, v, k) => a + v * (k + 1), 0) / 100, starFor = (S, t) => { let x = rnd(S) * 100; const o = oddsAt(t); for (let k = 0; k < 5; k++) if ((x -= o[k]) < 0) return k + 1; return t.lv === 2 ? 4 : 5; };
// Small schools and the big ones. r.up: when his list was made, this recruit heard from schools that are bigger than yours; recruits of older saves do not have it and stay as they were.
// door: how much your program has earned, 0 to 3. A finish in the top 5 of your level (25 for a mid-major), a playoff run in the last two seasons and one of the best names of the level open it, step by step.
// odds: how many of 100 recruits with 1 to 5 stars hear from bigger schools. pull: what is left of your own pull with them. top: the best chance you ever have.
const REACH = [0, { odds: [[0, 4, 24, 65, 100], [0, 4, 27, 70, 100], [0, 4, 30, 75, 100], [0, 4, 33, 80, 100]], pull: [.6, .7, .8, .9], top: [.3, .37, .44, .5] }, { odds: [[0, 0, 4, 60, 100], [0, 1, 7, 70, 100], [0, 2, 9, 80, 100], [0, 3, 12, 90, 100]], pull: [.13, .5, .6, .7], top: [.01, .12, .18, .25] }];
const bigger = (S, id) => { const t = me(S), o = S.teams[id]; return !!o && o.lv < t.lv && brand(o) - brand(t) > 12; }, hears = (S, r) => !!r.up && (r.st === 'lost' ? bigger(S, r.rv) : r.tops.some(t => bigger(S, t[0]))), far = (S, r) => me(S).lv === 2 && hears(S, r) && !door(S);
function door(S) {
  const t = me(S); if (!t.lv) return 3; let n = S.teams.filter(x => x.lv === t.lv && x.pres > t.pres).length < 5 ? 1 : 0;
  for (const h of S.hist.slice(0, 2)) if (h.team === S.me && h.lv === t.lv) n += (h.rank <= (t.lv === 2 ? 5 : 25) ? 1 : 0) + (h.title || gamesOf(h).filter(g => /^P/.test(g.p || '') && g.us > g.them).length > (t.lv === 2 ? 1 : 0) ? 1 : 0); return Math.min(3, n);
}
// The n other schools on a recruit's list and how much he likes them. own: only schools of your own size. The better he is, the better they are. Minor schools are never on the list of a major.
function foes(S, stars, n, own) {
  const t = me(S), near = (a, z) => a.map(x => [Math.abs(draw(x) - PULL[stars] - 4) + rnd(S) * z, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), all = S.teams.filter(x => x.id !== S.me && (t.lv || x.lv < 2));
  const big = t.lv ? all.filter(x => bigger(S, x.id)) : [], up = big.length > 0 && !(own && t.lv === 2 && !door(S)) && rnd(S) * 100 < REACH[t.lv].odds[door(S)][stars - 1], k = up ? n > 2 ? 2 + ri(S, 0, 1) : 1 : 0, B = near(big, 12).slice(0, k);
  return { up: up ? 1 : undefined, l: [...B, ...near(all.filter(x => !big.includes(x)), t.lv ? 10 : 24).slice(0, n - k)].map((x, i) => [x.id, ri(S, 14, 38) + (i < k ? t.lv === 2 ? 28 : 20 : 0)]) };
}
function mkBoard(S) {
  const mine = brand(me(S)), dm = draw(me(S)), lv = me(S).lv; S.board = []; const all = S.teams.filter(t => t.id !== S.me), sts = [...new Set(S.teams.map(t => t.st).filter(Boolean))];
  const pos = shuffle(S, [...POS, ...POS, 'WR', 'OL', 'DL', 'LB', 'DB', 'QB']);
  for (let i = 0; i < 24; i++) {
    const stars = Math.min(lv === 2 ? 4 : 5, starFor(S, me(S)) + (S.on.camp && i >= 17 && i < 20 ? 1 : 0)), pot = norm(S, potOf(stars) + (stars > 3 ? clamp((mine - 92) * .24, 0, 2.2) : 0), 4.5), w = shuffle(S, Object.keys(WANTS)), pl = mkPlayer(S, pos[i], pot, 1), near = chance(S, .3) ? 1 : 0;
    const fo = foes(S, stars, 4);
    const tops = fo.l.sort((a, b) => b[1] - a[1]), hs = sts.length ? near && me(S).st ? me(S).st : pick(S, sts.filter(x => x !== me(S).st)) : '';
    S.board.push({ ...pl, up: fo.up, stars, w: w.slice(0, 2), db: chance(S, .4) ? w[2] : '', i: Math.round(clamp(30 + (dm - PULL[stars]) * .9 + near * 5 + pipeOf(S, pos[i]) + norm(S, 0, 6), 3, 60)), tops, ri: tops[0][1], rv: tops[0][0], sc: S.on.scout ? 1 : 0, cm: decDay(S, stars), pw: 0, tch: 0, off: 0, vis: 0, st: 'open', near, hs });
  }
  S.hours = hoursOf(S); S.rt = 0; lastJr(S); clsTo(S); if (me(S).lv && S.year > 1 && S.tenure > 1 && door(S) > (S.door || 0) && S.board.some(r => r.up)) say(S, 'Your winning is noticed: recruits who hear from bigger schools listen to you, too.'); S.door = door(S);
}
// The recruiting classes of the country. A class is worth the average of its best recruits by their stars, a little more when there are more of them, and one more player never makes it worse. S.cls.s: the stars of the players the other schools have signed so far this season, one digit each, in the order of S.teams. z: the luck of this year.
// Everybody ends with 2 to 5, as many as a roster of 12 has room for, and they come one by one until signing day. How good they are goes by the school's name, its record at that moment and a bit of luck. The recruits of your own board who chose another school count there and take one of its places.
const CPT = [0, 1, 2, 4, 7, 11], ptsOf = l => { let a = 0; return l.reduce((m, n, i) => Math.max(m, (a += CPT[n]) / (i + 1.7)), 0) + a * .05; }, mineOf = S => S.board.filter(r => r.st === 'signed').map(r => r.stars).sort((a, b) => b - a), classPts = S => ptsOf(mineOf(S));
function clsTo(S) {
  if (!S.cls || S.cls.y !== S.year || S.cls.s.length !== S.teams.length) S.cls = { y: S.year, z: S.seed, s: S.teams.map(() => '') }; const c = S.cls, rt = S.phase === 'sign' ? 99 : S.rt || 0, lost = {}; for (const r of S.board) if (r.st === 'lost') lost[r.rv] = (lost[r.rv] || 0) + 1;
  for (const t of S.teams) if (t.id !== S.me) {
    const h = k => wxh(c.z, c.y, t.id, k), n = 2 + Math.floor(h(1) * 3.4); let due = 0; for (let k = 0; k < n; k++) { const u = h(20 + k); if (rt === 99 || u < .7 && 2 + Math.floor(u / .7 * 15) <= rt) due++; }
    while (c.s[t.id].length < due && c.s[t.id].length + (lost[t.id] || 0) < n) { const o = oddsAt({ lv: t.lv, pres: clamp(t.pres + clamp((t.w - t.l) * .7, -5, 5) + (h(2) - .5) * 9, 35, 97) }); let x = h(40 + c.s[t.id].length) * 100, s = 0; while (s < 4 && (x -= o[s]) >= 0) s++; if (s && h(60 + c.s[t.id].length) < (t.lv ? .33 : .2)) s--; c.s[t.id] += s + 1; }
  }
}
// Every class, the best one first: { id, s: stars, best first, p: points }.
function classTable(S) {
  clsTo(S); const lost = {}; for (const r of S.board) if (r.st === 'lost') (lost[r.rv] = lost[r.rv] || []).push(r.stars);
  return S.teams.map(t => { const s = t.id === S.me ? mineOf(S) : [...S.cls.s[t.id]].map(Number).concat(lost[t.id] || []).sort((a, b) => b - a); return { id: t.id, s, p: ptsOf(s) }; }).sort((a, b) => b.p - a.p || (b.s[0] || 0) - (a.s[0] || 0) || S.teams[b.id].pres - S.teams[a.id].pres || a.id - b.id);
}
// Where your class stands: n in the country, c in the conference, l at your level.
function classAt(S) { const L = classTable(S), t = me(S), at = f => L.filter(x => f(S.teams[x.id])).findIndex(x => x.id === S.me) + 1; return { L, n: at(() => 1), c: at(x => x.conf === t.conf), l: at(x => x.lv === t.lv), top: Math.min(10, Math.ceil(S.teams.filter(x => x.lv === t.lv).length * .15)) }; }
// The place in the country. sm: a minor school asks for its place among the minor schools.
const classRank = (S, sm) => { const c = classAt(S); return sm && me(S).lv === 2 ? c.l : c.n; };
// On signing day the place goes into the season's record, [country, conference, school], and one of the ten best classes of your level pays two credits. Whoever took the job after the season has no class of his own yet.
function classDone(S) {
  const h = S.hist[0], c = classAt(S), lv = ['major conference', 'mid-major', 'minor'][me(S).lv]; if (!h || !S.tenure || h.team !== S.me || h.cr || !mineOf(S).length) return; h.cr = [c.n, c.c, S.me]; if (c.l > c.top) return; h.crp = 2; S.cc += 2; say(S, `Your class is number ${c.l} of all ${lv} schools: +2 coaching credits.`);
}
// Decision date in weeks; 99 is signing day. Blue-chip players wait longer.
function decDay(S, stars) { const x = rnd(S) + (stars > 3 ? .12 : 0); return x < .18 ? ri(S, 3, 6) : x < .48 ? ri(S, 7, 10) : x < .66 ? ri(S, 11, 13) : 99; }
// Position pipeline: players you sent to the pros in the last three years make recruits at that position listen sooner.
const drafted = (S, pos, n = 3) => S.hist.slice(0, n).filter(h => h.team === S.me).flatMap(h => h.draft).filter(d => d.pos === pos).length;
const pipeOf = (S, pos) => Math.min(12, drafted(S, pos) * 4) + (S.on.pipe && drafted(S, pos, 1) ? 10 : 0);
// What scouting shows about a recruit's ceiling compared with the stars.
const gem = r => { const d = r.pot - potOf(r.stars); return d > 4 ? 'HIDDEN GEM' : d < -4.5 ? 'BUST RISK' : ''; };
// Dealbreaker: this recruit stops at 70 interest until that part of your program improves.
const blocked = (S, r) => hears(S, r) || !!r.db && fit(S, r, r.db) < .34;
// Adds interest and keeps that promise: a stuck recruit never climbs past 70, and never drops because of it.
const warm = (S, r, n) => { r.i = blocked(S, r) ? Math.max(r.i, Math.min(70, r.i + n)) : r.i + n; };
const lead = r => { r.tops.sort((a, b) => b[1] - a[1]); r.ri = Math.round(r.tops[0][1]); r.rv = r.tops[0][0]; };
// Lists shrink during the season: top 5, then top 3, then two finalists.
function trim(S, r, n) { lead(r); const out = r.tops.slice(n - 1).map(t => t[0]); if (out.length) r.had = (r.had || []).concat(out); r.tops = r.tops.slice(0, n - 1); } // had: who fell off the list, for the hats on signing day
// Your chance if they decided right now.
function pickPc(S, r) { if (!r.off || spots(S) <= 0) return 0; const w = x => Math.exp(x / 9), a = w(r.i); return clamp(a / (a + r.tops.reduce((s, t) => s + w(t[1]), 0)), .01, hears(S, r) ? REACH[me(S).lv].top[door(S)] : .97); }
function commit(S, r) {
  if (chance(S, pickPc(S, r))) { sign(S, r); return 1; } const w = r.tops.map(t => Math.exp(t[1] / 9)); let x = rnd(S) * w.reduce((a, b) => a + b, 0), k = 0; while (k < w.length - 1 && (x -= w[k]) > 0) k++;
  r.st = 'lost'; r.rv = r.tops[k][0]; r.ri = Math.round(r.tops[k][1]); if (r.off || r.i > 45) say(S, `${r.stars}-star ${r.pos} ${r.n} picks ${S.teams[r.rv].n}.`); return 0;
}
function sign(S, r) { r.st = 'signed'; pay(S, 'rec', priceOf(r)); say(S, `${r.stars}-star ${r.pos} ${r.n} commits to you.`); }
// One week passes: rivals pitch too, lists shrink, and anyone whose date has come decides. Runs in the regular season and after every playoff round.
function recTick(S, won) {
  S.rt = (S.rt || 0) + 1; clsTo(S); const D = dif(S).riv, left = S.hours || 0; for (const r of S.board) if (r.st === 'open') {
    if (r.cm === undefined) r.cm = 99; if (r.vis && r.vw === S.rt - 1 && won) warm(S, r, 10); for (const t of r.tops) t[1] = Math.min(99, t[1] + (ri(S, 1, 5) + (r.off ? 0 : .5)) * D * (S.rt > 9 ? .3 : .8) * (t[1] > 80 ? .5 : 1)); lead(r); r.pw = 0;
    if (S.rt === 6) trim(S, r, 3); if (S.rt === 10) trim(S, r, 2); decide(S, r); if (r.st === 'open' && r.cm <= S.rt) commit(S, r);
  } swap5(S); S.hours = hoursOf(S); S.tut = []; newWeek(S, left);
}
// Names you leave alone move on: after each week up to five of them look elsewhere, the least interested first, and five others turn up at the same positions. Whoever you offered, visited, pitched, scouted or had on the phone stays, and a new name stays two weeks.
// It has its own random line, so the career's line stays where it was. In a season that was under way before this came, only those far from you count as left alone.
const SWAP = 5, SWAPTO = 10, idle = (S, r) => r.st === 'open' && !(r.gw > S.rt - 3) && !r.tch && !r.off && !r.vis && !r.nil && !r.prom && (r.tch === 0 || r.i < 40) && (!r.sc || !!S.on.scout) && !(r.x && (r.x.cl !== undefined || r.x.fr || r.x.jr || r.x.nw > S.rt - 2));
function swap5(S) {
  if (S.phase !== 'week' || S.rt > SWAPTO) return; const z = S.seed; S.seed = (z ^ Math.imul(S.year * 64 + S.rt, 0x9E3779B1)) | 0;
  try {
    const go = S.board.filter(r => idle(S, r)).map(r => [r, r.i - r.ri + ri(S, 0, 12)]).sort((a, b) => a[1] - b[1]).slice(0, SWAP).map(a => a[0]);
    for (const o of go) { const r = full(S, rough(S, o.pos, starOf1(S)), S.rt < 6 ? 4 : S.rt < 10 ? 2 : 1, S.rt); r.cm = r.cm < 90 ? Math.max(S.rt + 3, r.cm) : 99; r.tch = 0; r.x = { nw: S.rt }; S.board[S.board.indexOf(o)] = r; }
  } finally { S.seed = z; }
}
// The show on signing day: up to three recruits who waited until today and were really yours to win, the best one last. S.sdw: you have not seen it yet.
// It only tells what signDay() decided. to: the school he picks, no: the other one he had left, hats: every hat on the table from left to right.
function hatShow(S) {
  if (S.phase !== 'sign') return []; const ok = id => id !== S.me && !!S.teams[id];
  return (S.sd || []).map(x => [x, S.board.find(r => r.id === x.id)]).filter(([x, r]) => r && x.pc >= .1 && ok(x.rv)).sort((a, b) => b[1].stars - a[1].stars || b[1].ovr - a[1].ovr || a[1].id - b[1].id).slice(0, 3).reverse().map(([x, r]) => {
    let z = r.id * 7919 % 2147483647 || 1; const d = () => (z = z * 16807 % 2147483647) / 2147483647, few = (d(), d()), hats = [...new Set([S.me, x.rv, ...(r.tops || []).map(t => t[0]).filter(ok), ...(r.had || []).slice().reverse().filter(ok)])].slice(0, few < .15 ? 2 : few < .5 ? 3 : 4);
    for (let i = hats.length - 1; i > 0; i--) { const j = Math.floor(d() * (i + 1)); [hats[i], hats[j]] = [hats[j], hats[i]]; } return { r, ok: !!x.ok, pc: x.pc, to: x.ok ? S.me : x.rv, no: x.ok ? x.rv : S.me, hats };
  });
}
// Signing day: everyone still undecided puts on a hat. The list is kept so the screen can show it.
function signDay(S) {
  if (S.phase === 'sign') return; S.phase = 'sign'; for (const o of S.pout) if (!o.d) keep(S, o.id, false); S.sd = []; for (const r of S.board.filter(r => r.st === 'open').sort((a, b) => b.off - a.off || b.stars - a.stars || b.i - a.i)) { const pc = pickPc(S, r), ok = commit(S, r); if (r.off || r.i > 45) S.sd.push({ id: r.id, ok, rv: r.rv, pc }); }
  const g = S.goals.find(x => x.k === 'class'); if (g && !g.done && S.tenure && S.board.some(r => r.st === 'signed' && r.stars >= g.n)) { g.done = 1; S.cc += g.cc; say(S, `Goal met on signing day: ${g.t}.`); } classDone(S); press(S, 'sign'); if (hatShow(S).length) S.sdw = 1; else delete S.sdw;
}
const hoursOf = S => 4 + skHours(S) + (me(S).pres >= 80 ? 1 : 0) + (S.on.hrs || 0) + (S.on.asst || 0);
function fit(S, r, w) {
  const t = me(S), dep = S.roster.filter(p => p.pos === r.pos && p.yr < 4).length;
  return { play: dep < NEED[r.pos] ? 1 : dep < most(r.pos) ? .75 : dep === most(r.pos) ? .5 : 0, win: clamp((t.w - t.l + 2) / 6, 0, 1), school: clamp(fx(S, 'acad') / 3 + (teamGpa(S) - 2.3) / 2, 0, 1), gear: clamp(fx(S, 'train') / 3 + t.pres / 250, 0, 1), pros: clamp(S.legends.filter(l => l.rd < 4).length / 5 + t.pres / 220, 0, 1), home: r.near ? 1 : .15 }[w];
}
// Money held for offers that are still out: recruits, and portal bids while the portal is open.
const reserved = S => S.board.filter(r => r.off && r.st === 'open').reduce((a, r) => a + priceOf(r), 0) + (S.phase === 'portal' ? S.pin.reduce((a, p) => a + (p.off && !p.st8 ? bidCost(p, p.off) : 0), 0) : 0);
const spots = S => CAP - S.roster.filter(p => p.yr < 4 || p.rs).length - S.board.filter(r => r.st === 'signed').length;
const nilOf = r => r.stars > 3 ? 6 : r.stars > 1 ? 4 : 2;
// Chance to flip a recruit who already picked another school. One try per recruit each week, before the season ends.
const flipPc = (S, r) => clamp(.04 + r.i / 260 + (r.off ? .04 : 0) + (pull(S, r) - .5) * .16 - (dif(S).riv - 1) * .2, .03, .45) * (hears(S, r) ? REACH[me(S).lv].top[door(S)] : 1);
function flip(S, r) {
  if (r.fw === S.rt) return 'You already tried this week'; if (far(S, r)) return 'Not now. He only listens to bigger schools'; if (S.hours < 2) return 'A flip takes 2 hours'; if (COST[r.stars] > S.fund - reserved(S)) return 'Not enough in the scholarship fund'; if (spots(S) <= 0) return 'No roster spot next season';
  S.hours -= 2; r.fw = S.rt; if (!chance(S, flipPc(S, r))) { r.i = Math.min(100, r.i + 5); return `${r.n} is sticking with ${S.teams[r.rv].n} for now.`; }
  if (r.x) r.x.pr = 0; r.st = 'signed'; r.i = 100; pay(S, 'rec', COST[r.stars]); say(S, `You flipped ${r.stars}-star ${r.pos} ${r.n} from ${S.teams[r.rv].n}!`); return '';
}
function recruit(S, id, act) {
  const r = S.board.find(x => x.id === id); if (r && r.st === 'lost' && act === 'flip') return flip(S, r); if (!r || r.st !== 'open') return 'Already decided';
  if (!r.off && /^(nil|prom|offer)/.test(act) && far(S, r)) return 'Not now. He only listens to bigger schools'; const i0 = r.i; if (r.i >= 70 && /^(nil|prom|pitch|visit)/.test(act) && blocked(S, r)) return hears(S, r) ? 'Stuck at 70: bigger schools are calling, too' : r.db === 'home' ? 'Stuck at 70: you are too far from home' : 'Stuck at 70 until their must-have improves'; if (r.i >= 100 && /^(nil|prom|pitch|visit)/.test(act)) return r.off ? 'No roster spot next season' : 'They are ready to sign. Make the offer';
  if (act === 'nil') { const c = nilOf(r); if ((r.nil || 0) > 1) return 'Two deals is the limit'; if (S.fund - reserved(S) < c) return 'Not enough in the scholarship fund'; pay(S, 'nil', c); r.nil = (r.nil || 0) + 1; r.i += Math.round((r.nil > 1 ? 6 : 11) * pull(S, r)); if (r.i > 70 && blocked(S, r)) r.i = 70; decide(S, r); return ''; }
  if (act === 'prom') { if (r.prom) return 'Already promised'; r.prom = 1; r.i += Math.round((r.w.includes('play') ? 14 : 8) * pull(S, r)); if (r.i > 70 && blocked(S, r)) r.i = 70; decide(S, r); return ''; }
  const need = act === 'visit' ? 2 : act === 'offer' ? 0 : 1; if (S.hours < need) return 'No recruiting hours left this week';
  if (act === 'offer') { if (r.off) { r.off = 0; if (r.x) r.x.pr = 0; r.i = Math.max(0, r.i - 14); return ''; } if (priceOf(r) > S.fund - reserved(S)) return 'Not enough in the scholarship fund'; if (spots(S) <= 0) return 'No roster spot next season'; r.off = 1; r.i += Math.round(10 * pull(S, r)); }
  if (act === 'scout') { if (r.sc) return 'Already scouted'; r.sc = 1; }
  if (act.startsWith('pitch')) { if ((r.pw || 0) > 1) return 'They have heard enough this week'; r.pw = (r.pw || 0) + 1; const w = r.w[+act[5]]; const f = fit(S, r, w); r.i += Math.max(1, Math.round((2.5 + f * 6.5 + rnd(S) * 2.5) * pull(S, r) * skEar(S))); }
  if (act === 'visit') { if (r.vis) return 'Visit already used'; const g = myGame(S); if (!['post', 'portal'].includes(S.phase) && (!g || g.h !== S.me)) return 'Visits need a home game this week'; r.vis = 1; r.i += Math.round(13 * pull(S, r) * skEar(S)); r.vw = S.rt || 0; }
  if (r.i > 70 && blocked(S, r)) { r.i = Math.max(70, i0); } S.hours -= need; r.tch = 1; decide(S, r); return '';
}
// The most useful next step with one recruit, and a week of recruiting done for you. It never spends NIL money or makes promises.
const homeWk = S => { const g = myGame(S); return ['post', 'portal'].includes(S.phase) || !!g && g.h === S.me; };
function bestMove(S, r) {
  if (r.st !== 'open' || far(S, r)) return ''; if (!r.off) return spots(S) > 0 && priceOf(r) <= S.fund - reserved(S) ? 'offer' : ''; if (r.i >= 100 || r.i >= 70 && blocked(S, r)) return '';
  if (!r.vis && S.hours > 1 && homeWk(S)) return 'visit'; return (r.pw || 0) < 2 && S.hours > 0 ? fit(S, r, r.w[0]) >= fit(S, r, r.w[1]) ? 'pitch0' : 'pitch1' : '';
}
// Who is worth the time: better players, positions you are short at, and races you can still win.
const worth = (S, r) => (hears(S, r) ? -20 : 0) + (r.off ? 18 : 0) + r.stars * 10 + r.i - r.ri * .7 + (fit(S, r, 'play') + (S.board.some(q => q.st === 'signed' && q.pos === r.pos) ? -1 : 0)) * 8;
const targets = S => { const out = S.board.filter(r => r.off && r.st === 'open').length; return S.board.filter(r => r.st === 'open' && bestMove(S, r) && (r.off || out <= spots(S))).sort((a, b) => worth(S, b) - worth(S, a)); };
const canRec = S => ['pre', 'week', 'post', 'portal'].includes(S.phase) && S.hours > 0 && targets(S).length > 0;
function autoRec(S) { const h = S.hours, who = []; for (let n = 0; n < 40 && S.hours > 0; n++) { const r = targets(S)[0]; if (!r || recruit(S, r.id, bestMove(S, r))) break; if (!who.includes(r.n)) who.push(r.n); } autoWeek(S, who); return { h: h - S.hours, who }; }
function decide(S, r) {
  if (r.st !== 'open') return; r.i = Math.min(r.i, 100);
  if (r.i >= 100 && r.off && spots(S) > 0 && !hears(S, r)) sign(S, r);
}

/* ---------- this week: calls, Friday nights, the booster dinner, the search and next year's class ---------- */
// S.tw keeps it all and is made the first time somebody looks, so a career saved in the middle of a season has it at once. It has a random line of its own (S.tw.seed), so the career's line stays where it was.
// y, me: the season and the school. rt: the week. c: the calls. f: the game you watched. d, dw, dn: dinners this season, the week and the money of the last one. n, fd: players found, the last one. jr: next year's class. kn: calls this season.
const WK = { fri: 2, din: 2, seek: 3, dins: 5, seeks: 6, jrs: 8, from: 3, top: 65, call: 6 }, recPh = S => ['pre', 'week', 'post', 'portal'].includes(S.phase);
const side = (S, f) => { const z = S.seed; S.seed = S.tw.seed; try { return f(); } finally { S.tw.seed = S.seed; S.seed = z; } };
function week(S) {
  if (!recPh(S)) return null; let t = S.tw; const rt = S.rt || 0; if (!t || t.y !== S.year || t.me !== S.me) t = S.tw = { y: S.year, me: S.me, rt: -1, seed: (S.seed ^ Math.imul(S.year * 64 + S.me + 1, 0x85EBCA6B)) | 0, c: [], f: null, d: 0, dw: -1, dn: 0, n: 0, fd: null, jr: null, kn: [] };
  if (t.rt !== rt) { t.rt = rt; t.f = null; side(S, () => mkCalls(S)); } if (!t.jr && jrOn(S)) side(S, () => mkJr(S)); return t;
}
// One hour you did not use goes with you into the next week.
const newWeek = (S, left) => { S.hours += Math.min(1, left); };
// An offer keeps its price when the player gets another star later.
const priceOf = r => r.x && r.x.pr || COST[r.stars];
// A new recruit from the same odds as the board, first without the other schools (rough), then with them (full). n: how many other schools, up: how much interest they already have.
function rough(S, pos, stars) {
  const t = me(S), sts = [...new Set(S.teams.map(x => x.st).filter(Boolean))], w = shuffle(S, Object.keys(WANTS)), near = chance(S, .3) ? 1 : 0, pot = norm(S, potOf(stars) + (stars > 3 ? clamp((brand(t) - 92) * .24, 0, 2.2) : 0), 4.5);
  return { ...mkPlayer(S, pos, pot, 1), stars, w: w.slice(0, 2), db: chance(S, .4) ? w[2] : '', i: Math.round(clamp(30 + (draw(t) - PULL[stars]) * .9 + near * 5 + pipeOf(S, pos) + norm(S, 0, 6), 3, 60)), near, hs: sts.length ? near && t.st ? t.st : pick(S, sts.filter(x => x !== t.st)) : '' };
}
function full(S, r, n, up, own) {
  const fo = foes(S, r.stars, n, own || r.x && r.x.jr);
  Object.assign(r, { up: fo.up, tops: fo.l.map(t => [t[0], t[1] + up]), sc: S.on.scout ? 1 : 0, cm: decDay(S, r.stars), pw: 0, off: 0, vis: 0, st: 'open' }); lead(r); return r;
}
const starOf1 = S => Math.min(me(S).lv === 2 ? 4 : 5, starFor(S, me(S)));

// Next year's class: players one year younger that you can get to know from week 4 on. Everybody you talked to is on next year's board, on top of the usual ones and with the interest you built. The others go their own way.
const jrOn = S => S.phase === 'week' && S.week >= WK.from || S.phase === 'post' || S.phase === 'portal';
function mkJr(S) { const t = S.tw; t.jr = []; for (const pos of shuffle(S, POS.slice()).slice(0, WK.jrs)) t.jr.push({ ...rough(S, pos, starOf1(S)), tk: -1, k: 0 }); }
const canKnow = (S, j) => j.tk !== (S.rt || 0) && j.i < WK.top;
function know(S, id) {
  const t = week(S), j = t && t.jr && t.jr.find(x => x.id === id); if (!j) return 'Not this year'; if (j.tk === t.rt) return 'You already talked this week'; if (j.i >= WK.top) return 'They know you well. The rest comes next year'; if (S.hours < 1) return 'No recruiting hours left this week';
  S.hours--; j.tk = t.rt; j.k++; j.i = Math.min(WK.top, j.i + Math.max(2, Math.round((5 + Math.max(fit(S, j, j.w[0]), fit(S, j, j.w[1])) * 3) * pull(S, j)))); return '';
}
function lastJr(S) {
  const t = S.tw; if (!t) return; if (t.jr && t.me === S.me && t.y === S.year - 1) side(S, () => { for (const { tk, k, ...j } of t.jr) if (k) S.board.push(full(S, { ...j, from: S.year, x: { jr: 1 } }, 4, 0)); }); S.tw = null;
}

// The search: one more recruit for the board, at a position you choose. The scouts found him first, so he is scouted, fewer schools know him and he likes you a little more.
function seek(S, pos) {
  const t = week(S); if (!t || !POS.includes(pos)) return 'Not this year'; if (t.n >= WK.seeks) return 'The scouts have been everywhere this year'; if (S.hours < WK.seek) return `A search takes ${WK.seek} hours`;
  S.hours -= WK.seek; t.n++; const rt = t.rt, r = side(S, () => { const r = full(S, rough(S, pos, starOf1(S)), rt < 6 ? 3 : rt < 10 ? 2 : 1, Math.round(Math.min(rt, 9) * 1.5), 1); r.cm = rt < 10 && chance(S, .4) ? Math.min(13, rt + ri(S, 3, 6)) : 99; return r; });
  r.sc = r.tch = 1; r.i = Math.min(65, r.i + 8); r.x = { nw: rt }; S.board.push(r); t.fd = { id: r.id, rt }; say(S, `Your scouts found ${r.stars}-star ${r.pos} ${r.n}.`); return '';
}

// The booster dinner: hours for scholarship money, once a week and five times a season. It pays more in a full stadium and after a win, a little less every time, and never past the limit of the fund.
const lastG = S => S.tenure && me(S).w + me(S).l && S.last && S.last.us !== undefined ? S.last : null;
function dinnerPay(S) { const t = week(S), g = lastG(S); return t ? Math.max(0, Math.min(capOf(S) - S.fund, Math.max(1, Math.round((2 + S.fans / 25 + (g && g.win ? 1 : 0)) * [1, .85, .7, .6, .5][Math.min(4, t.d)])))) : 0; }
function dinner(S) {
  const t = week(S); if (!t || S.phase === 'portal') return 'The boosters are away until next season'; if (t.dw === t.rt) return 'One dinner a week'; if (t.d >= WK.dins) return 'The boosters need a rest until next year'; const n = dinnerPay(S); if (n < 1) return 'The fund is full'; if (S.hours < WK.din) return `A dinner takes ${WK.din} hours`;
  S.hours -= WK.din; earn(S, 'donor', n); t.d++; t.dw = t.rt; t.dn = n; t.dk = side(S, () => ri(S, 0, 9)); return '';
}

// Friday night: you watch one recruit's high-school game. They notice, you see what scouting shows, and now and then a big night or a bad one moves the stars by one, once a season for each recruit. Mostly it is the truth coming out: a player better than his stars rises, one who is not falls.
function mvPc(S, r) { const d = r.pot - potOf(r.stars), x = r.x || {}; return x.mv ? [0, 0] : [r.stars >= (me(S).lv === 2 ? 4 : 5) ? 0 : clamp(.2 + d / 50, .04, .4), r.stars < 2 ? 0 : clamp(.03 - d / 60, .01, .12)]; }
// The new stars are the scouts catching up, so half of the step is real: the ceiling and the rating move with it.
function starTo(S, r, n) {
  const x = r.x = r.x || {}, d = potOf(n) - potOf(r.stars), top = r.pot; if (r.off) x.pr = Math.min(priceOf(r), COST[n]); r.pot = Math.min(98, soft(r.pot + d * .5)); r.ovr = Math.min(r.pot, soft(r.ovr + (r.pot - top) * .8)); x.mv = n > r.stars ? 1 : -1;
  if (n > r.stars) for (const t of r.tops) t[1] = Math.min(99, t[1] + 4); r.stars = n; lead(r); say(S, x.mv > 0 ? `Big night: ${r.pos} ${r.n} is now a ${n}-star.` : `Rough night: ${r.pos} ${r.n} drops to ${n} star${n > 1 ? 's' : ''}.`);
}
// The numbers of the night. q: how good it was, 0 for a normal one.
function hsLine(S, pos, q) {
  const v = (m, k, s, lo = 0) => Math.max(lo, Math.round(m + k * q + norm(S, 0, s))), td = { QB: [2, 1, .7], RB: [1.3, .9, .6], WR: [.9, .7, .5], TE: [.6, .5, .5] }[pos], t = td ? v(...td) : 0, s = n => n === 1 ? '' : 'S'; let l;
  if (pos === 'QB') { const a = ri(S, 17, 30), c = clamp(Math.round(a * (.6 + q * .08)), 4, a - 1); l = `${c} of ${a}, ${Math.max(t * 6, Math.round(c * (12 + q * 1.6)))} yards, ${t} TD, ${v(.7, -.5, .6)} INT`; }
  else if (pos === 'RB') { const a = ri(S, 13, 24); l = `${a} carries, ${Math.max(9 + t * 3, Math.round(a * (5.6 + q * 1.5)))} yards, ${t} TD`; }
  else if (pos === 'WR' || pos === 'TE') { const c = Math.max(t, v(pos === 'WR' ? 5 : 4, 1.7, 1, 1)); l = `${c} catch${c === 1 ? '' : 'es'}, ${Math.max(6 + t * 4, Math.round(c * (13 + q * 2)))} yards, ${t} TD`; }
  else if (pos === 'OL') { const p = v(4, 2, 1), k = v(.6, -.5, .5); l = `${p} pancake block${s(p)}, ${k} sack${s(k)} allowed`; }
  else if (pos === 'DL' || pos === 'LB') { const k = v(pos === 'DL' ? 1.4 : .9, .9, .6), a = v(pos === 'DL' ? 5 : 8, 1.8, 1.4, 1), b = v(.6, .4, .5); l = `${a} tackle${s(a)}, ${k} sack${s(k)}, ${b} forced fumble${s(b)}`; }
  else if (pos === 'DB') { const k = v(.8, .7, .5), a = v(5, .8, 1.3, 1), b = v(1.5, .8, .7); l = `${a} tackle${s(a)}, ${k} INT, ${b} pass${b === 1 ? '' : 'es'} broken up`; }
  else { const a = ri(S, 2, 4), m = clamp(Math.round(a * (.75 + q * .15)), 0, a); l = `${m} of ${a} field goals${m ? `, long ${clamp(v(38, 5, 4), 22, 57)}` : ''}`; }
  const win = chance(S, clamp(.55 + q * .13, .1, .92)), us = Math.max(win ? 10 : 0, t * 7 + 7 * ri(S, win ? 1 : 0, win ? 3 : 1) + pick(S, [0, 0, 3])), them = win ? Math.max(0, us - pick(S, [3, 7, 10, 14, 21])) : us + pick(S, [1, 3, 7, 10, 14]); return { l, us, them };
}
function friday(S, id) {
  const t = week(S), r = S.board.find(x => x.id === id); if (!t || S.phase === 'portal') return 'The high school season is over'; if (t.f) return 'One game a week'; if (!r || r.st !== 'open') return 'Already decided'; if (S.hours < WK.fri) return `A Friday night takes ${WK.fri} hours`;
  S.hours -= WK.fri; const x = r.x = r.x || {}, i0 = Math.round(r.i), sc = r.sc, s0 = r.stars; x.fr = (x.fr || 0) + 1; r.sc = 1;
  const g = Math.max(2, Math.round((x.fr > 1 ? r.off ? 5 : 3 : r.off ? 9 : 6) * pull(S, r))), o = side(S, () => { const [a, b] = mvPc(S, r), z = rnd(S), mv = z < a ? 1 : z < a + b ? -1 : 0, q = mv ? mv * 2.2 : clamp(norm(S, (r.pot - potOf(r.stars)) / 12, .8), -1.4, 1.4); if (mv) starTo(S, r, r.stars + mv); return { ...hsLine(S, r.pos, q), q: Math.round(q * 10) / 10, k: ri(S, 0, 99) }; });
  warm(S, r, g); r.i = Math.min(100, r.i); t.f = { id, ...o, sc, s0, s1: r.stars, i: [i0, Math.round(r.i)] }; decide(S, r); return '';
}

// Phone calls: one to three recruits a week ask you something, and the answer is in what the game shows about them, about your team and about your week.
const TOPIC = {
  play: ['You can play in your first season here.', 'There is an open spot, and a jersey for it.', 'The best player starts. Age does not matter.'], win: ['We are here to win, every single week.', 'Big games. The kind people talk about for years.', 'You will play for titles.'],
  school: ['You leave here with a real degree.', 'Our tutors work as hard as our coaches.', 'You get help with every class, all four years.'], gear: ['Wait until you see our weight room.', 'A new gym, hot tubs, and a cook who knows your name.', 'The best training staff you will ever have.'],
  pros: ['We get players ready for the pros.', 'Pro scouts know our parking lot by heart.', 'We work on your Sundays too.'], home: ['Your family can come to every home game.', 'You can be home for Sunday dinner.', 'You stay close to your people.']
}, POSN = { QB: 'quarterback', RB: 'running back', WR: 'receiver', TE: 'tight end', OL: 'lineman', DL: 'defensive lineman', LB: 'linebacker', DB: 'defensive back', K: 'kicker' };
// The best thing to talk about with this recruit, against two others. Their must-have is worth a little too.
function topics(S, r, z) {
  const w = r.w.filter(k => k !== 'home' || r.near).sort((a, b) => fit(S, r, b) - fit(S, r, a))[0], no = Object.keys(TOPIC).filter(k => !r.w.includes(k) && k !== r.db), a = Math.floor(z(1) * no.length), b = no[(a + 1 + Math.floor(z(2) * (no.length - 1))) % no.length], say = (k, n) => TOPIC[k][Math.floor(z(n) * 3)], db = r.db && (r.db !== 'home' || r.near);
  return [say(w, 3), say(db ? r.db : no[a], 4), say(b, 5), `They want: ${WANTS[w].toLowerCase()}.`, db ? 1 : 0];
}
const about = q => [() => 1, (S, r, z) => [typeof q === 'string' ? q : q(S, r), ...topics(S, r, z)], 1], rivN = (S, r) => S.teams[r.rv].n, recW = S => { const t = me(S); return [t.w, t.l]; }, backAt = (S, pos) => S.roster.filter(p => p.pos === pos && p.yr < 4).length, prosOf = S => S.legends.filter(l => l.t === S.me && l.rd).length;
const nextHome = S => { for (let w = S.week + 1; w < wkN(S); w++) if (homeAt(S, w)) return w + 1; return 0; }, inSeason = S => S.phase === 'pre' || S.phase === 'week', lost = S => { const g = lastG(S); return g && !g.win ? g.them - g.us : 0; }, won = S => { const g = lastG(S); return g && g.win ? g.us - g.them : 0; }, cares = (r, k) => r.w.includes(k) || r.db === k;
// Each one: when it can come up, then [what they say, the right answer, a fair one, a poor one, the reason]. A 1 or 0 at the end of the list is what the fair one is worth. The number after it is how rarely it comes up.
const CALLS = {
  gran: about('My grandma wants one good reason to trust you with me. What do I tell her?'), list: about('I made a list of schools with good points. Yours is still empty. What goes on top?'), same: about('Every coach tells me the same three things. Tell me something I care about.'), essay: about('I have to write 200 words about my future. Help me with the first line?'),
  taco: about('I am in line for tacos and I have one minute. Why your school?'), bus: about('You are on speaker and my whole team is on the bus. Tell them why I should pick you!'), bro: about('My little brother asks why you keep calling. What is the answer?'), money: [(S, r) => r.stars > 2, (S, r, z) => { const t = topics(S, r, z); return [`${rivN(S, r)} says they have more money than you. What do you have?`, t[0], 'We have money too.', t[2], t[3]]; }],
  snaps: [() => 1, (S, r) => { const n = backAt(S, r.pos), k = n - most(r.pos), p = POSN[r.pos], why = `${n} ${r.pos}${n === 1 ? '' : 's'} coming back, ${most(r.pos)} start${most(r.pos) === 1 ? 's' : ''}.`, A = ['Nobody. That spot is open for you.', 'There is a starter, but you can beat him.', 'We are full. You would learn first, then play.']; return [`I am a ${p}. Be straight with me. Who is in front of me?`, ...(k < 0 ? [A[0], A[1], A[2]] : k ? [A[2], A[1], A[0]] : [A[1], A[2], A[0]]), why]; }, 3],
  prom: [(S, r) => r.prom, () => ['My brother says coaches forget what they promise. What did you promise me?', 'Five starts. I wrote it down.', 'Something good, I am sure.', 'Did I promise something?', 'You promised 5 starts or more.'], 4],
  ask5: [(S, r) => !r.prom && cares(r, 'play'), (S, r) => fit(S, r, 'play') === 1 ? ['Can you promise me that I will play?', 'The spot is open. Work for it and it is yours.', 'Ask me again in August.', 'No. New players sit for a year.', `You need a ${POSN[r.pos]}.`] : ['Can you promise me that I will play?', 'I promise you a fair chance, and I keep my word.', 'Ask me again in August.', 'Sure, sure. Everybody plays.', `You already have a starter at ${r.pos}.`], 2],
  lost1: [S => lost(S) > 0 && lost(S) < 9, S => { const g = lastG(S); return [`I saw the game. ${g.us} to ${g.them}. What happened?`, 'One play. We are that close, and you would help.', 'I would rather not talk about it.', 'The referees, the wind and the bus.', `You lost by ${g.them - g.us}.`]; }, 3],
  lost2: [S => lost(S) > 8 && lost(S) < 20, S => { const g = lastG(S); return [`${g.us} to ${g.them}. My friends say your team is done. Is it?`, 'No. We made mistakes, and we know which ones.', 'Football is strange sometimes.', 'Your friends do not know football.', 'Be honest after a loss.']; }, 3],
  lost3: [S => lost(S) > 19, S => { const g = lastG(S); return [`${g.us} to ${g.them}. Ouch. Are you all right?`, 'They were better. On Monday we go back to work.', 'I have had better Saturdays.', 'It was closer than it looked.', `You lost by ${g.them - g.us}. They saw it.`]; }, 3],
  won1: [S => won(S) > 0 && won(S) < 8, S => { const g = lastG(S); return [`${g.us} to ${g.them}! I chewed through a whole pen. Is it always like that?`, 'No, but in the close ones you want the ball.', 'Bring two pens next time.', 'I was never worried. Not once.', `You won by ${g.us - g.them}. It was close.`]; }, 2],
  won2: [S => won(S) > 20, S => { const g = lastG(S); return [`${g.us} to ${g.them}! My mom felt sorry for the other team.`, 'Your mom is kind. We shook every hand after it.', 'I felt a little sorry too. A little.', 'We should have scored a hundred.', 'Win big, stay kind.']; }, 2],
  losing: [S => { const [w, l] = recW(S); return w + l > 2 && l > w; }, S => { const [w, l] = recW(S); return [`You are ${w}-${l}. Why would I pick a team that loses?`, 'Fair question. Come and be the reason it changes.', 'The bus rides are great.', 'The record does not matter.', `You are ${w}-${l}.`]; }, 2],
  hot: [S => { const [w, l] = recW(S); return w - l > 2; }, S => { const [w, l] = recW(S); return [`${w}-${l}! Did you know you would be this good?`, 'I hoped so. The players did the work.', 'Yes. Coaches know everything.', 'It is all me, really.', 'Players like coaches who share the credit.']; }, 2],
  rank: [S => S.week > 1 && rankOf(S, S.me) <= 25, S => { const n = rankOf(S, S.me); return [`You are number ${n}! My friends do not believe that you call me.`, 'Put them on. I will say hello.', 'Send them this number.', n > 1 ? `Number ${n} is an insult. We should be first.` : 'Tell them they are too slow for us anyway.', `Be proud of number ${n}.`]; }, 2],
  five: [S => S.board.filter(r => r.off && r.st === 'open').length > 1, (S, r) => { const n = S.board.filter(r => r.off && r.st === 'open').length; return r.off ? [`${rivN(S, r)} says you send offers to everybody. How many are out?`, `${n}. And one of them is yours.`, 'Not that many.', `Only yours. Nobody else.`, `You have ${n} offers out.`] : [`${rivN(S, r)} says you send offers to everybody. How many are out?`, `${n}. I would like to send you one too.`, 'Not that many.', 'None. We never send offers.', `You have ${n} offers out.`]; }, 2],
  bad: [() => 1, (S, r) => [`${rivN(S, r)} says your team smells like old socks.`, 'They are a good school. We want you more.', 'Only on Saturdays, after the game.', 'They smell worse.', 'Never talk another school down.'], 2],
  mail: [(S, r) => !r.off, (S, r) => priceOf(r) <= S.fund - reserved(S) && spots(S) > 0 ? ['Everybody sent me an offer. Did yours get lost in the mail?', 'No. You are on my list, and there is money left.', 'Look under the couch.', 'Yes! Blame the mail.', 'You made no offer yet.'] : ['Everybody sent me an offer. Did yours get lost in the mail?', 'No. I am out of money today, and I will not lie about it.', 'Look under the couch.', 'Yes! Blame the mail.', 'You made no offer yet.'], 3],
  fridge: [(S, r) => r.off, () => ['Mom put your offer on the fridge. Is it real?', 'As real as the fridge. The money is set aside for you.', 'Is it a big fridge?', 'Most of it.', 'Your offer is out, and the money is held.'], 2],
  dbwin: [(S, r) => r.db === 'win' && blocked(S, r) && recW(S)[1] > 0, S => { const [w, l] = recW(S); return [`I said I only join a winner. You are ${w}-${l}.`, 'I know. I will show you on the field, not on the phone.', 'Records are a little boring.', 'We lose on purpose. It is a plan.', `You are ${w}-${l}.`]; }, 4],
  dbgear: [(S, r) => r.db === 'gear' && blocked(S, r), () => ["My cousin's garage has more weights than your gym.", 'Fair. The gym is next on my list of things to build.', 'Can your cousin lend us some?', 'Weights are overrated.', 'They must have good facilities.'], 4],
  dbschl: [(S, r) => r.db === 'school' && blocked(S, r), () => ["Dad looked up your team's grades. He made a noise.", 'He is right. Tutors come first now.', 'What kind of noise?', 'Grades do not score touchdowns.', 'They must have good academics.'], 4],
  dbplay: [(S, r) => r.db === 'play' && blocked(S, r), (S, r) => ['I want to play right away, and your team is full at my position.', 'True today. When a spot opens, you hear it first.', 'Full is a big word.', 'Then play something else.', `${backAt(S, r.pos)} ${r.pos} coming back, ${most(r.pos)} start${most(r.pos) === 1 ? 's' : ''}.`], 4],
  dbpros: [(S, r) => r.db === 'pros' && blocked(S, r), () => ['I looked for your players in the pros. It was quick.', 'True. I want to change that, and you can be the first.', 'You looked? I like that.', 'The pros are not that great.', 'They must have a path to the pros.'], 4],
  dbhome: [(S, r) => r.db === 'home' && blocked(S, r), () => ['It is a long drive to you. Mom counts the miles.', 'It is far, and I will not pretend it is not.', 'Does she like road trips?', 'She will get used to it.', 'They want to stay close to home.'], 4],
  far: [(S, r) => !r.near && !!r.hs && r.db !== 'home', (S, r) => ['I looked at the map. You are a long way from my home.', 'It is. You will not be alone, and we help with the trip.', 'Do you like airplanes?', 'Maps lie. It is around the corner.', `Home is far away, in ${r.hs}.`], 2],
  near: [(S, r) => r.near, () => ['I can see your stadium from my roof. Almost.', 'Then your whole street can come on Saturdays.', 'What are you doing on the roof?', 'Time to move far away from home, right?', 'They live close to you.'], 3],
  gradeC: [(S, r) => r.sc && r.gpa < 2.6, () => ['I got a C in algebra. Do you still want me?', 'Yes. We have tutors, and we will use them.', 'I got one too, long ago.', 'Nobody needs algebra.', 'Grades keep players on the field here.'], 3],
  gradeA: [(S, r) => r.sc && r.gpa >= 3.2, () => ['I made the honor roll. Nobody ever asks about it.', 'I am asking. What is your favorite class?', 'My fridge has room for the report card.', 'Sure, but how fast do you run?', 'Good grades are worth a question.'], 3],
  ocean: [(S, r) => cares(r, 'school'), () => ['What if I want to study the ocean?', 'Then we find you the right teacher, and a boat.', 'We have a swimming pool.', 'You will not have time for that.', 'They want good academics.'], 3],
  pros: [(S, r) => cares(r, 'pros'), S => prosOf(S) ? ['Did any of your players make it to the pros?', `Yes, ${prosOf(S)} of them, and I will show you how.`, 'I think so. Maybe.', 'We only think about college here.', `You sent ${prosOf(S)} to the pros.`] : ['Did any of your players make it to the pros?', 'Not yet. I want you to be the first.', 'Ask me again in April.', 'Dozens! I lost count.', 'You have not sent anybody yet.'], 3],
  cakes: [(S, r) => r.vis, () => ['I still think about my visit. Those pancakes!', 'The cook asks about you. Come back any time.', 'Everybody talks about the pancakes.', 'Which visit was that?', 'They visited you this year.'], 3],
  seat3: [(S, r) => !r.vis && inSeason(S), S => homeAt(S, S.week) ? ['I have never seen your stadium full. When is the next chance?', 'This Saturday. I will save you a seat.', 'Soon. Some day.', 'Not this week. We are on the road.', 'You play at home this week.'] : nextHome(S) ? ['I have never seen your stadium full. When is the next chance?', `Week ${nextHome(S)}. I will save you a seat.`, 'Soon. Some day.', 'This Saturday! Bring a friend.', `Your next home game is in week ${nextHome(S)}.`] : ['I have never seen your stadium full. When is the next chance?', 'We are done at home this year. Come and see the campus.', 'Soon. Some day.', 'This Saturday! Bring a friend.', 'No home games are left.'], 3],
  soon: [(S, r) => r.cm < 90 && r.cm - (S.rt || 0) < 3, () => ['I decide soon. I have not slept much.', 'Take your time. We want you either way.', 'Try warm milk.', 'Decide tonight, or the offer is gone.', 'The decision is close. No pressure.'], 4],
  hat: [(S, r) => r.off && r.cm > 90, () => ['I need hats for signing day. One hat, or three?', 'One. Ours is already in the mail.', 'Three. It makes better television.', 'No hats. You have to earn a hat.', 'They decide on signing day.'], 2],
  burger: [(S, r) => r.nil, () => ['Your NIL deal has me smiling at a burger. Is that a job?', 'It is. Read the contract first, then smile.', 'Do they need a coach too?', 'Players do not eat burgers.', 'You got them an NIL deal.'], 4],
  kick: [(S, r) => r.pos === 'K', () => ['Everybody forgets to call the kicker.', 'I did not. A lot of games end with you.', 'Do you punt too?', 'What position was that again?', 'They are a kicker.'], 4],
  ints: [(S, r) => r.pos === 'QB', () => ['If I throw three interceptions in my first game, is it over?', 'No. We teach quarterbacks. Everybody has a bad day.', 'Throw two. Two is fine.', 'Yes. Then the next one plays.', 'They are a young quarterback.'], 3],
  nick: [(S, r) => ['OL', 'DL'].includes(r.pos), () => ['The school paper calls me The Refrigerator. Is that good?', 'Own it. Nobody pushes a refrigerator around.', 'Ask them for a cooler one.', 'It is not a real nickname.', 'They are a big one.'], 3],
  food: [(S, r) => ['OL', 'DL', 'LB'].includes(r.pos), () => ['What do you feed people there? I eat a lot.', 'Four meals a day, and nobody counts.', 'How much is a lot?', 'Mostly salad.', 'They are a big one.'], 2],
  drop: [(S, r) => ['RB', 'WR', 'TE'].includes(r.pos), () => ['I dropped the ball at the goal line. The whole town saw it.', 'It happens to everybody. The next one is yours.', 'I once dropped a wedding cake.', 'That does not happen here.', 'Be kind after a mistake.'], 2],
  open: [(S, r) => ['WR', 'TE'].includes(r.pos), () => ['I was open all night and nobody threw it to me.', 'Keep running the routes. The ball will find you.', 'Did you wave?', 'Then stop running until they do.', 'Hard work gets noticed.'], 2],
  picked: [(S, r) => ['DB', 'LB'].includes(r.pos), () => ['They threw at me all night. Is that bad?', 'No. You got more practice than anybody.', 'Did you catch any?', 'Yes. They think you are the weak one.', 'Be kind after a hard night.'], 2],
  oc: [(S, r) => S.oc && ['QB', 'RB', 'WR', 'TE', 'OL'].includes(r.pos), S => { const A = { air: 'We throw it, short and deep.', ground: 'We run it, again and again.', west: 'Quick, short passes.' }, o = Object.keys(A).filter(k => k !== S.oc.k); return ['What kind of offense do you run?', A[S.oc.k], A[o[0]], A[o[1]], `Your coordinator runs the ${OCS[S.oc.k].n}.`, 0]; }, 4],
  dc: [(S, r) => S.dc && DCSET.includes(r.pos), S => { const A = { press: 'We send everybody at the quarterback.', wall: 'We build a wall. Nobody runs on us.', zone: 'We sit back, read the pass and jump on it.' }, o = Object.keys(A).filter(k => k !== S.dc.k); return ['What kind of defense do you play?', A[S.dc.k], A[o[0]], A[o[1]], `Your coordinator runs the ${DCS[S.dc.k].n}.`, 0]; }, 4],
  move: [(S, r) => r.pos !== 'K' && r.pos !== 'QB', (S, r) => [`${rivN(S, r)} wants me to change position. And you?`, `You are a ${POSN[r.pos]}. That is why I called.`, 'What would you like to play?', 'You play wherever I need you.', `They are a ${POSN[r.pos]}.`], 2],
  left: [S => spots(S) > 0, S => { const n = spots(S); return ['How many places do you have left?', `${n}. I would like to give you one.`, 'Enough for now.', n > 2 ? 'Only one! Hurry!' : `${n + 5}. No hurry at all.`, `${n} spot${n === 1 ? '' : 's'} left for next season.`]; }, 2],
  same2: [(S, r) => S.board.some(q => q.st === 'signed' && q.pos === r.pos), (S, r) => [`I heard you already signed a ${POSN[r.pos]}.`, 'I did. Good teams have two, and the best one plays.', 'Are you scared of a race?', 'Who told you that? It is not true.', `You signed a ${r.pos} this year.`], 4],
  ankle: [() => 1, () => ['I sprained my ankle on Friday. It is fine. Are you still calling?', 'Of course. How do you feel?', 'How many weeks?', 'Call me when you can run again.', 'Ask about the person first.'], 1.5],
  lead: [(S, r) => r.sc && r.tr === 'Leader', () => ['Our captain got hurt, and now everybody looks at me.', 'Talk to them. They are already listening.', 'That is a lot of eyes.', 'Not your problem. Look after yourself.', 'They are a leader.'], 4],
  work: [(S, r) => r.sc && r.tr === 'Workhorse', () => ['I am at the gym at five. The janitor calls me sir now.', 'I love it. Save something for Friday.', 'Is he hiring?', 'Five is late. Try four.', 'They work very hard already.'], 4],
  loyal: [(S, r) => r.sc && r.tr === 'Loyal', () => ['I want to finish the season with my old team. Is that a problem?', 'No. That is why I want you.', 'It depends on the team.', 'Yes. We need you now.', 'They are loyal.'], 4],
  clutch: [(S, r) => r.sc && r.tr === 'Clutch', () => ['Two minutes left, down four, and I was having fun. Is that weird?', 'No. We give the ball to people like that.', 'A little weird.', 'Yes. You should be scared.', 'They are good at the end of games.'], 4],
  party: [(S, r) => r.sc && r.tr === 'Partier', () => ['There is a party on Thursday and a game on Friday. What do you think?', 'Play first. The party on Saturday is better.', 'Is there cake?', 'Go! Sleep is for old people.', 'They like a party a little too much.'], 4],
  book: [(S, r) => r.sc && r.tr === 'Scholar', () => ['The chess club has its final on a game day. Can I do both?', 'Tell me the time. We will find a way.', 'Do you open with the pawn?', 'Chess is not a sport.', 'They are a scholar.'], 4],
  fresh: [S => S.tenure < 2, S => ['You are new there. How do I know that you will stay?', 'I came to build this with players like you.', 'My boxes are not even open yet.', 'You never know in this job.', 'It is your first year at this school.'], 2],
  uncle: [S => !!S.seat, () => ['My uncle says you will lose your job. Is that true?', 'We have to win, and I plan to. It is fair to ask.', 'Does he know something I do not?', 'Your uncle should watch another sport.', 'You are on the hot seat.'], 5],
  bye: [S => S.phase === 'week' && !myGame(S), () => ['No game for you this week? What do coaches do on a free weekend?', 'Watch you. What time do you play?', 'Laundry. A lot of laundry.', 'Nothing that concerns you.', 'You have a bye this week.'], 5],
  flag: [S => S.phase === 'week' && S.week === wkN(S) - 1 && !!S.teams[S.rival], S => [`Rivalry week! My barber has a ${S.teams[S.rival].n} flag.`, 'Tip him well, and wear our hat on Sunday.', 'Is it a good haircut?', 'Take the flag down when he is not looking.', 'Respect the rival, then beat them.'], 5],
  nerves: [S => S.phase === 'post' && !!S.po && (S.po.in || !!S.po.bowl) && !!postGame(S), () => ['You have a big game coming. Are you nervous?', 'A little. That is how you know it matters.', 'Ask me after it.', 'Never. We cannot lose.', 'It is the postseason.'], 4],
  row3: [() => 1, (S, r) => r.x && r.x.fr ? ['Did anybody from your school ever see me play?', 'I did. Third row, with a cold hot dog.', 'Somebody did, I think.', 'No. Do you have it on video?', 'You watched them on a Friday night.'] : ['Did anybody from your school ever see me play?', r.sc ? 'Our scout did. I owe you a Friday night myself.' : 'Not yet. I owe you a Friday night.', 'Is there a video?', 'I saw every game. All of them.', 'You have not been to a game yet.'], 2],
  loud: [() => 1, S => S.fans > 65 ? ['Is your stadium loud?', 'So loud that I need tea on Sundays.', 'Louder than a library.', 'No. It is very quiet here.', `Your stands are ${S.fans}% full.`] : S.fans < 40 ? ['Is your stadium loud?', 'Not yet. Win some games with us and it will be.', 'Louder than a library.', 'It is the loudest in the world.', `Your stands are only ${S.fans}% full.`] : ['Is your stadium loud?', 'On good days, yes. We are filling it up.', 'Louder than a library.', 'It is the loudest in the world.', `Your stands are ${S.fans}% full.`], 2],
  mom: [() => 1, () => ['Mom wants to talk to you. She has a list of questions.', 'Put her on. I have all evening.', 'How long is the list?', 'Tell her I am in a meeting.', 'Always talk to mom.'], 1.5],
  dog: [() => 1, (S, r) => [`My dog barks every time ${rivN(S, r)} calls.`, 'Smart dog. Bring him to a game.', 'What does he do when I call?', 'Put the dog outside.', 'Be nice to the dog.'], 1.5]
}, DCSET = ['DL', 'LB', 'DB'], ORD3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const callFor = (S, id) => S.board.find(r => r.id === id && r.st === 'open');
// Picks what this recruit calls about: something true right now that has not come up this season, or else the one that came up longest ago.
function situation(S, r, not = []) {
  const kn = S.tw.kn, ks = Object.keys(CALLS).filter(k => !not.includes(k) && CALLS[k][0](S, r)), fresh = ks.filter(k => !kn.includes(k)), l = fresh.length ? fresh : ks.sort((a, b) => kn.lastIndexOf(a) - kn.lastIndexOf(b)).slice(0, 3); let x = rnd(S) * l.reduce((a, k) => a + (CALLS[k][2] || 2), 0), i = 0; while (i < l.length - 1 && (x -= CALLS[l[i]][2] || 2) > 0) i++; return l[i];
}
function mkCalls(S) {
  const t = S.tw, hot = S.board.filter(r => r.st === 'open' && r.i < 100 && !(r.i >= 70 && blocked(S, r))), near = hot.filter(r => r.off || r.i >= 45), pool = near.length ? near : hot.filter(r => r.i > 25), score = pool.map(r => [r, (r.off ? 30 : 0) + r.i * .3 + r.stars * 5 + rnd(S) * 40 - (r.x && r.x.cl === t.rt - 1 ? 45 : 0)]).sort((a, b) => b[1] - a[1]);
  t.c = []; const n = Math.min(near.length ? 1 + (chance(S, .65) ? 1 : 0) + (chance(S, .35) ? 1 : 0) : 1, score.length); for (const [r] of score.slice(0, n)) { const k = situation(S, r, t.c.map(c => c.k)); (r.x = r.x || {}).cl = t.rt; t.c.push({ id: r.id, k, s: ri(S, 0, 5999) }); t.kn.push(k); }
}
// This week's calls. One that is no longer true (the offer is gone, a player was cut) turns into another one, and a recruit who has decided does not wait on the line.
function calls(S) {
  const t = week(S); if (!t) return []; t.c = t.c.filter(c => c.a !== undefined || callFor(S, c.id)); for (const c of t.c) if (c.a === undefined && !(CALLS[c.k] && CALLS[c.k][0](S, callFor(S, c.id)))) { c.k = side(S, () => situation(S, callFor(S, c.id), t.c.map(x => x.k))); t.kn.push(c.k); } return t.c;
}
// What they say and the three answers in the order shown, each with what it is worth: 2 right, 1 fair, 0 poor.
function callText(S, c) {
  if (c.a !== undefined) return { t: c.t, o: c.o, tip: c.tip }; const r = callFor(S, c.id), [t, a, b, p, tip, mid = 1] = CALLS[c.k][1](S, r, n => wxh(c.s, n)), o = [[a, 2], [b, mid], [p, 0]]; return { t, o: ORD3[c.s % 6].map(i => o[i]), tip };
}
function reply(S, i, j) {
  const c = calls(S)[i]; if (!c) return 'Nobody is on the line'; if (c.a !== undefined) return 'You already answered'; const r = callFor(S, c.id), v = callText(S, c), g = v.o[j] && v.o[j][1], i0 = Math.round(r.i); if (g === undefined) return '';
  if (g) warm(S, r, g > 1 ? Math.max(2, Math.round(WK.call * pull(S, r))) : 1); else r.i = Math.max(0, r.i - 3); r.i = Math.min(100, r.i); Object.assign(c, { a: j, g, t: v.t, o: v.o, tip: v.tip, i: [i0, Math.round(r.i)] }); decide(S, r); return '';
}
// What is still waiting this week. call: calls to answer. The others are 1 when you have the hours and the chance. any: something to do with hours.
function todo(S) {
  const t = week(S); if (!t) return { call: 0, fri: 0, din: 0, seek: 0, jr: 0, any: 0 }; const h = S.hours, p = S.phase !== 'portal', fri = +(p && !t.f && h >= WK.fri && S.board.some(r => r.st === 'open')), din = +(p && t.dw !== t.rt && t.d < WK.dins && h >= WK.din && dinnerPay(S) > 0), sk = +(t.n < WK.seeks && h >= WK.seek), jr = h > 0 && t.jr ? t.jr.filter(j => canKnow(S, j)).length : 0;
  return { call: calls(S).filter(c => c.a === undefined).length, fri, din, seek: sk, jr, any: +(fri || din || sk || jr > 0) };
}
// RECRUIT FOR ME, once every visit and pitch is made: a Friday night for a player with an offer, a dinner when money is short, and the rest for next year's class. It never spends money and never picks up the phone.
function autoWeek(S, who) {
  for (let n = 0; n < 12 && S.hours > 0; n++) {
    const t = todo(S), f = t.fri && S.board.filter(r => r.st === 'open' && r.off && r.i < 100 && !(r.i >= 70 && blocked(S, r))).sort((a, b) => worth(S, b) - worth(S, a))[0]; if (f && !friday(S, f.id)) { if (!who.includes(f.n)) who.push(f.n); continue; }
    if (t.din && dinnerPay(S) > 1 && S.fund - reserved(S) < 16 && !dinner(S)) { if (canRec(S)) { who.push(...autoRec(S).who.filter(n => !who.includes(n))); return; } continue; } const j = t.jr && S.tw.jr.filter(j => canKnow(S, j)).sort((a, b) => b.stars - a.stars || b.i - a.i)[0]; if (!j || know(S, j.id)) break; who.push(j.n);
  }
}
const canAuto = S => canRec(S) || recPh(S) && S.hours > 0 && (t => t.jr > 0 || t.fri > 0 && S.board.some(r => r.st === 'open' && r.off && r.i < 100 && !(r.i >= 70 && blocked(S, r))) || t.din > 0 && dinnerPay(S) > 1 && S.fund - reserved(S) < 16)(todo(S));

/* ---------- grades, practice, tutoring ---------- */
const teamGpa = S => S.roster.reduce((a, p) => a + p.gpa, 0) / Math.max(1, S.roster.length);
// Grades move with every game, playoffs and bowls too, so tutors work as long as there is a week to come.
const gradeWk = S => ['pre', 'week'].includes(S.phase) || S.phase === 'post' && !!postGame(S);
const tutorsOf = S => 2 + Math.floor(fx(S, 'acad') + .01);
// Without a game there is time for class: everybody's grades go up, a little less after hard practice.
const BYEGPA = { hard: .12, mid: .15, study: .24 };
function gpaDelta(S, p, bye) {
  let d = (bye ? BYEGPA : { hard: -.13, mid: -.07, study: .09 })[S.practice] + fx(S, 'acad') * .012 + (p.tr === 'Scholar' ? .04 : p.tr === 'Partier' ? -.04 : 0);
  if (p.sus || p.inj || p.rs) d += .1; return d + SKV.g * skills(S).t;
}
const risk = (S, p) => { const n = p.gpa + gpaDelta(S, p, offWk(S, S.week)) + (S.tut || []).includes(p.id) * .25; return p.sus ? 'out' : n < GPA_MIN ? 'next' : n < GPA_MIN + .2 ? 'soon' : ''; };
function tutor(S, id) { S.tut = S.tut || []; const i = S.tut.indexOf(id); if (i >= 0) S.tut.splice(i, 1); else if (S.tut.length < tutorsOf(S)) S.tut.push(id); else return 'All tutor sessions are booked this week'; return ''; }
// Condition, 0 to 100, and 100 when it was never set. A game costs about 12, more for whoever carries the ball a lot, for a quarterback who gets hit and late in a season, less with stamina.
// A week gives back part of what is missing, a week on the bench nearly half, a bye most of it. Under 70 a player loses a point for every 10 missing and gets hurt a little more often.
const cdOf = p => p.cd === undefined ? 100 : p.cd, worn = p => p.cd < 70 ? (70 - p.cd) / 10 : 0;
function cdWeek(S, p, g, on) {
  let c = cdOf(p); if (!g) c += (100 - c) * .75; else if (!on) c += (100 - c) * .45;
  else { const b = g.bx && g.bx[p.id] || {}, w = g.qw && g.qw[p.id]; c -= p.pos === 'K' ? 2 : (11 + (((b.ra || 0) + (b.cr || 0)) * .6 + (w ? w.h : 0) * .5) / GL(S) + ((p.gp || 0) + (p.pg || 0)) * .35) * clamp(1.5 - aval(p, 'Stamina', 60) / 140, .75, 1.2); c = Math.max(20, c); c += (100 - c) * .18; }
  if (c >= 99.5) delete p.cd; else p.cd = Math.round(c * 10) / 10;
}
// A meeting: what credits do for one player. mor: morale, cd: condition, lvl: an XP level with its upgrade, gpa: grades. perkNo says why not, or ''.
const PERK = { mor: 15, gpa: .25 }, perkCost = (S, p, k) => ({ mor: 2, cd: Math.ceil((100 - cdOf(p)) / 8) + (p.nick ? 1 : 0), lvl: 4 + 3 * xlOf(p), gpa: 2 })[k];
// How many more upgrades a player has room for.
const upRoom = (S, p) => ATT[p.pos].reduce((a, _, i) => a + Math.ceil(Math.max(0, room(S, p, i) - .05) / STEP), 0);
const perkNo = (S, p, k) => k === 'mor' && p.mor >= 99.5 || k === 'cd' && cdOf(p) >= 99.5 && !p.nick || k === 'gpa' && !p.sus && p.gpa >= 3.95 ? 'Full' : k === 'cd' && p.inj ? `Out ${weeks(p.inj)}: rest heals` : k === 'gpa' && p.sus ? 'Suspended: a tutor helps' : k === 'lvl' && upRoom(S, p) <= (p.up || 0) ? 'Every skill reaches its ceiling' : S.cc < perkCost(S, p, k) ? 'Not enough credits' : '';
function perk(S, id, k) {
  const p = P(S, id); if (!p) return 'That player is gone'; const no = perkNo(S, p, k); if (no) return no; S.cc -= perkCost(S, p, k);
  if (k === 'mor') p.mor = Math.min(100, p.mor + PERK.mor); else if (k === 'cd') { delete p.cd; p.nick = 0; } else if (k === 'gpa') p.gpa = Math.min(4, p.gpa + PERK.gpa); else { p.xl = xlOf(p) + 1; p.up = (p.up || 0) + 1; }
  setMine(S); return '';
}
// Credits bring a suspended player back at once: make-up exams for the grades, an appeal for a broken rule (p.sus 2). Each one in a season costs 1 more than the last, up to 6.
const appealCost = S => Math.min(6, 3 + (S.app && S.app.y === S.year ? S.app.n : 0));
function appeal(S, id) {
  const p = P(S, id), c = appealCost(S); if (!p || !p.sus || !gradeWk(S)) return 'There is no game left to play'; if (p.rs) return 'A redshirt does not play this season'; if (S.cc < c) return `This takes ${c} credits. You have ${S.cc}`;
  S.cc -= c; S.app = { y: S.year, n: (S.app && S.app.y === S.year ? S.app.n : 0) + 1 }; const g = p.sus < 2 || p.gpa < GPA_BACK; p.sus = 0; p.gpa = Math.max(p.gpa, GPA_BACK); setMine(S); say(S, `${p.pos} ${p.n} ${g ? 'passed the make-up exams' : 'won the appeal'}${p.inj ? '' : ' and can play'}.`); return '';
}
// Redshirts: a player who was in 4 or fewer regular-season games can keep the year. Postseason games do not count, and it works once per player.
const RSMAX = 4, rsOk = p => !p.rs && !p.rsUsed && (p.gp || 0) <= RSMAX;
const gpNow = (S, p) => (p.gp || 0) + (S.g && (S.g.pl || []).includes(p.id) ? 1 : 0); // the game you are in counts
const canRs = (S, p) => !['pre', 'week'].includes(S.phase) ? 'Redshirts are set during the season' : p.rs ? '' : p.rsUsed ? 'Redshirt already used' : gpNow(S, p) > RSMAX ? `Too late: played ${gpNow(S, p)} games (${RSMAX} is the limit)` : '';
function redshirt(S, id) { const p = P(S, id), why = canRs(S, p); if (why) return why; if (p.rs && S.phase !== 'pre') return 'Locked in for the season'; if (!p.rs && p.yr > 3 && spots(S) <= 0) return 'No roster spot next season'; p.rs = p.rs ? 0 : 1; setMine(S); return ''; }

/* ---------- events: one before every game and one after it, each with a cause ---------- */
// w: 1 only before a game, 2 only after one, 3 only in a week off, none any time. The fourth part of an answer is what it costs: f thousand from the fund, c credits.
const evM = (S, n) => S.roster.forEach(p => p.mor += n), evG = (S, n) => S.roster.forEach(p => p.gpa += n), evX = (S, n) => S.roster.forEach(p => addXp(S, p, n)), evAll = S => S.roster.slice(0, 1);
const evN = S => S.phase === 'post' ? postGame(S) : myGame(S), evL = S => S.last || { us: 0, them: 0 }, evO = S => (S.teams[evL(S).opp] || { n: 'them' }).n, evD = S => evL(S).us - evL(S).them, evF = (S, n) => { S.fund = Math.max(S.fund, Math.min(capOf(S), S.fund + n)); };
const evT = S => { const g = evN(S); return g ? S.teams[g.h === S.me ? g.a : g.h] : null; }, evR = S => !!(evL(S).big && evL(S).big.k === 'riv'), evFree = S => S.roster.filter(p => !p.inj && !p.sus), evOn = S => { const l = Object.values(starters(S)).flat(); return evFree(S).filter(p => l.includes(p)); };
const EV = {
  party: { c: S => S.roster.filter(p => p.gpa < 2.5), t: p => `${p.n} (${p.gpa.toFixed(2)} GPA) was out late before an exam.`, o: [['Extra study hall', '+0.15 GPA, -4 morale', (S, p) => { p.gpa += .15; p.mor -= 4; }], ['Let it go', '-0.08 GPA, +3 morale', (S, p) => { p.gpa -= .08; p.mor += 3; }]] },
  dean: { c: S => S.roster.filter(p => p.gpa > 3.3), t: p => `${p.n} made the dean's list.`, o: [['Praise it publicly', '+5 morale, team +0.02 GPA', (S, p) => { p.mor += 5; evG(S, .02); }], ['Reward with a film session', '+45 XP', (S, p) => { addXp(S, p, 45); }]] },
  bench: { c: S => S.roster.filter(p => p.yr > 1 && p.yr < 4 && !p.prom && !p.rs && !p.inj && !p.sus && !isStarter(S, p) && (p.gp || 0) * 2 < me(S).w + me(S).l && (p.gp || 0) + S.sched.slice(S.week).filter((_, i) => myGame(S, S.week + i)).length > 4), t: p => `${p.n} asks where they stand. They have been behind the starters all season.`, o: [['Tell them the truth', '-4 morale, +40 XP', (S, p) => { p.mor -= 4; addXp(S, p, 40); }], ['Promise a bigger role', '+8 morale now. Under 5 games played: -25 and may transfer', (S, p) => { p.mor += 8; p.prom = 1; }]] },
  booster: { team: 1, c: S => me(S).w >= 3 && S.fund <= capOf(S) - 6 ? S.roster.slice(0, 1) : [], t: () => 'Winning has a booster on the phone, chequebook open.', o: [['Take it for scholarships', '+$6k fund', S => evF(S, 6)], ['Steer it to the program', '+2 credits', S => { S.cc += 2; }]] },
  skid: { team: 1, c: S => me(S).l >= 3 ? S.roster.slice(0, 1) : [], t: () => 'The team is flat after the losses. The captains want to talk.', o: [['Players-only meeting', '+2 team morale', S => evM(S, 2)], ['Full-pads practice', '+15 XP for everyone, -2 morale', S => { evX(S, 15); evM(S, -2); }]] },
  hosp: { c: S => topOpen(S) ? S.roster.filter(p => p.mor > 65) : [], t: p => `${p.n} organized a visit to the children's hospital.`, o: [['Bring the whole team', '+2 team morale', S => evM(S, 2)], ['Bring a recruit along', '+5 interest with your top open target', S => { const r = topOpen(S); if (r) { warm(S, r, 5); decide(S, r); } }]] },
  breakout: { w: 1, c: S => S.roster.filter(p => p.yr <= 2 && p.pot - p.ovr > 7 && !p.rs && !p.inj), t: p => `${p.n} has been the best player in practice all week.`, o: [['Give extra reps', '+60 XP, -0.06 GPA', (S, p) => { addXp(S, p, 60); p.gpa -= .06; }], ['Keep the routine', '+0.06 GPA, +2 morale', (S, p) => { p.gpa += .06; p.mor += 2; }]] },
  sore: { w: 1, c: S => S.practice === 'hard' && myGame(S) ? S.roster.filter(p => isStarter(S, p) && !p.inj) : [], t: p => `${p.n} is sore after hard practices.`, o: [['Rest this week', 'Out 1 game, +4 morale', (S, p) => { missOne(S, p); p.mor += 4; }], ['Tape it up', 'Plays; 15% chance of a 3-week injury', (S, p) => { if (chance(S, .15)) { p.inj = 3; return `${p.n} is hurt for 3 weeks`; } return `${p.n} is good to go`; }]] },
  rivalwk: { w: 1, c: S => S.week === wkN(S) - 1 && S.teams[S.rival] ? S.roster.filter(p => isStarter(S, p)) : [], t: (p, S) => `${p.n} told a reporter your team will "run ${S.teams[S.rival].n} off the field."`, o: [['Back your player', '+3 team morale', S => evM(S, 3)], ['Make them apologize', '+0.12 GPA, -4 morale', (S, p) => { p.gpa += .12; p.mor -= 4; }]] },
  podcast: { c: S => S.roster.filter(p => p.ovr > me(S).pres + 3), t: p => `${p.n} wants to start a podcast with two teammates.`, o: [['Sounds fun', '+5 morale, -0.06 GPA', (S, p) => { p.mor += 5; p.gpa -= .06; }], ['After the season', '+30 XP, -3 morale', (S, p) => { addXp(S, p, 30); p.mor -= 3; }]] },
  major: { c: S => S.roster.filter(p => p.gpa < 2.9 && p.yr > 1), t: p => `${p.n} is failing chemistry and wants to change majors.`, o: [['Change majors', '+0.20 GPA, -3 morale', (S, p) => { p.gpa += .2; p.mor -= 3; }], ['Stick it out', '50%: +60 XP, otherwise -0.10 GPA', (S, p) => { if (chance(S, .5)) { addXp(S, p, 60); return 'It clicked. 60 XP earned'; } p.gpa -= .1; return 'That did not work. GPA down 0.10'; }]] },
  family: { w: 1, c: S => S.fund - reserved(S) < 2 ? [] : S.roster.filter(p => p.yr === 1 && !p.inj && !p.sus), t: p => `${p.n} is homesick and asks for a weekend at home.`, o: [['Go see your family', '+10 morale, misses 1 game', (S, p) => { p.mor += 10; missOne(S, p); }], ['Bring them to campus', '-$2k fund, +6 morale', (S, p) => { S.fund = Math.max(0, S.fund - 2); p.mor += 6; }, { f: 2 }]] },
  fans: { w: 1, team: 1, c: S => me(S).w >= 4 && me(S).l <= 1 ? S.roster.slice(0, 1) : [], t: () => 'Students are camping outside the stadium for tickets.', o: [['Buy them pizza', '-1 credit, +4 team morale', S => { S.cc = Math.max(0, S.cc - 1); evM(S, 4); }, { c: 1 }], ['Open practice to them', '+5 fans, -10 XP for everyone', S => { S.fans += 5; S.roster.forEach(p => { p.xp = Math.max(0, (p.xp || 0) - 10); }); }]] },
  flipd: { c: S => topCommit(S) && S.fund - reserved(S) >= 2 ? S.roster.filter(p => p.yr > 1) : [], t: (p, S) => { const r = topCommit(S); return `${p.n} hears that ${S.teams[r.rv].n} is calling your ${r.stars}-star commit, ${r.pos} ${r.n}.`; }, o: [['Add $2k to the deal', '-$2k fund, the commit stays', S => { pay(S, 'nil', 2); topCommit(S).safe = 1; }, { f: 2 }], ['Trust them', '85% stay. If they leave you get the scholarship money back', S => { const r = topCommit(S); r.safe = 1; if (!chance(S, .85)) { r.st = 'lost'; S.fund += priceOf(r); S.led.rec -= priceOf(r); say(S, `${r.stars}-star ${r.pos} ${r.n} flips to ${S.teams[r.rv].n}.`); return `${r.n} flips to ${S.teams[r.rv].n}`; } return `${r.n} is staying with you`; }]] },
  poach: { c: S => S.fund - reserved(S) < 2 ? [] : S.roster.filter(p => p.ovr > me(S).pres + 6 && p.yr < 4 && p.tr !== 'Loyal'), t: p => `A bigger school has been talking to ${p.n}.`, o: [['Match with $2k of support', '-$2k fund, +8 morale', (S, p) => { S.fund -= 2; p.mor += 8; }, { f: 2 }], ['Sell the vision', '50%: +6 morale, otherwise -5', (S, p) => { const y = chance(S, .5); p.mor += y ? 6 : -5; return y ? `${p.n} is all in` : `${p.n} was not convinced`; }]] },
  viral: { c: S => S.roster.filter(p => p.mor > 55), t: p => `A clip of ${p.n} dancing at practice has two million views.`, o: [['Post more of them', '+5 fans, -0.06 GPA', (S, p) => { S.fans += 5; p.gpa -= .06; }], ['Back to work', '+40 XP, -3 morale', (S, p) => { addXp(S, p, 40); p.mor -= 3; }]] },
  mic: { w: 1, c: S => S.roster.filter(p => isStarter(S, p) && p.ovr > me(S).pres - 2), t: p => `A TV crew wants ${p.n} to wear a microphone this week.`, o: [['Turn it on', '70%: +7 fans, otherwise -2 team morale', S => { if (chance(S, .7)) { S.fans += 7; return 'Great television. +7 fans'; } evM(S, -2); return 'Something private went on air. Team morale down 2'; }], ['No cameras', '+0.04 team GPA', S => evG(S, .04)]] },
  essay: { c: S => S.roster.filter(p => p.gpa < 2.7 && !p.sus), t: p => `A classmate offers to write a term paper for ${p.n}.`, o: [['Report it', '+0.10 GPA, -4 morale', (S, p) => { p.gpa += .1; p.mor -= 4; }], ['Say nothing', '60%: +0.20 GPA, otherwise -0.25', (S, p) => { const y = chance(S, .6); p.gpa += y ? .2 : -.25; return y ? 'Nobody noticed. GPA up 0.20' : 'The professor noticed. GPA down 0.25'; }]] },
  mascot: { w: 1, c: S => S.week > 2 && myGame(S) ? S.roster.filter(p => p.yr < 4 && !p.inj && !p.sus) : [], t: p => `Another school's mascot costume is in ${p.n}'s dorm room.`, o: [['Send it back', '+2 team morale', S => evM(S, 2)], ['Wear it on Saturday', '+5 fans. 20%: misses 1 game', (S, p) => { S.fans += 5; if (chance(S, .2)) { p.sus = 2; return `${p.n} was caught and is suspended for 1 game`; } return 'The student section loved it'; }]] },
  unis: { team: 1, c: S => S.cc >= 2 ? S.roster.slice(0, 1) : [], t: () => 'The equipment staff has a design for blackout uniforms.', o: [['Order them', '-2 credits, +8 fans, +3 team morale', S => { S.cc -= 2; S.fans += 8; evM(S, 3); }, { c: 2 }], ['Keep the classics', '+2 fans', S => { S.fans += 2; }]] },
  alum: { team: 1, c: S => S.legends.some(l => l.t === S.me && l.nfl) ? S.roster.slice(0, 1) : [], t: (p, S) => { const l = S.legends.find(l => l.t === S.me && l.nfl); return `${l.n} of the ${l.nfl} is back on campus for a day.`; }, o: [['Run a practice', '+20 XP for everyone', S => evX(S, 20)], ['Speak to the team', '+3 team morale, +2 fans', S => { evM(S, 3); S.fans += 2; }]] },
  kid: { c: S => S.roster.filter(p => isStarter(S, p)), t: p => `A young fan has waited three hours to meet ${p.n}.`, o: [['Give a tour', '+3 fans, -0.04 GPA', (S, p) => { S.fans += 3; p.gpa -= .04; }], ['Sign and get to film', '+30 XP, +2 morale', (S, p) => { addXp(S, p, 30); p.mor += 2; }]] },
  lift: { c: S => S.roster.filter(p => p.xp !== undefined && p.yr < 4 && !p.rs && !p.inj), t: p => `${p.n} wants to add extra lifting before sunrise.`, o: [['Spot them', '+50 XP. 8%: out 2 weeks', (S, p) => { addXp(S, p, 50); if (chance(S, .08)) { p.inj = Math.max(p.inj, 2); return `${p.n} pulled a muscle: out 2 weeks`; } return `${p.n} gained 50 XP`; }], ['Get some sleep', '+0.06 GPA, +3 morale', (S, p) => { p.gpa += .06; p.mor += 3; }]] },
  // any time
  play: { c: S => evFree(S), t: p => `${p.n} would miss a practice to see a little brother play a tree in the school play.`, o: [['Practice comes first', '+35 XP, -4 morale', (S, p) => { addXp(S, p, 35); p.mor -= 4; }], ['Go, and take flowers', '+6 morale, -0.04 GPA', (S, p) => { p.mor += 6; p.gpa -= .04; }]] },
  trumpet: { c: S => S.roster, t: p => `${p.n} sleeps through every alarm. The roommate owns a trumpet.`, o: [['Approve the trumpet', '+0.10 GPA, -3 morale', (S, p) => { p.gpa += .1; p.mor -= 3; }], ['Practice an hour later', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }]] },
  dog: { c: S => evFree(S), t: p => `A stray dog walked into practice and will not leave ${p.n} alone.`, o: [['Find its owner', '+3 fans, -3 morale', (S, p) => { S.fans += 3; p.mor -= 3; }], ['The team has a dog now', '+2 team morale, -0.01 team GPA', S => { evM(S, 2); evG(S, -.01); }]] },
  cook: { c: S => evFree(S), t: p => `${p.n} wants to cook dinner for the whole team. ${p.n.split(' ')[0]} has never cooked.`, o: [['Hand over the kitchen', '70%: +3 team morale, otherwise -2', S => { const y = chance(S, .7); evM(S, y ? 3 : -2); return y ? 'It was edible. Team morale up 3' : 'Nobody asked for more. Team morale down 2'; }], ['Order in', '-1 credit, +3 team morale', S => { S.cc -= 1; evM(S, 3); }, { c: 1 }]] },
  song: { c: S => evFree(S), t: p => `${p.n} picked the music for practice. It is one song, all week.`, o: [['Pull the plug', '+30 XP, -3 morale', (S, p) => { addXp(S, p, 30); p.mor -= 3; }], ['Leave it on', '+5 morale, -0.01 team GPA', (S, p) => { p.mor += 5; evG(S, -.01); }]] },
  chem: { c: S => S.roster.filter(p => p.gpa > 3.1), t: p => `${p.n} can explain all of chemistry with pizza slices and offers to teach the team.`, o: [['Clear a room', '+0.04 team GPA, -1 team morale', S => { evG(S, .04); evM(S, -1); }], ['Just eat the pizza', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }]] },
  grandma: { c: S => evFree(S), t: p => `${p.n} took a call in the middle of a team meeting. It was Grandma.`, o: [['Laps, for both phones', '+35 XP, -4 morale', (S, p) => { addXp(S, p, 35); p.mor -= 4; }], ['Put Grandma on speaker', '+2 team morale, -0.01 team GPA', S => { evM(S, 2); evG(S, -.01); }]] },
  parking: { c: S => S.roster.filter(p => p.yr > 1), t: p => `${p.n} has fourteen parking tickets and no car.`, o: [['Call the dean', '+5 morale, -2 fans', (S, p) => { p.mor += 5; S.fans -= 2; }], ['Rake leaves to pay them', '+3 fans, -4 morale', (S, p) => { S.fans += 3; p.mor -= 4; }]] },
  haircut: { c: S => evFree(S), t: p => `${p.n} cut the hair of four teammates. All four now wear hats.`, o: [['Get yours cut too', '+2 team morale, -3 fans', S => { evM(S, 2); S.fans -= 3; }], ['Find a real barber', '+2 fans, -3 morale', (S, p) => { S.fans += 2; p.mor -= 3; }]] },
  bakery: { team: 1, c: evAll, t: () => 'A bakery in town wants the whole team in its window for an hour.', o: [['Smile and eat', '+1 credit, -0.01 team GPA', S => { S.cc += 1; evG(S, -.01); }], ['Send a signed ball', '+3 fans', S => { S.fans += 3; }]] },
  mate: { team: 1, c: S => S.fund <= capOf(S) - 3 ? evAll(S) : [], t: () => 'An old teammate of yours will give to the scholarship fund, but wants to call one play.', o: [['One play, in practice', '+$3k fund, -1 team morale', S => { evF(S, 3); evM(S, -1); }], ['Just lunch, thanks', '+1 credit', S => { S.cc += 1; }]] },
  snore: { c: S => S.roster.filter(p => p.gpa < 3.6), t: p => `${p.n} fell asleep in the front row of a lecture. The professor took a photo.`, o: [['Write an apology', '+0.12 GPA, -3 morale', (S, p) => { p.gpa += .12; p.mor -= 3; }], ['Frame the photo', '+5 morale, -0.06 GPA', (S, p) => { p.mor += 5; p.gpa -= .06; }]] },
  wrong: { c: S => S.roster.filter(p => p.yr === 1), t: p => `${p.n} has been going to the wrong class for a month, and likes it there.`, o: [['Show them the right room', '+0.12 GPA, -3 morale', (S, p) => { p.gpa += .12; p.mor -= 3; }], ['Let them stay', '+5 morale, -0.06 GPA', (S, p) => { p.mor += 5; p.gpa -= .06; }]] },
  chess: { c: S => S.roster.filter(p => p.gpa > 2.6), t: p => `${p.n} joined the chess club and has not lost yet. The final is during practice.`, o: [['Go and cheer', '+6 morale, -0.01 team GPA', (S, p) => { p.mor += 6; evG(S, -.01); }], ['Football first', '+35 XP, -4 morale', (S, p) => { addXp(S, p, 35); p.mor -= 4; }]] },
  poem: { c: S => S.roster.filter(p => p.pos === 'OL' || p.pos === 'DL'), t: p => `${p.n} wrote a poem about blocking. It has nineteen verses.`, o: [['Hand it in for class', '+0.12 GPA, -3 morale', (S, p) => { p.gpa += .12; p.mor -= 3; }], ['Read it to the team', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }]] },
  // before a game
  bus: { w: 1, c: S => { const g = evN(S); return g && g.a === S.me && (S.phase !== 'post' || !inCC(S) && !S.po.bowl && S.po.r < S.po.home) ? evOn(S) : []; }, t: (p, S) => `${p.n} wants the whole bus to sing on the way to ${evT(S).n}.`, o: [['Playbooks out', '+8 XP for everyone, -1 team morale', S => { evX(S, 8); evM(S, -1); }], ['Sing', '+2 team morale, -0.01 team GPA', S => { evM(S, 2); evG(S, -.01); }]] },
  band: { w: 1, team: 1, c: S => { const g = evN(S); return g && g.h === S.me ? evAll(S) : []; }, t: () => 'The marching band wants to practice on your field. Right now, in the middle of your practice.', o: [['Play along', '+3 fans, -1 team morale', S => { S.fans += 3; evM(S, -1); }], ['After us', '+8 XP for everyone, -2 fans', S => { evX(S, 8); S.fans -= 2; }]] },
  sleeves: { w: 1, c: S => evN(S) && forecast(S).k !== 'clear' ? evOn(S) : [], t: p => `The forecast is awful. ${p.n} wants to practice in it without sleeves.`, o: [['Everybody outside', '+8 XP for everyone, -1 team morale', S => { evX(S, 8); evM(S, -1); }], ['Books by the heater', '+0.02 team GPA, -2 fans', S => { evG(S, .02); S.fans -= 2; }]] },
  scared: { w: 1, c: S => evT(S) && rankOf(S, evT(S).id) <= 25 ? evOn(S) : [], t: (p, S) => `${p.n} has not slept much. ${evT(S).n} is number ${rankOf(S, evT(S).id)} in the country.`, o: [['Watch their film together', '+35 XP, -3 morale', (S, p) => { addXp(S, p, 35); p.mor -= 3; }], ['Talk about dinner instead', '+5 morale, -0.04 GPA', (S, p) => { p.mor += 5; p.gpa -= .04; }]] },
  easy: { w: 1, c: S => evT(S) && rate(evT(S)) < rate(me(S)) - 6 ? evOn(S) : [], t: (p, S) => `${p.n} has already ordered the cake for after the ${evT(S).n} game.`, o: [['Give the cake away', '+3 fans, -4 morale', (S, p) => { S.fans += 3; p.mor -= 4; }], ['Eat it now, then practice', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }]] },
  speech: { w: 1, c: S => evN(S) ? S.roster.filter(p => p.yr === 4) : [], t: p => `${p.n} is a senior and asks to give the speech before this game.`, o: [['The room is yours', '60%: +3 team morale, otherwise -1', S => { const y = chance(S, .6); evM(S, y ? 3 : -1); return y ? 'Nobody sat down again. Team morale up 3' : 'It was mostly about lunch. Team morale down 1'; }], ['I have one ready', '+30 XP, -3 morale', (S, p) => { addXp(S, p, 30); p.mor -= 3; }]] },
  beard: { w: 1, c: S => evN(S) && S.last && S.last.win && me(S).w ? evFree(S) : [], t: p => `${p.n} says nobody shaves until this team loses.`, o: [['Stop shaving too', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }], ['Hand out razors', '+3 fans, -1 team morale', S => { S.fans += 3; evM(S, -1); }]] },
  napkin: { w: 1, c: S => evN(S) ? S.roster.filter(p => p.pos === 'QB' || p.pos === 'WR') : [], t: p => `${p.n} drew a play on a napkin. It has seven passes in it.`, o: [['Explain the rules', '+35 XP, -3 morale', (S, p) => { addXp(S, p, 35); p.mor -= 3; }], ['Try it once', '+5 morale, -0.04 GPA', (S, p) => { p.mor += 5; p.gpa -= .04; }]] },
  socks: { w: 1, c: S => evN(S) ? evOn(S) : [], t: p => `${p.n} cannot find the lucky socks, and there is a game to play.`, o: [['Everybody looks', '+6 morale, -0.01 team GPA', (S, p) => { p.mor += 6; evG(S, -.01); }], ['Socks are socks', '+30 XP, -3 morale', (S, p) => { addXp(S, p, 30); p.mor -= 3; }]] },
  seats: { w: 1, c: S => evN(S) ? evOn(S) : [], t: p => `${p.n} needs 31 tickets. The whole family is coming, and so is the dentist.`, o: [['Four is the rule', '+2 fans, -4 morale', (S, p) => { S.fans += 2; p.mor -= 4; }], ['Find 31 seats', '+6 morale, -2 fans', (S, p) => { p.mor += 6; S.fans -= 2; }]] },
  asks: { w: 1, c: S => evN(S) ? evOn(S) : [], t: p => `A reporter asks if ${p.n} will start this week. ${p.n.split(' ')[0]} is standing right there.`, o: [['Everybody earns it', '+35 XP, -4 morale', (S, p) => { addXp(S, p, 35); p.mor -= 4; }], ['Of course', '+5 morale, -2 fans', (S, p) => { p.mor += 5; S.fans -= 2; }]] },
  // a week off
  free: { w: 3, c: S => evN(S) ? [] : S.roster, t: p => `No game this week. ${p.n} asks what normal people do on a Saturday.`, o: [['They practice', '+10 XP for everyone, -2 team morale', S => { evX(S, 10); evM(S, -2); }], ['Go home and find out', '+3 team morale, -0.01 team GPA', S => { evM(S, 3); evG(S, -.01); }]] },
  pie: { w: 3, c: S => evN(S) ? [] : S.roster, t: p => `With no game to play, ${p.n} entered the whole team in a pie-eating contest.`, o: [['Eat', '+3 fans, -0.01 team GPA', S => { S.fans += 3; evG(S, -.01); }], ['Salad and study hall', '+0.04 team GPA, -1 team morale', S => { evG(S, .04); evM(S, -1); }]] },
  pool: { w: 3, c: S => evN(S) ? [] : evFree(S), t: p => `No game this week, and ${p.n} has found the key to the diving pool.`, o: [['Give me that key', '+0.10 GPA, -3 morale', (S, p) => { p.gpa += .1; p.mor -= 3; }], ['Cannonballs', '+3 team morale, -3 fans', S => { evM(S, 3); S.fans -= 3; }]] },
  home: { w: 3, team: 1, c: S => evN(S) ? [] : evAll(S), t: () => 'A free Saturday at last. Your family has made plans. So has the film room.', o: [['Home, phone off', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }], ['The film room', '+10 XP for everyone, -1 team morale', S => { evX(S, 10); evM(S, -1); }]] },
  // after a game
  dance: { w: 2, team: 1, c: S => evL(S).win ? evAll(S) : [], t: (p, S) => `The locker room will not stop dancing after the win over ${evO(S)}.`, o: [['Turn on the film', '+8 XP for everyone, -1 team morale', S => { evX(S, 8); evM(S, -1); }], ['Dance with them', '+2 team morale, -0.01 team GPA', S => { evM(S, 2); evG(S, -.01); }]] },
  ball: { w: 2, c: S => evL(S).win ? S.roster.filter(p => p.id === S.mvp) : [], t: p => `${p.n} got the game ball and wants to give it to a cousin who is six.`, o: [['The cousin gets it', '+6 morale', (S, p) => { p.mor += 6; }], ['It goes in the trophy case', '+3 fans, -2 morale', (S, p) => { S.fans += 3; p.mor -= 2; }]] },
  star: { w: 2, c: S => evL(S).win ? S.roster.filter(p => p.id === S.mvp) : [], t: (p, S) => `After that day against ${evO(S)} everybody wants to talk to ${p.n}.`, o: [['Every microphone', '+5 fans, -0.08 GPA', (S, p) => { S.fans += 5; p.gpa -= .08; }], ['Straight to class', '+0.10 GPA, -3 morale', (S, p) => { p.gpa += .1; p.mor -= 3; }]] },
  quiet: { w: 2, team: 1, c: S => S.last && !evL(S).win ? evAll(S) : [], t: (p, S) => `Nobody has said a word since the loss to ${evO(S)}. You can hear the lights hum.`, o: [['Watch the film tonight', '+10 XP for everyone, -2 team morale', S => { evX(S, 10); evM(S, -2); }], ['Ice cream for everybody', '+2 team morale, -0.01 team GPA', S => { evM(S, 2); evG(S, -.01); }]] },
  blame: { w: 2, c: S => S.last && !evL(S).win ? evOn(S) : [], t: (p, S) => `${p.n} tells every camera that the loss to ${evO(S)} was their fault alone.`, o: [['Let them own it', '+35 XP, -4 morale', (S, p) => { addXp(S, p, 35); p.mor -= 4; }], ['Go and stand next to them', '+6 morale, -2 fans', (S, p) => { p.mor += 6; S.fans -= 2; }]] },
  hurt: { w: 2, c: S => S.roster.filter(p => p.inj), t: p => `${p.n} is hurt and wants to come to practice anyway, just to be there.`, o: [['Hand them a whistle', '+6 morale, -0.06 GPA', (S, p) => { p.mor += 6; p.gpa -= .06; }], ['Send them to the library', '+0.15 GPA, -3 morale', (S, p) => { p.gpa += .15; p.mor -= 3; }]] },
  paint: { w: 2, c: S => evR(S) && evL(S).win ? evOn(S) : [], t: (p, S) => `Overnight a statue at ${evO(S)} got a coat in your colors. ${p.n} has paint on both hands.`, o: [['What paint?', '+3 fans, -0.06 GPA', (S, p) => { S.fans += 3; p.gpa -= .06; }], ['Hand them a bucket', '+0.10 GPA, -3 morale', (S, p) => { p.gpa += .1; p.mor -= 3; }]] },
  napped: { w: 2, team: 1, c: S => S.last && evR(S) && !evL(S).win ? evAll(S) : [], t: (p, S) => `The ${evO(S)} mascot took a nap on your logo after the game. There are photos.`, o: [['Hang one in the weight room', '+10 XP for everyone, -2 team morale', S => { evX(S, 10); evM(S, -2); }], ['Laugh it off', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }]] },
  awake: { w: 2, c: S => S.last && (evL(S).ot || Math.abs(evD(S)) < 4) ? evOn(S) : [], t: p => `After a finish like that ${p.n} cannot sleep, and calls you at two in the morning.`, o: [['Count sheep', '+0.08 GPA, -3 morale', (S, p) => { p.gpa += .08; p.mor -= 3; }], ['Talk until sunrise', '+6 morale, -0.06 GPA', (S, p) => { p.mor += 6; p.gpa -= .06; }]] },
  wheel: { w: 2, c: S => { const l = evD(S) > 20 ? evOn(S) : 0; return l ? evFree(S).filter(p => !l.includes(p)) : []; }, t: p => `With the game long won, ${p.n} did a cartwheel on the sideline. The cameras saw it.`, o: [['Send the clip around', '+3 fans, -0.06 GPA', (S, p) => { S.fans += 3; p.gpa -= .06; }], ['Have a quiet word', '+35 XP, -3 morale', (S, p) => { addXp(S, p, 35); p.mor -= 3; }]] },
  grade: { w: 2, team: 1, c: S => evD(S) < -16 ? evAll(S) : [], t: (p, S) => `The student paper graded the team after ${evO(S)}. It is an F, with a drawing.`, o: [['Hang it on the wall', '+10 XP for everyone, -2 team morale', S => { evX(S, 10); evM(S, -2); }], ['Invite the writer over', '+3 fans, -1 team morale', S => { S.fans += 3; evM(S, -1); }]] },
  parents: { w: 2, team: 1, c: S => S.last ? evAll(S) : [], t: () => 'Your parents called the radio show about your play calling. They had notes.', o: [['Go on the show yourself', '+3 fans, -1 team morale', S => { S.fans += 3; evM(S, -1); }], ['Read the notes to the team', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }]] },
  truck: { w: 2, team: 1, c: S => S.last ? evAll(S) : [], t: () => 'The equipment truck broke down with every uniform in it. You can smell it from here.', o: [['Wash them together', '+2 team morale, -0.01 team GPA', S => { evM(S, 2); evG(S, -.01); }], ['Pay for a laundry', '-1 credit, +0.04 team GPA', S => { S.cc -= 1; evG(S, .04); }, { c: 1 }]] },
  net: { w: 2, c: S => S.roster.filter(p => p.pos === 'K'), t: p => `${p.n} says the kicking net is the loneliest place in football.`, o: [['Eat lunch at the net', '+6 morale, -0.01 team GPA', (S, p) => { p.mor += 6; evG(S, -.01); }], ['Send them a second net', '+40 XP, -2 morale', (S, p) => { addXp(S, p, 40); p.mor -= 2; }]] },
  number: { w: 2, c: S => S.last ? evOn(S) : [], t: p => `A fan held up a sign on TV with ${p.n}'s real phone number on it.`, o: [['Change the number', '+0.08 GPA, -2 fans', (S, p) => { p.gpa += .08; S.fans -= 2; }], ['Answer a few', '+3 fans, -0.06 GPA', (S, p) => { S.fans += 3; p.gpa -= .06; }]] },
  cooler: { w: 2, team: 1, c: S => S.last ? evAll(S) : [], t: () => 'The cameras caught you shouting at a water cooler. By now everybody has seen it.', o: [['Say sorry to the cooler', '+2 team morale, -2 fans', S => { evM(S, 2); S.fans -= 2; }], ['Sell the T-shirt', '+1 credit, -1 team morale', S => { S.cc += 1; evM(S, -1); }]] },
  shoe: { w: 2, c: S => S.last ? evOn(S) : [], t: p => `${p.n} left one shoe at the stadium. Only one.`, o: [['One is plenty', '+30 XP, -3 morale', (S, p) => { addXp(S, p, 30); p.mor -= 3; }], ['Drive back for it', '+5 morale, -0.04 GPA', (S, p) => { p.mor += 5; p.gpa -= .04; }]] },
  asks14: { w: 2, c: S => S.last ? evOn(S) : [], t: (p, S) => `${p.n} watched the ${evO(S)} film four times and has fourteen questions.`, o: [['Answer all fourteen', '+35 XP, -0.06 GPA', (S, p) => { addXp(S, p, 35); p.gpa -= .06; }], ['Pick the best one', '+4 morale', (S, p) => { p.mor += 4; }]] }
};
// The recruit with the most interest who can still take more. Missing one game means a real one, so a bye week adds a week.
const topOpen = S => S.board.filter(r => r.st === 'open' && r.i < 100 && !(r.i > 60 && blocked(S, r))).sort((a, b) => b.i - a.i)[0];
const missOne = (S, p) => { p.inj = Math.max(p.inj, evN(S) ? 1 : 2); };
const topCommit = S => S.board.filter(r => r.st === 'signed' && r.stars > 2 && !r.safe).sort((a, b) => b.stars - a.stars)[0];
// S.evs: the last ones, newest first. Nothing from the last 24 comes back while there is something else, and nothing from the last ten (five weeks) unless there is nothing else at all.
// w: 1 before a game, 2 after one, 3 in a week off. More often than not it is one about this very moment. Both answers can be paid when it comes.
function rollEvent(S, w) {
  S.ev = null; if (!S.roster.length) return; const H = S.evs || (S.evs = S.lastEv ? [S.lastEv] : []), own = chance(S, .6), seen = {}; delete S.lastEv;
  const ks = shuffle(S, Object.keys(EV).filter(k => !EV[k].w || EV[k].w === w)), l = own ? [...ks.filter(k => EV[k].w), ...ks.filter(k => !EV[k].w)] : ks, who = k => seen[k] || (seen[k] = EV[k].o.some(o => evPoor(S, o)) ? [] : EV[k].c(S));
  for (const n of [24, 10, 1, 0]) for (const k of l) if (!H.slice(0, n).includes(k) && who(k).length) { S.ev = { k, p: pick(S, who(k)).id, w }; H.unshift(k); H.length = Math.min(H.length, 24); return; }
}
// The one before the next game, or for the week off. S.evw remembers which week was asked, so it comes once and nothing skips it: whoever goes on to the game asks here first. True while a choice is open.
const evKey = S => [S.year, S.phase === 'post' ? 'p' : 'w', S.week, S.po ? inCC(S) ? 'c' : S.po.r : ''].join('.');
function before(S) {
  if (S.ev) return true; if (S.g || !['pre', 'week', 'post'].includes(S.phase) || S.phase === 'post' && !postGame(S) || S.evw === evKey(S)) return false; S.evw = evKey(S); rollEvent(S, evN(S) ? 1 : 3); return !!S.ev;
}
const evPoor = (S, o) => !o[3] ? '' : o[3].f && S.fund - reserved(S) < o[3].f ? 'Not enough in the fund after your offers' : o[3].c && S.cc < o[3].c ? 'Not enough credits' : '';
function answer(S, i) { const e = S.ev; if (!e) return; const no = evPoor(S, EV[e.k].o[i]); if (no) return no; const p = P(S, e.p); const r = p ? EV[e.k].o[i][2](S, p) : ''; tidy(S); S.ev = null; setMine(S); return typeof r === 'string' ? r : ''; }
const evText = S => { const p = P(S, S.ev.p); return p ? { w: S.ev.w, team: EV[S.ev.k].team, t: EV[S.ev.k].t(p, S), o: EV[S.ev.k].o.map(o => [o[0], o[1]]) } : null; };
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
const wxGame = (S, opp, home, big) => home === null ? wxAt(S, Math.min(opp, S.me), Math.max(opp, S.me), big && (big.k === 'nat' || big.k === 'min' || roofed(big)) ? 2 : 1) : wxAt(S, home ? S.me : opp, home ? opp : S.me, 0);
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
// Seconds in a quarter, and what a play costs when nobody timed it. The clock runs while the ball is live, and a little longer after a play of yours that ends in bounds (runoff). GL is the length of a game next to the usual one.
const lenOf = S => S.qlen || 60, GL = S => lenOf(S) / 60, PLAY = 4, THEM = 3.5;
// Your team as it is on the field now, after an injury. A game that an older version began has no back: it gets all of it, like it did there.
const extra = (S, g) => thin(S) * (g.back ?? 1) - hole(S) * (g.hole || 0), fieldU = (S, g) => { const u = units(S), v = extra(S, g); u.rd += v; u.pd += v; return u; };
const WEAK = [68, 82, .9]; // from this offense down, up to this one, how much
// SHORT: from this yard line on there is less field to cover, so that much of HOLE comes back: they get their points, but more often three than seven.
// HOLE: what a team gives away on defense in a game played by hand, by the same count of real defenders as LIFT. Set so that on extreme an equal team is stopped on about 15% of its drives with two of them, 20% with three, 25% with four. HOLES: how much of that on each level.
const HOLE = [23, 21, 29, 37, 38, 37, 29], HOLES = { ext: 1, hard: .7, dyn: .5, med: .2, easy: .1 }, SHORT = [78, 50], hole = S => { const s = starters(S); return along(HOLE, goods([...s.DL, ...s.LB, ...s.DB], walkOf(S))); };
function startGame(S, opp, home, tag, big) {
  const o = S.teams[opp], u = setMine(S), D = dif(S), d = D.up + target(S), hf = home === null ? 0 : (home ? 1.5 + fx(S, 'stad') * .5 : -1.5), lo = rate(me(S)) - D.floor + target(S);
  // The best offenses run over a team with one or two real defenders, an ordinary one only sometimes: that is where it gets most of THIN back in played games too.
  const weak = clamp((WEAK[1] - o.off) / (WEAK[1] - WEAK[0]), 0, 1) * WEAK[2] * (1 - (HOLES[S.dif] ?? 1)), gap = HOLES[S.dif] ?? 1; { const v = extra(S, { back: weak, hole: gap }); u.rd += v; u.pd += v; } // kept in g.back, so that it is still there after an injury (fieldU)
  S.g = { opp, home, tag, us: 0, them: 0, q: 1, clk: lenOf(S), side: 'O', pos: 25, down: 1, togo: 10, log: [], over: 0, ot: 0, box: {}, u, oOff: Math.max(o.off + d, lo) - hf - OO(S), own: [OO(S), OD], back: weak, hole: gap, oDef: Math.max(o.def + d, lo) - hf - OD, fake: D.fake, kv: D.kick, lean: .35 + rnd(S) * .3, hf, tgt: target(S), big: big || null, wx: wxGame(S, opp, home, big) };
  S.g.dir = chance(S, .5) ? 1 : -1; S.g.recv = S.g.side = chance(S, .5) ? 'O' : 'D'; S.g.kr = S.g.side === 'O' ? 1 : 0; S.g.pl = Object.values(starters(S)).flat().map(p => p.id); newLook(S); gdStart(S); { const q = big && big.k === 'riv' ? null : grudge(S, opp); if (q) S.g.gr = q; } if (home && srOn(S)) S.g.sr = 1; { const v = hzVs(S, opp); if (v) S.g.vs = v; } if (blackout(S) === 'on') S.g.blk = 1; pulse(S); return S.g;
}
// Injuries happen on contact, during the game. lv 1 is a knock, 2 is a real injury a player can still try to play on, 3 means they have to come out.
const HURT = [['bruised ribs', 'a sore shoulder', 'a jammed thumb', 'a rolled ankle'], ['a pulled hamstring', 'a high ankle sprain', 'a sprained knee', 'a cracked rib'], ['a concussion', 'a broken collarbone', 'a torn knee ligament', 'a broken foot']];
function ding(S, p, c) {
  const g = S.g; if (!p || g.hurt || p.inj || p.pos === 'K') return;
  if (!chance(S, Math.min(.35, c * clamp(1.6 - aval(p, 'Stamina', 60) / 110, .5, 1.4) * (S.practice === 'hard' ? 1.5 : 1) * (p.dn ? 6 : p.nick ? 2 : 1) * (1 + worn(p) * .12)))) return;
  const r = rnd(S), lv = p.dn ? Math.min(3, p.hl + 1) : r < .5 ? 1 : r < .84 ? 2 : 3, nm = pick(S, HURT[lv - 1]); g.hurt = { id: p.id, lv, nm, worse: p.dn ? 1 : 0, wk: lv === 1 ? (chance(S, .3) ? 1 : 0) : lv === 2 ? ri(S, 1, 3) : nm === 'a concussion' ? ri(S, 1, 2) : ri(S, 4, 8) };
}
// Who comes in: the best healthy backup at the same position. Players you benched yourself come last.
const subOf = (S, p) => { const st = starters(S)[p.pos]; return S.roster.filter(q => q.pos === p.pos && q !== p && !q.inj && !q.sus && !q.rs && !st.includes(q)).sort((a, b) => a.sit - b.sit || b.ovr - a.ovr)[0] || null; };
const weeks = n => `${n} week${n === 1 ? '' : 's'}`;
// how: 'stay' plays on, weaker and at six times the risk of something worse. 'out' ends their day and brings in a backup if there is one.
function settle(S, how) {
  const g = S.g, h = g && g.hurt; if (!h) return ''; const p = P(S, h.id); g.hurt = null; if (!p) return '';
  if (how === 'stay' && h.lv < 3) { p.dn = h.lv === 1 ? 4 : 9; p.hl = h.lv; p.hw = h.wk; g.u = fieldU(S, g); return `${p.n} stays in.`; }
  const q = subOf(S, p); p.dn = p.hl = p.hw = 0; p.inj = h.wk + 1; if (q) { q.sit = 0; (g.pl = g.pl || []).push(q.id); } g.u = fieldU(S, g); if (h.wk) say(S, `${p.pos} ${p.n} has ${h.nm}: out ${weeks(h.wk)}.`); return q ? `${q.n} comes in.` : 'No substitutions. A walk-on fills in.';
}
// The quarterback's arm wears down: every throw costs a little, more with low stamina, and every hit costs a yard or more. Half time gives some back.
const qbw = S => { const g = S.g, q = starters(S).QB[0], k = q ? q.id : 0; g.qw = g.qw || {}; return g.qw[k] = g.qw[k] || { t: 0, h: 0 }; };
const wearOf = S => { const w = qbw(S), q = starters(S).QB[0], st = aval(q, 'Stamina', 50); return clamp(Math.max(0, w.t - 4) * (.12 + clamp(90 - st, 0, 50) / 260) + w.h * 1.3, 0, 14); };
// Success makes opponents play better, and the game screen says so: +2 while ranked in the top 10, +3 per title in the last three seasons.
// The postseason is another sport: TGT.rk is what a place in the top 4, 10 or 25 costs you every week, TGT.po the title game, the semifinal, the quarterfinal and the first round. A coach who is new at a school (nw: first and second year) finds it harder still, most of all at a small one.
const TGT = { ex: [[2, 9], [1, 5]], run: [.65, .2], cc: 4, bowl: 2, rk: [[4, 6], [10, 4], [25, 2]], po: [14, 11, 8, 6], nw: [.5, .2], easy: .5 };
// Every reason as [points, why, a second half that may be missing], the biggest first.
// How many wins you are above what was expected of you by now.
const overW = S => { const t = me(S); return t.w - (S.exp || 0) * (t.w + t.l) / 12; };
function boosts(S) {
  const r = S.order ? rankOf(S, S.me) : 99, t = me(S), n = S.hist.slice(0, 3).filter(h => h.title && h.team === S.me && !!h.lv === !!t.lv).length, po = S.po, L = [], g = S.phase === 'post' && po && postGame(S);
  { const k = TGT.rk.find(x => r <= x[0]), e = !g && TGT.ex[Math.max(1, S.tenure || 1) - 1], x = e ? Math.min(e[1], Math.round(overW(S) * e[0])) : 0; if (x > (k ? k[1] : 1)) L.push([x, 'you win more than anybody expected']); else if (k && !(g && !inCC(S) && S.tenure > 2)) L.push([k[1], `you are number ${r}`]); } if (n) L.push([3 * n, 'you are the team to beat']);
  if (g) { const b = inCC(S) ? TGT.cc : g === po.bowl ? TGT.bowl : TGT.po[clamp(po.n - 1 - po.r, 0, 3)] * (S.tenure > 2 ? TGT.run[+(t.lv === 1)] : 1), y = TGT.nw[Math.max(1, S.tenure || 1) - 1] || 0, big = t.lv === 1 ? 0 : clamp((t.pres - (t.lv ? 45 : 66)) / 26, 0, 1); L.push([Math.max(2, Math.round(b * (1 + y * (1 - big)) * (S.dif === 'easy' ? TGT.easy : 1))), inCC(S) ? 'In a title game' : g === po.bowl ? 'In a bowl game' : po.n - po.r === 1 ? 'In the national title game' : 'In the playoffs', y ? 'and more so against a new coach' : '']); }
  return L.sort((a, b) => b[0] - a[0]);
}
const target = S => boosts(S).reduce((a, x) => a + x[0], 0);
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
// Who catches it in a simulated game. Of the throws to the two wide receivers the first one gets 56 to 68 in 100, more the better he is than the other. u: one roll, 0 to 1.
const aimAt = (s, L, u) => { const x = u * L.length, c = L[Math.floor(x)], [a, b] = s.WR; return b && (c === a || c === b) ? x % 1 < clamp(.56 + (a.ovr - b.ovr) * .006, .56, .68) ? a : b : c; };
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
const PWT = { QB: 1.18, RB: 1.2, WR: 1.2, TE: 1.3, DL: 1, LB: .9, DB: 1.05 }, hzName = S => realL(S) && me(S).lv < 2 ? 'Heisman Trophy' : 'Player of the Year';
// A finalist who did not win and is back for another year: the voters know his name. The head start is worth less than one good game and is gone after eight.
const HZP = { five: 6, pos: 8, most: 6, bk: 1.2 }, hzBack = S => { const o = S.hz; return !o ? [] : o.y === S.year ? o.bk || [] : o.y === S.year - 1 && o.win && o.fin ? o.fin.slice(0, 4).filter(x => x.mine && x.id !== o.win.id && P(S, x.id)).map(x => x.id) : []; }, hzHead = (S, id, g) => S.hz.bk && S.hz.bk.includes(id) ? HZP.bk * Math.max(0, 1 - g / 8) : 0;
// Before the first vote: who people talk about, best first. Looking at it moves nothing.
function heisPre(S) {
  const z = S.hz; if (!z || !z.c) return []; const T = me(S), up = S.ord[+(T.lv === 2)].slice(0, 10).map(i => rate(S.teams[i])), top = up.reduce((a, v) => a + v, 0) / Math.max(1, up.length), st = starters(S), L = z.c.map(c => ({ id: c.id, n: c.n, pos: c.pos, yr: c.yr, t: c.t, s: {}, v: c.q + (wxh(S.year, c.id, 5) - .5) * .8 }));
  for (const p of new Set([st.QB[0], st.RB[0], ...st.WR, ...(z.bk || []).map(id => P(S, id))])) if (p && !p.rs) L.push({ id: p.id, n: p.n, pos: p.pos, yr: p.yr, t: S.me, s: {}, mine: 1, v: (p.ovr - top) / 5 + ((z.bk || []).includes(p.id) ? 1.2 : 0) }); return L.sort((a, b) => b.v - a.v).map(x => ({ ...x, pc: 0 }));
}
// In the race the numbers of a man count in full up to cap a game and a tenth beyond it: nobody wins it on numbers alone. win: what an unbeaten team is worth over one that wins half, top: number 1 in the ranking, lv: what the smaller major schools give away, pos: voters like quarterbacks, taste: and some men more than others. you: what a man of yours starts behind, since the country knows the others. Under a rating of 90 he needs a name as well and gives away up to 4 more.
const HZS = { cap: 15, over: .1, win: 18, top: 9, lv: 6, you: 3.5, taste: 6, pos: { QB: 0, RB: 1.5, WR: 2.5 } }, hzSat = (x, b = 0) => x > HZS.cap ? HZS.cap + b + (x - HZS.cap) * HZS.over : x * (1 + b / HZS.cap), hzUn = (y, b = 0) => y > HZS.cap + b ? HZS.cap + (y - HZS.cap - b) / HZS.over : y / (1 + b / HZS.cap);
// A simulated game leaves smaller numbers and fewer wins than the same team gets by hand. Once more than half of the season was simulated the numbers of yours count for more, in full when all of it was: b, on top of cap. S.hz.sg: how many of your games were.
const HZSIM = 9, hzSim = S => HZSIM * clamp(2 * (S.hz.sg || 0) / Math.max(1, me(S).w + me(S).l) - 1, 0, 1);
const hzTaste = (S, id, ovr = 90) => (wxh(S.year, id, 41) - .5) * HZS.taste - clamp((90 - ovr) / 2.5, 0, 4);
const hzVal = (s, pos) => { const v = k => s[k] || 0; return hzDay(s, pos) + (v('sk') * 6 + v('ic') * 8 + v('ff') * 6 + v('tt') * .8) * (PWT[pos] || 0); };
// What one of yours is short of: the place he is after (1, or 4 from further back), then how many touchdowns (sacks, interceptions) and yards (tackles) would take him there today. The same sums as in heis().
function heisNeed(S, id) {
  const z = S.hz, p = P(S, id); if (!z || z.fin || !p) return null; const l = heis(S), i = l.findIndex(x => x.id === id), T = me(S); if (i < 1 || i > 11 || !l[i].mine) return null; const to = i > 3 ? 4 : 1, g = Math.max((p.gp || 0) + (p.pg || 0), (T.w + T.l) * .75), p0 = hzVal(p.st, p.pos) / Math.max(1, g) / GL(S), raw = (hzUn(hzSat(p0, hzSim(S)) + (l[to - 1].v - l[i].v) / Math.min(1, .55 + g / 14), hzSim(S)) - p0) / PWT[p.pos] * GL(S) * Math.max(1, g) + 1e-6;
  const [big, few, a, b, by, k] = p.pos === 'QB' ? [p.st && p.st.ry ? 'passing TD' : 'touchdown', 'yard', 4, .04, 10, 1.5] : p.pos === 'DB' ? ['interception', 'tackle', 8, .8, 1, 1] : ['DL', 'LB'].includes(p.pos) ? ['sack', 'tackle', 6, .8, 1, 1] : ['touchdown', 'yard', 6, .1, 10, 1.5], n = Math.floor(raw / a / k); return n > 6 * GL(S) ? { at: i + 1, to, w: p0 > HZS.cap ? 1 : 2 } : { at: i + 1, to, n, big, m: Math.ceil((raw - n * a) / b / by) * by, few };
}
// A moment: a touchdown from far out, or one that ties the game or takes the lead in the last quarter or in overtime, by a man of yours in the top 12 of the race, in a game against a ranked team or the rival or for the conference title. One a game, and the best three of a man count.
// Nobody saw the plays of a game that was simulated, and long ones are rare there, so a big day in one is a moment too (day: in the sums of the race), with a touchdown or with many yards (yds), as long as the game was not lost by a lot (by17). That makes them about as frequent as in games you play.
// g.mo: the one of the game that is on, { m, n the length of the log when it happened, us your points then }. S.hz.mo: those of the season, m: [his id, week, yards, quarter (5 and up: overtime), how (0 threw it, 1 ran it, 2 caught it, 3 a kick return), opponent, 1 tied it, 2 took the lead, 3 won it]. A big day: [his id, week, yards, 0, 4, opponent, 0, touchdowns].
// Head-to-head: they have a man in the top 12, and yours is measured against him. g.vs: [his id, the id of yours], fixed at the kickoff. S.hz.du: [week, opponent, his id, the id of yours, 1 yours was better, -1 he was, 0 even, your line, his line].
// S.hz.r: what the last game brought, for the page after it. v and duel: what one is worth, in the points of heis(). by: how much better somebody has to be.
const HZM = { top: 12, far: 40, day: 8, yds: 70, by17: 17, n: 3, v: .3, duel: .3, by: 4 }, hzOn = S => { const z = S.hz; return z && !z.win && z.y === S.year && z.now ? z : null; };
const hzBig = S => { const g = S.g; return S.phase === 'post' || !!g.big && g.big.k === 'riv' || gdRiv(S, S.me, g.opp) || seenRank(S, g.opp) <= 25; }, hzGrade = (S, m) => (m[4] > 3 ? 3 + m[7] : Math.min(m[2], 80) / 10) + (m[6] ? 4 + m[6] : 0) + (m[1] >= wkN(S) ? 3 : 0) + (m[5] === S.rival ? 1 : 0);
const hzOf = (S, id) => (S.hz && S.hz.mo || []).filter(m => m[0] === id).sort((a, b) => hzGrade(S, b) - hzGrade(S, a)), hzNow = S => { const g = S.g, o = g && g.mo; return o && o.n === g.log.length ? o.m : null; };
const hzPlus = (S, id) => { const z = S.hz; return (z.mo ? HZM.v * Math.min(HZM.n, hzOf(S, id).length) : 0) + (z.du ? HZM.duel * clamp(z.du.reduce((a, d) => a + (d[3] === id ? d[4] : d[2] === id ? -d[4] : 0), 0), -2, 2) : 0); };
// A touchdown just counted. L: [player, how] for everyone who had the ball.
function hzMoment(S, y, L) {
  const g = S.g, z = hzOn(S); if (!z || !hzBig(S)) return; const at = q => q[0] ? z.now.indexOf(q[0].id) : -1, c = L.filter(q => at(q) >= 0 && at(q) < HZM.top).sort((a, b) => at(a) - at(b))[0], d = g.us - 6 - g.them, late = (g.q === 4 || g.ot) && d <= 0 && d > -8 ? d < -6 ? 1 : 2 : 0;
  if (c && (late ? !g.mo || late >= g.mo.m[6] : !g.mo && y >= HZM.far)) g.mo = { m: [c[0].id, S.week, y, g.ot ? 4 + g.ot : g.q, c[1], g.opp, late], n: g.log.length, us: g.us };
}
// Their man in the race and yours: the one who is highest in it, or your quarterback.
function hzVs(S, opp) {
  const z = hzOn(S), b = z && z.now.slice(0, HZM.top).find(id => z.c.some(c => c.id === id && c.t === opp)); if (!b) return null; const st = starters(S), at = p => z.now.includes(p.id) ? z.now.indexOf(p.id) : 99, a = [st.QB[0], st.RB[0], ...st.WR, st.TE[0]].filter(Boolean).sort((x, y) => at(x) - at(y))[0]; return a ? [b, a.id] : null;
}
// The day's numbers in the sums of the race, without the team.
const hzDay = (s, pos) => { const v = k => s[k] || 0; return (v('py') * .04 + v('pt') * 4 - v('pi') * 2 + (v('ry') + v('cy') + v('kr') * .3) * .1 + (v('rt') + v('ct') + v('kt')) * 6) * (PWT[pos] || 0); }, hzCut = (s, pos) => { const o = {}; for (const k of { QB: ['py', 'pt', 'pi', 'ry', 'rt'], RB: ['ry', 'rt'] }[pos] || ['cr', 'cy', 'ct']) if (s[k]) o[k] = s[k]; return o; };
// What a late touchdown came to, by the score after the try: 0 still behind, 1 tied, 2 the lead, 3 the lead for good. The log has both scores; o.n is how long it was at the touchdown.
function hzLate(g, o) {
  const l = g.log, a = l[l.length - o.n], b = l[l.length - o.n - 1], m = /^(\d+)-(\d+)$/.exec((b && /^(The )?(extra point|two-point try) /i.test(b.t) ? b : a || {}).s || ''); if (!o.n || !m) return o.m[6] === 2 && g.win && g.them < o.us ? 3 : o.m[6];
  const u = +m[1], t = +m[2]; return u > t ? g.win && g.them < u ? 3 : 2 : u === t ? 1 : 0;
}
// Your game is over: a moment goes to the season, and what his line has to agree with waits for heisWeek (z.d).
function hzGame(S, g) {
  if (S.hz && !(g.hand > 5)) S.hz.sg = (S.hz.sg || 0) + 1;
  const z = hzOn(S); if (!z) return; let o = g.mo; const v = g.vs, bx = g.bx || {}, p = v && P(S, v[1]); delete z.r; delete z.d;
  if (!o && !(g.hand > 5) && g.us - g.them > -HZM.by17 && hzBig(S)) {
    const [q, d] = z.now.slice(0, HZM.top).map(id => P(S, id)).filter(q => q && bx[q.id] && ['QB', 'RB', 'WR', 'TE'].includes(q.pos)).map(q => [q, hzDay(bx[q.id], q.pos) / GL(S)]).sort((a, b) => b[1] - a[1])[0] || [], b = q && bx[q.id], k = q && { QB: 'p', RB: 'r' }[q.pos] || 'c'; if (d >= HZM.day && (b[k + 't'] || b[k + 'y'] >= HZM.yds * GL(S))) o = { m: [q.id, S.week, b[k + 'y'] || 0, 0, 4, g.opp, 0, b[k + 't'] || 0] };
  }
  if (o) { const m = o.m; if (m[6]) m[6] = hzLate(g, o); (z.mo = z.mo || []).push(m); const l = hzOf(S, m[0]); if (l.length > HZM.n) z.mo.splice(z.mo.indexOf(l[HZM.n]), 1); z.r = { rt: (S.rt || 0) + 1, o: g.opp, m }; }
  const mine = p && (bx[p.id] || {}); if (p) z.d = { b: v[0], a: p.id, v: hzDay(mine, p.pos), s: hzCut(mine, p.pos), o: g.opp, w: S.week, rt: (S.rt || 0) + 1, p: g.them, ic: S.roster.reduce((n, q) => n + (bx[q.id] && bx[q.id].ic || 0), 0) };
}
// His line of that game, o, as it was rolled. It cannot be more than their points allow, and what you picked off he threw. Then the two are compared.
function hzDuel(S, c, o) {
  const z = S.hz, d = z.d, k = GL(S), td = Math.floor((d.p + 1) / 7), top = Math.round((100 * k + 8.5 * d.p) * ({ QB: .85, RB: .55 }[c.pos] || .5)), [y, t, n] = c.pos === 'QB' ? ['py', 'pt', 'pc'] : c.pos === 'RB' ? ['ry', 'rt', 'ra'] : ['cy', 'ct', 'cr'];
  o[t] = Math.min(o[t], td); if (o[y] > top) { o[n] = Math.max(1, o[t], Math.round(o[n] * top / o[y])); o[y] = top; } if (c.pos === 'QB') { o.pi = d.ic; o.pa = Math.max(o.pa, o.pc + o.pi); }
  const e = (d.v - hzDay(o, c.pos)) / k, r = e >= HZM.by ? 1 : e <= -HZM.by ? -1 : 0, x = [d.w, d.o, c.id, d.a, r, d.s, hzCut(o, c.pos)]; (z.du = z.du || []).push(x); z.r = { ...z.r, rt: d.rt, o: d.o, d: 1 }; delete z.d;
}
function mkHeis(S) {
  const bk = hzBack(S);
  const L = S.ord[+(me(S).lv === 2)].filter(i => i !== S.me), C = []; for (let i = 0; i < 24; i++) { const pos = i < 13 ? 'QB' : i < 19 ? 'RB' : 'WR'; let t, n = 0; do t = L[Math.min(L.length - 1, Math.floor(Math.pow(rnd(S), 1.6) * 60))]; while (C.some(c => c.t === t && c.pos === pos) && n++ < 9); const id = S.nid, x = mkPlayer(S, pos, 80, ri(S, 2, 4)); C.push({ id, n: x.n, pos, yr: x.yr, t, q: norm(S, .8, .8), s: {}, g: 0 }); }
  C.forEach((c, i) => { const ln = q => q.n.split(' ').pop(); if (C.slice(0, i).some(q => ln(q) === ln(c))) { const no = new Set([...C, ...S.roster].map(ln)), l = F2.filter(x => !no.has(x)); if (l.length) c.n = c.n.split(' ')[0] + ' ' + l[Math.floor(wxh(S.year, c.id, 9) * l.length)]; } });
  S.hz = { y: S.year, c: C, was: [], lv: +(me(S).lv === 2) }; if (bk.length) S.hz.bk = bk;
}
function heisWeek(S) { // brings every rival up to the number of games their team has played
  if (!S.hz || S.hz.y !== S.year || S.hz.lv !== +(me(S).lv === 2)) mkHeis(S); const z = S.hz; if (z.win) return; z.was = z.now || []; const k = GL(S), pos = v => Math.max(0, Math.round(v));
  for (const c of z.c) { const t = S.teams[c.t]; while (c.g < t.w + t.l) { c.g++; const o = {}, q = c.q; if (c.pos === 'QB') { o.pa = pos(norm(S, 21, 4) * k); o.pc = Math.min(o.pa, pos(o.pa * norm(S, .6 + q * .04, .06))); o.py = pos(o.pc * norm(S, 10.6 + q * 1.1, 1.6)); o.pt = pos(norm(S, 1.2 + q * .5, .9) * k); o.pi = pos(norm(S, .45 - q * .12, .6) * k); } else if (c.pos === 'RB') { o.ra = pos(norm(S, 11, 2.4) * k); o.ry = pos(o.ra * norm(S, 5.3 + q * .8, 1.2)); o.rt = pos(norm(S, .55 + q * .32, .65) * k); } else { o.cr = pos(norm(S, 4.4 + q * .6, 1.3) * k); o.cy = pos(o.cr * norm(S, 13 + q, 2.5)); o.ct = pos(norm(S, .45 + q * .28, .6) * k); } if (z.d && z.d.b === c.id && c.g === t.w + t.l) hzDuel(S, c, o); for (const s in o) c.s[s] = (c.s[s] || 0) + o[s]; } } delete z.d;
  z.ov = {}; for (const p of S.roster) z.ov[p.id] = Math.round(p.ovr); // the rating the voters go by, until the next vote
  z.now = heis(S).slice(0, 25).map(x => x.id); // the list as shown, so next week's moves are counted from it
}
function heis(S) { // everyone in the race, best first, with their share of the vote
  const z = S.hz; if (!z) return []; if (z.fin) return z.fin; const k = GL(S), worth = (s, g, pos, t, b) => { const v = x => s[x] || 0, n = t.w + t.l || 1, r = rankOf(S, t.id); return (hzSat(hzVal(s, pos) / Math.max(1, g) / k, b) + (t.w / n - .5) * HZS.win + Math.max(0, 26 - r) / 25 * HZS.top - (t.lv === 1 ? HZS.lv : 0) - (HZS.pos[pos] ?? 4)) * Math.min(1, .55 + g / 14); };
  const T = me(S), G = T.w + T.l, l = z.c.map(c => ({ id: c.id, n: c.n, pos: c.pos, yr: c.yr, t: c.t, s: c.s, v: worth(c.s, c.g, c.pos, S.teams[c.t]) + hzPlus(S, c.id) + hzTaste(S, c.id) })); if (G) for (const p of S.roster) if (PWT[p.pos] && !p.rs) { const g = (p.gp || 0) + (p.pg || 0); if (g) l.push({ id: p.id, n: p.n, pos: p.pos, yr: p.yr, t: S.me, s: p.st, mine: 1, v: worth(p.st, Math.max(g, G * .75), p.pos, T, hzSim(S)) + hzHead(S, p.id, G) + hzPlus(S, p.id) + hzTaste(S, p.id, z.ov && z.ov[p.id] || p.ovr) - HZS.you }); }
  l.sort((a, b) => b.v - a.v); const top = l[0] ? l[0].v : 0, w = l.slice(0, 10).map(x => Math.exp((x.v - top) / 2.2)), sum = w.reduce((a, b) => a + b, 0); return l.map((x, i) => ({ ...x, pc: i < 10 ? Math.round(w[i] / sum * 100) : 0 }));
}
// The race on the other level, there to look at whoever you coach: the Heisman for a minor school, the minor schools' race for all others. The same sums, in a copy of the season in which nobody is yours. S.hz2: that race, with its own dice (sd), so your career takes no other turn because of it. S.hzw2: its winners.
const farOn = S => !!S.ord && S.ord[+(me(S).lv !== 2)].length > 11;
function farView(S) { const k = +(me(S).lv !== 2), L = S.ord[k], z = S.hz2; return { ...S, far: 1, hz: z && z.y === S.year && z.lv === k ? z : null, hzw: (S.hzw2 || []).filter(x => x.lv === k), me: L[L.length - 1], roster: [], legends: [], board: [], pin: [], news: [], tw: null, g: null, coty: null, nid: 6e8 + S.year * 100, seed: z && z.sd !== undefined ? z.sd : S.seed ^ 0x2545F491 }; }
function farWeek(S, vote) {
  if (!farOn(S)) return; const V = farView(S); if (vote) heisVote(V); else if (S.week || S.phase === 'post') heisWeek(V); else if (!V.hz) mkHeis(V); const z = S.hz2 = V.hz; z.sd = V.seed; if (vote && z.win && !z.seen) { z.seen = 1; S.hzw2 = [{ ...V.hzw[0], lv: z.lv }, ...(S.hzw2 || [])].slice(0, 60); }
}
// To look at it. A career that does not have it yet, or not for this season, gets it here, with every game played so far.
function farRace(S) { if (!farOn(S)) return null; const z = S.hz; if (!farView(S).hz) farWeek(S, !!(z && z.y === S.year && z.win)); return farView(S); }
// You play for the conference title and were told that yours is a finalist: he stays one, at worst as the fourth.
function hzKeep(S, l) { const z = S.hz, was = (z.was || []).slice(0, 4); if (z.fin || !inCC(S)) return l; const mine = l.filter(x => x.mine && was.includes(x.id)).slice(0, 3), top = mine.concat(l.filter(x => !mine.includes(x)).slice(0, 4 - mine.length)), pc = l.map(x => x.pc); return l.filter(x => top.includes(x)).concat(l.filter(x => !top.includes(x))).map((x, i) => ({ ...x, pc: pc[i] })); }
function heisVote(S) { // decided once the conference titles are played
  heisWeek(S); const z = S.hz, l = hzKeep(S, heis(S)), w = l[0]; if (z.win || !w) return; z.fin = l.slice(0, 12).concat(l.map((x, i) => ({ ...x, pl: i + 1 })).slice(12).filter(x => x.mine).slice(0, 1)).map(x => ({ ...x, s: { ...x.s } })); const name = hzName(S); z.win = { id: w.id, n: w.n, pos: w.pos, t: w.t, mine: w.mine || 0, a: name }; (S.hzw = S.hzw || []).unshift({ y: S.year, n: w.n, pos: w.pos, t: w.t, a: name }); S.hzw.length = Math.min(60, S.hzw.length);
  if (w.mine) { const p = P(S, w.id); (p.aw = p.aw || []).push([name, S.year]); say(S, `${p.n} wins the ${name}!`); hzPay(S); } else say(S, `${w.n} of ${S.teams[w.t].n} wins the ${name}.`);
}
// Coach of the Year, voted on the same day. Everybody on your level is judged by the same sums: wins against what the season promised, then the final rank, the climb since the preseason, wins over ranked teams and the conference title.
// Nobody gets in after an ordinary year, and whoever won it in the last three years has to do a little more. It keeps its hands off the career's random line. S.coty: y, lv, win (the school) and l, the four: t the school, n the coach, w and l, e the wins that were expected, r the rank, mine: it is you, also after you took another job.
const CYP = { you: 6, sec: 8, rep: 2, a: 'Coach of the Year' }, cyNow = S => S.coty && S.coty.y === S.year ? S.coty : null, cyWon = S => { const c = cyNow(S); return !!(c && c.l[0].mine); };
// The head coach of another school. He stays for some years, and the names come from the same lists as the players'.
function hcName(S, id) {
  const z = S.papb && S.papb.z || 0, o = coAt(S, id), h = S.hist.find(h => h.team === id), v = o ? 900 + o.y : h ? 500 + h.y : Math.floor((S.year + wxh(z, id, 1) * 9) / (6 + Math.floor(wxh(z, id, 2) * 5))), f = k => wxh(z, id, v, k); return F1[Math.floor(f(3) * F1.length)] + ' ' + F2[Math.floor(f(4) * F2.length)];
}
function cotyRace(S) {
  const T = S.teams, li = +(me(S).lv === 2), L = S.ord[li], B = T.map(t => (class1(t.pres) + rate(t)) / 2), e = {}, big = {}, D = dif(S), pre = L.slice().sort((a, b) => rankPrior(T[b]) - rankPrior(T[a])), z = S.papb && S.papb.z || 0;
  for (const g of [...S.sched.flat(), ...(S.po && S.po.ccs || [])]) if (g && g.s && g.a !== null) { const p = 1 / (1 + Math.exp(-((B[g.h] - B[g.a]) * .6 + (g.c === undefined ? 2.5 : 0)) / 6.5)), w = g.s[0] > g.s[1] ? [g.h, g.a] : [g.a, g.h]; e[g.h] = (e[g.h] || 0) + p; e[g.a] = (e[g.a] || 0) + 1 - p; if (rankOf(S, w[1]) <= 25 && (T[w[1]].lv === 2) === !!li) big[w[0]] = (big[w[0]] || 0) + 1; }
  const had = S.hist.filter(h => h.cy && S.year - h.y < 4).length * 2 + CYP.you; // the school's own win goal counts for half of what people expected of you: it knows the difficulty
  return L.map(id => { const t = T[id], mine = id === S.me, r = rankOf(S, id), n = t.w + t.l, E0 = n / 2 + ((e[id] || 0) - n / 2) * .85, x = mine ? (E0 - (S.gx === undefined ? D.exp : S.gx) + S.exp + (inCC(S) ? .5 : .2)) / 2 : E0, up = t.w - x, v = clamp(up, -2, 4.5) * .5 + (t.w - t.l) * .5 + (r < 26 ? (26 - r) / 25 * 2.3 : 0) + clamp((pre.indexOf(id) + 1 - r) / 40, -1, 1) + (t.cc ? .8 : 0) + Math.min(1.6, (big[id] || 0) * .4) + (t.l ? 0 : .8) - (mine ? had * .6 : 0) + (wxh(z, S.year, id, 77) - .5) * .8;
    return { t: id, w: t.w, l: t.l, e: Math.max(0, Math.round(x)), r, up, v, ok: n > 6 && t.w / n >= .7 && (up >= 1 || !t.l) }; }).filter(x => x.ok || x.t !== S.me && x.w > x.l).sort((a, b) => b.ok - a.ok || b.v - a.v);
}
// Nobody wins it with a record that is a full game or more behind one of the other three.
function cyFair(l) { const g = x => (x.w - x.l) / 2, top = Math.max(...l.map(g)), i = l.findIndex(x => top - g(x) < 1); return i > 0 ? [l[i], ...l.filter((_, j) => j !== i)] : l; }
function cotyVote(S) {
  if (cyNow(S)) return; const l = cyFair(cotyRace(S).slice(0, 4)); if (l.length < 4) return; const u = [S.coach], who = t => { let n = hcName(S, t); for (let k = 1; u.includes(n); k++) n = hcName(S, t + 1000 * k); u.push(n); return n; }; /* never the same name twice */ S.coty = { y: S.year, lv: +(me(S).lv === 2), win: l[0].t, l: l.map(({ t, w, l, e, r }) => ({ t, n: t === S.me ? S.coach : who(t), w, l, e, r, ...(t === S.me && { mine: 1 }) })) }; if (cyWon(S)) say(S, `You are the ${CYP.a}!`);
}
// The best player in the country is yours: the best open recruits hear it, and everyone who plays his position hears it louder. A recruit gets one of the two. Half of it for the smaller award.
function hzPay(S) {
  const w = S.hz.win, half = v => /^Heis/.test(w.a) ? v : Math.ceil(v / 2), n = half(HZP.five), pn = half(HZP.pos), open = S.board.filter(r => r.st === 'open' && r.i < 100 && !(r.i >= 70 && blocked(S, r))).sort((a, b) => worth(S, b) - worth(S, a)), Q = open.filter(r => r.pos === w.pos).slice(0, HZP.most), L = open.slice(0, 5).filter(r => !Q.includes(r));
  S.hz.pay = { n, k: L.length, pn, pk: Q.length }; if (L.length + Q.length) say(S, `Recruits saw ${w.n} win the ${w.a}. The phones are ringing.`); for (const r of L) warm(S, r, n); for (const r of Q) warm(S, r, pn); for (const r of [...Q, ...L]) decide(S, r);
}
// After every game: keep each player's line, update the records and note the special days.
function logGame(S, g) {
  book2(S); const bx = g.bx || {}; let team = [0, 0, 0]; for (const p of S.roster) { const o = bx[p.id]; if (!o) continue; p.lg = { ...o, o: g.opp, u: g.us, h: g.them }; const c = careerOf(S, p); for (const k of RK) { if (o[k] < 0) { giveBack(S, k + '.s', p.st[k], p); giveBack(S, k + '.c', c[k], p); } setRec(S, k + '.g', o[k], p); setRec(S, k + '.s', p.st[k], p); setRec(S, k + '.c', c[k], p); } team[0] += o.pa || 0; team[1] += o.pc || 0; team[2] += o.pi || 0; if (o.pa >= 10 && o.pa === o.pc) flag(S, 'perfect'); if (o.cy >= 150) flag(S, 'cy150'); if (p.pos === 'QB' && o.ry >= 50) flag(S, 'qb50'); if (o.sk >= 3) flag(S, 'sk3'); }
  recWeek(S); const n = g.tds || 0; for (const k of [3, 5, 8]) if (n >= k) flag(S, 'td' + k); if (g.us >= 50) flag(S, 'pts50'); if (!g.them) flag(S, 'shut'); if (!g.win) return; if (g.ot) flag(S, 'ot'); if ((g.low || 0) <= -14) flag(S, 'back14'); if (g.us - g.them >= 35) flag(S, 'blow'); if (g.us - g.them < 4) flag(S, 'close'); if (team[0] && !team[2] && !g.lost) flag(S, 'clean');
  const st = starters(S); if (!st.QB[0]) flag(S, 'noqb'); if (!S.roster.some(p => p.ovr >= 80)) flag(S, 'nostar'); const r = seenRank(S, g.opp); if (r <= 10) flag(S, 'top10'); if (r === 1) flag(S, 'top1');
}
// Did a quarterback do more with his legs than with his arm?
const ranIt = s => !!s && (s.ry || 0) * .1 + (s.rt || 0) * 6 > (s.py || 0) * .04 + (s.pt || 0) * 4;
function credit(S, call, res, td, who, air) {
  const s = starters(S), q = s.QB[0], g = S.g;
  const wo = k => { me(S)[k] = (me(S)[k] || 0) + res.y; }; // yards by a walk-on belong to nobody, but the team gained them
  if (call === 'run') { const b = who === 'qb' ? q : s.RB[0]; if (!b) wo('wr'); add(S, b, 'ra', 1); add(S, b, 'ry', res.y); add(S, b, 'lr', res.y); setRec(S, 'lr.p', res.y, b); if (res.to) add(S, b, 'fu', 1); if (td) { add(S, b, 'rt', 1); setRec(S, 'tr.p', res.y, b); if (who === 'qb') flag(S, 'qbtd'); } g.star = b && b.n; return; }
  if (res.r === 'sack') return add(S, q, 'ps', 1); add(S, q, 'pa', 1); if (res.to === 2) return add(S, q, 'pi', 1); if (res.r === 'inc') return; if (res.to && !who) return add(S, q, 'fu', 1);
  const c = who ? { wr1: s.WR[0], wr2: s.WR[1], te: s.TE[0], rb: s.RB[0] }[who] : aimAt(s, call === 'deep' ? [...s.WR, ...s.WR, ...s.TE] : [...s.WR, ...s.TE, ...s.TE], rnd(S));
  if (!q) wo('wp'); add(S, q, 'pc', 1); add(S, q, 'py', res.y); add(S, q, 'lp', res.y); add(S, c, 'cy', res.y); add(S, c, 'cr', 1); add(S, c, 'lc', res.y); setRec(S, 'lp.p', res.y, q || c, q && c); if (air) setRec(S, 'la.p', air, q || c, q && c); if (res.to) add(S, c, 'fu', 1); if (td) { setRec(S, 'tp.p', res.y, q || c, q && c); add(S, q, 'pt', 1); add(S, c, 'ct', 1); } g.star = c && c.n;
}
// How often a tackle hurts a quarterback who runs. A sack: .02.
const QBHURT = .028;
// How much the defense waits for him by now, 0 to 1: nothing after one run today, all of it after seven.
const spyOf = (S, q) => clamp(((q && S.g.bx && S.g.bx[q.id] || {}).ra - 1 || 0) / 6, 0, 1);
const kickOf = g => wxLeg(g.pos > 72 ? g.u.k : g.u.kl || g.u.k, g.pos, wxKick(g));
const fgP = (k, pos) => clamp(1.12 - Math.pow((117 - pos) / 62, 2) * .62 + (k - 70) / 220, .05, .98);
// Possession changes hands.
function endPoss(S, _, pos) {
  const g = S.g; if (g.ot) otFill(g); g.down = 1; g.togo = 10; g.side = g.side === 'O' ? 'D' : 'O'; g.pos = clamp(Math.round(pos), 3, 95); g.turned = 1;
  if (g.ot && !(g.pat && tryOn(g))) turnOT(S);
}
/* Overtime, the college rules. Each team gets one possession from the 25. Still tied: another one, and the team that was second goes first. From the second one on a touchdown is followed by a try for two,
   from the third on there are only tries for two, one each from the 3. As soon as the second team leads, or can no longer catch up, it is over.
   g.ot which one, g.of who has the ball first in it, g.half the second turn is on, g.tt tries for two only, g.ob the score when this turn began, g.ox what the turns of this overtime came to, g.why how it ended.
   g.toss: the coin has not been shown yet, 1 you won it and may choose, 2 they won it. g.tw who won it. */
const foe = s => s === 'O' ? 'D' : 'O';
// Works out what a game saved by an older version does not know. An overtime that began with drives, as all of theirs did, is played out with drives.
function otFill(g) {
  if (g.of) { g.ox = g.ox || []; g.ob = g.ob || [g.us, g.them]; return; } const w = g.pat ? 'O' : g.side, p = g.pat && !g.tt ? 6 : 0, d = Math.abs(g.us - p - g.them); g.of = g.half ? foe(w) : w; g.tt = 0; g.ob = [g.us - p, g.them]; g.ox = g.half ? [{ s: g.of, p: d, k: d > 5 ? 'td' : d === 3 ? 'fg' : 'none' }] : [];
}
// What the turn that just ended came to: whose it was, its points, and how it ended.
function otGot(g) { const s = g.half ? foe(g.of) : g.of, b = g.ob, p = s === 'O' ? g.us - b[0] : g.them - b[1], q = s === 'O' ? g.them - b[1] : g.us - b[0], t = g.last || ''; return { s, p, k: g.tt ? p ? 'two' : 'no' : p > 5 ? 'td' : p ? 'fg' : q ? 'saf' : /ntercept/.test(t) ? 'int' : /umble/.test(t) ? 'fum' : /field goal/.test(t) ? 'fgx' : 'downs' }; }
function turnOT(S) { // a turn is over: now the other team, the next overtime, or the end
  const g = S.g, was = (otFill(g), g.half ? foe(g.of) : g.of), last = foe(g.of); g.side = foe(was); pulse(S); g.ox[g.half ? 1 : 0] = otGot(g); g.pat = g.toss = 0; const m = g.us - g.them;
  if (g.half ? m : last === 'O' ? m > 0 : m < 0) return over(S);
  g.half = !g.half; if (!g.half) { g.ot++; g.of = last; g.ox = []; g.tt = g.ot > 2 ? 1 : 0; }
  g.side = g.half ? foe(g.of) : g.of; g.ob = [g.us, g.them]; g.kr = 0; g.down = 1; g.togo = g.tt ? 3 : 10; g.pos = g.tt ? 97 : 75; if (g.side === 'O') { if (g.tt) g.pat = 2; newLook(S); } else if (g.tt) rnd(S); pulse(S);
}
// The coin toss. Who wins it nearly always plays defense first, to know what is needed. If you win it you may choose; until then, and when nobody asks you, you play defense first too.
function tossOT(S) { const g = S.g; g.tw = foe(g.side); if (g.tw === 'D' && luck(S, 7) < .04) g.side = 'D'; g.of = g.side; g.toss = g.tw === 'O' ? 1 : 2; g.tt = 0; g.ox = []; g.ob = [g.us, g.them]; }
function pickOT(S, s) { const g = S.g; if (!g || g.over || !g.toss) return; if (g.toss === 1) { g.of = g.side = s === 'O' ? 'O' : 'D'; if (g.side === 'O') newLook(S); } g.toss = 0; }
// The kick is not allowed, or cannot help.
const mustTwo = g => !!g.ot && (g.ot > 1 || g.half && g.us - g.them === -2);
// Fourth down in overtime: nobody punts, and a field goal is no use to a team that needs a touchdown. d: the lead of the team with the ball.
const otNoFg = (g, d) => !!g.ot && !!g.half && d < -3, otGo = (g, d, pos) => pos <= 60 || otNoFg(g, d);
const fourthOT = S => { const g = S.g; return call(S, otGo(g, g.us - g.them, g.pos) || g.togo <= 1 && !g.half ? g.togo > 6 ? 'deep' : g.togo > 2 ? 'short' : 'run' : 'fg'); };
function theirShot(S) { // their try from the 3
  const g = S.g, ok = luck(S, 4) < twoPc(g.oOff, (g.u.rd + g.u.pd) / 2), txt = ok ? 'Their two-point try is good.' : 'Their two-point try fails!'; if (ok) g.them += 2; logp(g, txt, ok ? -1 : 2); turnOT(S); return { d: 'base', from: 97, to: ok ? 100 : 98, n: 1, sec: 0, txt, ok, pat: null };
}
// One plain line before a turn: [what happened, what is needed now].
function otNeed(g) {
  const O = g.side === 'O', d = g.us - g.them, a = Math.abs(d); if (g.tt) return !g.half ? O ? ['You try first', 'Then they get their try.'] : ['They try first', 'Then you get your try.'] : O ? d ? ['They made it', 'Score, or it is over.'] : ['They did not make it', 'Score and you win.'] : d ? ['You made it', 'Stop them and you win.'] : ['You did not make it', 'Stop them, or it is over.'];
  if (!g.half) return O ? ['Your ball first', 'Then they get one turn.'] : ['They have the ball first', 'Then you get your turn.'];
  return O ? !d ? ['They did not score', 'Any score wins it for you.'] : [`They scored ${a}`, a > 3 ? 'You need a touchdown to stay alive.' : 'A field goal ties it. A touchdown wins it.'] : !d ? ['You did not score', 'Any score wins it for them.'] : [`You scored ${a}`, a > 3 ? 'Stop them and you win.' : 'A field goal ties it. A touchdown wins it for them.'];
}
// Why it ended, in one sentence. OTX: a turn without points, when it came first (yours, theirs) and when it came last.
const OTX = { int: ['Interception', 'You pick off their pass', 'an interception', 'your interception'], fum: ['Lost fumble', 'You recover their fumble', 'a lost fumble', 'a fumble recovery'], fgx: ['Missed field goal', 'They miss a field goal', 'a missed field goal', 'their missed field goal'], downs: ['Stopped on fourth down', 'You stop them on fourth down', 'a stop on fourth down', 'your stop on fourth down'], none: ['No score', 'No score for them', 'no score', 'no score'] };
function otWhy(g) {
  const n = g.ot, w = g.us > g.them ? 'O' : 'D', [a, b] = g.ox || [], at = n < 2 ? 'in overtime' : `in the ${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'} overtime`, my = s => s === 'O' ? 'your' : 'their', up = s => s[0].toUpperCase() + s.slice(1), nm = { td: 'touchdown', fg: 'field goal' };
  if ([a, b].some(q => q && q.k === 'saf')) return `A safety ends it ${at}.`; if (!a || !b) return `It ends ${at}.`; const x = a.s === w ? a : b, y = x === a ? b : a;
  if (x.k === 'two') return `${up(my(w))} try for 2 is good, ${my(foe(w))}s is not. That decides it ${at}.`;
  if (!y.p) return x === b ? `${OTX[a.k][+(a.s === 'D')]}, then ${my(w)} ${nm[b.k]} wins it ${at}.` : `${up(my(w))} ${nm[a.k]}, then ${OTX[b.k][2 + (b.s === 'D')]} ${w === 'O' ? 'wins' : 'ends'} it ${at}.`;
  if (x.k !== y.k) return `${up(my(w))} ${nm[x.k]} beats ${my(foe(w))} ${nm[y.k]} ${at}.`;
  return x === b ? `Both score a touchdown. ${up(my(w))} ${x.p > 7 ? 'try for 2' : 'extra point'} wins it ${at}.` : `Both score a touchdown. ${up(my(foe(w)))} try after it fails ${at}.`;
}
// Runs the clock after a play and handles the end of each quarter. on: a drive of theirs goes on into the next quarter and takes the rest of its time there.
function tick(S, sec, on) {
  const g = S.g; if (g.over) return; pulse(S); if (!g.ot) { g.clk -= sec; if (g.clk <= 0) { const len = lenOf(S), rest = on && g.q % 2 ? -g.clk : 0; g.clk = 0; if (g.pat && tryOn(g)) return; g.pat = 0;
    if (g.q === 4) { if (g.us !== g.them) return over(S); g.ot = 1; g.kr = 0; g.half = false; g.side = chance(S, .5) ? 'O' : 'D'; g.pos = 75; g.down = 1; g.togo = 10; g.turned = 1; g.brk = 'Overtime'; tossOT(S); }
    else { g.q++; if (g.q === 3) for (const k in g.qw) { g.qw[k].t *= .5; g.qw[k].h *= .6; } g.clk = Math.max(PLAY, len - rest); g.brk = g.q === 3 ? 'Half time' : `End of quarter ${g.q - 1}`; if (g.q === 3) { g.side = g.recv === 'O' ? 'D' : 'O'; g.pos = 25; g.down = 1; g.togo = 10; g.turned = 1; g.kr = g.side === 'O' ? 1 : 0; } } } }
  if (g.side === 'O' && !g.over) newLook(S);
}
function over(S) { const g = S.g; low(g); g.over = 1; g.win = g.us > g.them ? 1 : 0; if (g.ot) g.why = otWhy(g); if ((g.hand || 0) >= 6) { const m = g.us - g.them; S.adapt = clamp((S.adapt || 0) + (m >= 14 ? 1.5 : m > 0 ? 1 : m > -14 ? -1 : -1.5), -4, 3); } }
// What the hands-on play needs from the current game. The defense adapts to how the player has been doing.
function handOpts(S, c, set) { const g = S.g, s = starters(S), w = walkOf(S), tired = p => p && !rested(S) && (g.q === 4 || g.ot) ? Math.max(0, 74 - aval(p, 'Stamina', w)) / 7 : 0, v = (p, n) => aval(p, n, w) - tired(p) + callUp(S), oc = S.oc ? OCS[S.oc.k] : 0, b = k => gives(S, 'oc').up + (oc ? oc[k] * S.oc.lv : 0), late = g.q === 4 && Object.values(s).flat().some(p => p.tr === 'Clutch') ? 3 : 0; return { form: g.fm ? ['uc', 'gun', 'pis'][(g.log.length - 1) % 3] : undefined, los: g.pos, togo: g.togo, call: c, set, show: g.show, real: g.real, qb: v(s.QB[0], 'Accuracy') + late + (b('short') + b('deep')) / 2, arm: aval(s.QB[0], 'Arm strength', w) + late, legs: v(s.QB[0], 'Stamina'), spy: spyOf(S, s.QB[0]), fit: aval(s.QB[0], 'Stamina', w), wear: wearOf(S), miss: g.mis || 0, poise: v(s.QB[0], 'Poise') + late + gives(S, 'oc').line, rb: v(s.RB[0], 'Speed') + b('run'), wr1: v(s.WR[0], 'Route running') + b('deep'), wr2: v(s.WR[1], 'Route running') + b('deep'), te: v(s.TE[0], 'Route running') + b('short'), ol: v(s.OL[0], 'Pass block') + gives(S, 'oc').line, olr: v(s.OL[0], 'Run block') + b('run') * .5, sec: v(s.RB[0], 'Ball security'), at: { wr1: [v(s.WR[0], 'Speed'), v(s.WR[0], 'Catching'), v(s.WR[0], 'Strength'), aval(s.WR[0], 'Stamina', w)], wr2: [v(s.WR[1], 'Speed'), v(s.WR[1], 'Catching'), v(s.WR[1], 'Strength'), aval(s.WR[1], 'Stamina', w)], te: [v(s.TE[0], 'Speed'), v(s.TE[0], 'Catching'), v(s.TE[0], 'Strength'), aval(s.TE[0], 'Stamina', w)], rb: [v(s.RB[0], 'Speed') + b('run'), v(s.RB[0], 'Hands'), v(s.RB[0], 'Power') + b('run'), aval(s.RB[0], 'Stamina', w)] }, rush: g.oDef, cover: g.oDef, qs: (g.opp + 1) * 613 + S.year * 131, lvl: dif(S).lvl - EASE(S), hard: dif(S).lvl, wx: wxNow(g) }; }
// Kickoff returns. The receiver in the second spot runs them back; a simulated kickoff is a touchback at the 25.
const returner = S => { const s = starters(S); return s.WR[1] || s.RB[0] || s.WR[0]; };
function retOpts(S) { const g = S.g, p = returner(S), w = walkOf(S); return { ret: aval(p, 'Speed', w), pow: aval(p, p && p.pos === 'RB' ? 'Power' : 'Strength', w), fit: aval(p, 'Stamina', w), block: w * .5 + (starters(S).LB[0] ? starters(S).LB[0].ovr : w) * .5, cover: g.oDef, lvl: dif(S).lvl - EASE(S), wx: wxNow(g) }; }
// out: { x, td, to, sec } from the hands-on return, x being the yard line where it ended.
function kickRet(S, out) {
  const g = S.g; if (!g || g.over || !g.kr) return null; g.kr = 0; const p = returner(S), n = p ? p.n : 'Walk-on', x = clamp(Math.round(out.x), 1, 99); if (!out.tb && (out.td || out.x > 0)) { const y = Math.max(0, Math.round((out.td ? 100 : x) - (out.x0 || 0))); add(S, p, 'kr', y); add(S, p, 'kn', 1); add(S, p, 'lq', y); setRec(S, 'lq.p', y, p); book2(S); S.ct.mq = Math.max(S.ct.mq || 0, y); } let txt;
  if (out.td) { g.us += 6; g.pat = 1; add(S, p, 'kt', 1); tick1(S, 'td'); g.tds = (g.tds || 0) + 1; flag(S, 'krtd'); txt = `Kick return touchdown! ${n} goes all the way.`; logp(g, txt, 2); hzMoment(S, Math.max(0, Math.round(100 - (out.x0 || 0))), [[p, 3]]); endPoss(S, 'D', 25); }
  else if (out.tb || out.x <= 0) { g.pos = 25; g.down = 1; g.togo = 10; txt = 'Touchback. Your ball at the 25.'; logp(g, txt, 0); }
  else if (out.to) { add(S, p, 'fu', 1); g.lost = 1; txt = 'Fumble on the return! They recover.'; logp(g, txt, -1); endPoss(S, 'D', 100 - x); }
  else { g.pos = x; g.down = 1; g.togo = Math.min(10, 100 - x); txt = `${n} returns it to ${x > 50 ? 'their ' + (100 - x) : x === 50 ? 'midfield' : 'the ' + x}.`; logp(g, txt, x > 39 ? 1 : 0); }
  if (!out.tb && !out.td && out.x > 0) ding(S, p, .008); tick(S, out.tb ? 0 : out.sec ? Math.ceil(out.sec) : PLAY); return { txt };
}
const low = g => { g.low = Math.min(g.low || 0, g.us - g.them); };
const logp = (g, t, good) => { low(g); g.log.unshift({ t, good, s: `${g.us}-${g.them}` }); g.last = t; };
// Called on offense. call: run | short | deep | fg | punt
// ext is the outcome of a hands-on play: {r, y, to, spot, who, note}. Without it the engine rolls the result.
// ext.sec is how long a hands-on play took on the clock.
function call(S, c, ext) {
  const g = S.g; runoff(S); const x = callPlay(S, c, ext); if (!x || g.over) return x; const q = g.q; tick(S, c === 'fg' ? 3 : c === 'punt' ? 4 : ext && ext.sec ? Math.max(1, Math.ceil(ext.sec)) : PLAY);
  if (runs4(S, g, x, ext, q)) { g.ro = RUNOFF; if (!ext && !(inHurry(S) && stopRun(S, 1))) runoff(S); }
  if (x.td && !ext) pat(S); if (c === 'fg' && x.ok) osDue(S, q); return x;
}
// Why a throw missed, in a word or two. ext.bad comes from play.js; without it the ball went where it was aimed.
const WHY = { long: 'Overthrown.', short: 'Underthrown.', behind: 'Thrown behind him.', lead: 'Too far in front.', wide: 'Thrown wide.', rushed: 'Rushed throw.', hit: 'Hit as he threw.', wind: 'The wind took it.' }, why = x => !x ? '' : x.to === 2 ? x.bad && WHY[x.bad] ? ' ' + WHY[x.bad] : '' : x.bad && /off|oob|reach/.test(x.note) ? WHY[x.bad] : { 'off target': 'Nobody there.', reach: 'Just out of reach.' }[x.note] || '';
function callPlay(S, c, ext) {
  const g = S.g; if (g && g.pat) pat(S); if (!g || g.over || g.side !== 'O') return null; g.kr = g.tos = 0; const from = g.pos;
  if (c === 'fg') { const ok = ext ? ext.ok : chance(S, fgP(kickOf(g), g.pos)), d = 117 - g.pos, kp = starters(S).K[0]; add(S, kp, 'fa', 1); if (ok) { g.us += 3; add(S, kp, 'fg', 1); add(S, kp, 'fy', d); add(S, kp, 'lk', d); setRec(S, 'lk.p', d, kp); book2(S); S.ct.mk = Math.max(S.ct.mk || 0, d); } logp(g, `${d}-yard field goal is ${ok ? 'good' : 'no good'}.`, ok); endPoss(S, 'D', ok ? 25 : 100 - g.pos); return { c, from, to: 100, ok, txt: g.last }; }
  if (c === 'punt') { const d = Math.round(norm(S, 41, 6) - wxKick(g) * .8); logp(g, `Punt, ${d} yards.`, 0); endPoss(S, 'D', Math.max(100 - (from + d), 12)); return { c, from, to: Math.min(100, from + d), txt: g.last }; }
  const late = g.q === 4 || g.ot, cl = late && Object.values(starters(S)).flat().some(p => p.tr === 'Clutch') ? 3 : 0, look = g.real, fooled = g.show !== g.real;
  if (ext) { g.hand = (g.hand || 0) + 1; if (c !== 'run' && ext.r !== 'sack') g.mis = ext.bad ? Math.min(2, (g.mis || 0) + 1) : 0; } // mis: bad balls in a row, see MISS in play.js
  const r = ext ? { y: ext.y, r: ext.r, to: ext.to } : snap(S, c, g.u, { rd: g.oDef, pd: g.oDef }, look, cl); if (r.r !== 'inc') r.y = clamp(r.y, -from, r.to ? 99 - from : 99); let to = Math.min(100, from + r.y), txt; const td = !r.to && to >= 100; if (td) r.y = 100 - from; g.star = ''; credit(S, c, r, td, ext && ext.who, ext && ext.air); if (td) { tick1(S, 'td'); g.tds = (g.tds || 0) + 1; } if (r.to) g.lost = 1; if (r.r !== 'inc' && r.r !== 'sack' && !r.to) { const k = c === 'run' ? 'mr' : 'mp'; book2(S); tick1(S, k + 'n'); S.ct[k] = Math.max(S.ct[k] || 0, r.y); }
  { const s = starters(S), hit = r.r === 'sack' || ext && ext.hit; if (c !== 'run') { const w = qbw(S); if (r.r !== 'sack') w.t++; if (hit) w.h++; if (hit) ding(S, s.QB[0], r.r === 'sack' ? .02 : .008); } const own = c === 'run' && ext && ext.who === 'qb', safe = own && /slide|oob/.test(ext.note); if (own && !safe && !td) qbw(S).h += .5; if (g.star && !td && !r.to) ding(S, S.roster.find(p => p.n === g.star), own ? safe ? 0 : QBHURT : .007); ding(S, s.OL[0], .0016); } const who = g.star || 'Walk-on';
  if (r.to) { txt = r.to === 1 ? 'Fumble! Defense recovers.' : 'Intercepted!' + why(ext); logp(g, txt, -1); endPoss(S, 'D', 100 - (ext ? clamp(Math.round(ext.spot), 2, 98) : r.to === 2 ? Math.min(98, from + (c === 'deep' ? 20 : 7)) : to)); }
  else if (td) { g.us += 6; g.pat = 1; txt = c === 'run' && ext && ext.who === 'qb' ? `Touchdown! ${who} runs it in, ${r.y} yard${r.y === 1 ? '' : 's'}.` : `Touchdown! ${who}, ${r.y} yard${r.y === 1 ? '' : 's'}.`; logp(g, txt, 2); { const b = S.roster.find(p => p.n === g.star); hzMoment(S, r.y, c === 'run' ? [[b, 1]] : [[starters(S).QB[0], 0], [b, 2]]); } endPoss(S, 'D', 25); }
  else {
    if (to <= 0) { g.them += 2; txt = 'Safety.'; logp(g, txt, -1); endPoss(S, 'D', 40); return { c, from, to: 0, r, txt }; }
    g.pos = to; g.togo -= r.y; txt = r.r === 'inc' ? (why(ext) || ext && { dropped: 'Dropped.', 'broken up': 'Broken up.', tipped: 'Tipped away.', oob: 'Thrown out of bounds.', line: 'Caught out of bounds.' }[ext.note] || 'Incomplete.') : r.r === 'sack' ? `Sacked for ${r.y}.` : c === 'run' && ext && ext.who === 'qb' ? `${who} ${ext.note === 'slide' ? r.y > 0 ? 'slides after' : 'slides for' : 'runs for'} ${r.y}.` : `${who} for ${r.y}.`;
    if (g.togo <= 0) { g.down = 1; g.togo = Math.min(10, 100 - g.pos); txt += ' First down.'; } else g.down++;
    if (fooled && !ext) txt += ' The look was a disguise.'; logp(g, txt, r.y > 9 ? 1 : 0);
    if (g.down > 4) { txt += ' Turnover on downs.'; g.last = txt; endPoss(S, 'D', 100 - g.pos); }
  }
  return { c, from, to, r, td, txt };
}
// Called on defense: one call sets the whole drive. d: box | base | shell
// How long their drive takes: THEM seconds a play, and never a whole quarter. The screen counts down by the same number. fix: so much was gone at its play, the rest comes on top.
const driveT = (S, n, fix) => fix ? Math.max(1, Math.round(fix.t), Math.min(Math.round(fix.t + (n - fix.n) * THEM), lenOf(S) - 15)) : Math.min(Math.round(n * THEM), lenOf(S) - 15);
// A half ends at 0:00: only a play that started before it counts. fits: how many of theirs that are, with this much on the clock.
const fits = left => Math.ceil(left / THEM);
// They are ahead and you cannot stop the clock often enough any more: they take a knee.
const knee = S => { const g = S.g; return !g.ot && g.q === 4 && !redo && g.them > g.us && g.clk > 0 && g.clk <= 3 * (THEM - tempo(S)[0]); };
// What they did after 0:00 never happened. x.v keeps it, because a timeout of yours may still give them the time.
function tooLate(S, x, us, them, left) {
  const g = S.g, q = x.pl[fits(left) - 1]; x.v = [g.them, x.pat, x.txt, g.log[0].t, g.us, x.to]; g.them = them; g.us = us; x.pat = null; x.txt = 'They run out of time.'; x.ld = q ? q[1] : 0; if (q) x.to = clamp(q[0] + q[5], 1, 99); g.log[0].t = x.txt; g.log[0].s = `${g.us}-${g.them}`;
}
// Their last play began in time and ended after 0:00. The kick that follows is good all the same, a punt never happens. x.w0 keeps the usual words, because a timeout of yours may still give them the time. x.ld: the down of the last play that counted.
function atGun(S, x, clk) {
  const g = S.g, was = x.txt; if (x.w0) { x.txt = x.w0; x.w0 = 0; x.ld = 0; }
  if (x.sec >= clk) { const punt = /^Stop! They punt/.test(x.txt), t = punt ? 'They run out of time.' : x.txt.replace(/^(They settle for a field goal) after \d+ plays?\.$/, '$1 as time runs out.').replace(/^(Their field goal misses)!$/, '$1 as time runs out!'); if (t !== x.txt) { x.w0 = x.txt; x.txt = t; if (punt) x.ld = 3; } }
  if (x.txt !== was) g.log[0].t = x.txt;
}
// Each of their drives counts, and the points of it: dr, dp. allowed: a bad defense sees few drives, because each is long. So the others are shown with as many as yours saw: what to multiply their points allowed by, with avg their average and PAR points a drive. Two usual games are mixed in, since a few drives say little.
const PAR = 1.95, allowed = (S, avg, n) => { const t = me(S); return t.dr && avg ? clamp((t.dr + 2 * lgf(S, 'dr')) / (n + 2) * PAR / avg, .6, 1.4) : 1; };
function defend(S, d, to) { const a = S.g ? S.g.them : 0, x = defend0(S, d, to), g = S.g; if (x && !x.kn && g && !g.ot) { const t = me(S); t.dr = (t.dr || 0) + 1; t.dp = (t.dp || 0) + Math.max(0, g.them - a); } return x; }
function defend0(S, d, to) { const fix = redo, g = S.g; if (g && g.pat) pat(S); if (!g || g.over || g.side !== 'D') return null; g.os = g.tos = 0; if (g.tt) return theirShot(S); const us = g.us, them = g.them, left = g.clk, q = g.q, ot = g.ot, x = drive(S, d), st = starters(S), hit = [...st.DL, ...st.LB, ...st.DB], need = x.sec = driveT(S, x.n, fix); if (!ot && q % 2 === 0 && !x.kn) { if (need - THEM >= left) tooLate(S, x, us, them, left); atGun(S, x, left); } if (!g.over) { if (hit.length) ding(S, pick(S, hit), .0011 * x.n * hit.length); if (to && !ot && !x.kn) { x.b = them; x.at = { seed: S.seed, adapt: S.adapt, g: JSON.stringify(g) }; } tick(S, need, 1); if (!ot && q === 4 && g.them > them) theirOs(S); } return x; }
// redo: play this drive again up to play n and change how that one ended (see refDrive).
let redo = null;
function drive(S, d) {
  const g = S.g; if (!g || g.over || g.side !== 'D') return null;
  let pos = g.pos, down = 1, togo = 10, n = 0, runs = 0, tr = null; const pl = [], from = pos, off = { run: g.oOff, short: g.oOff, deep: g.oOff }, nz = noise(S), def = { rd: g.u.rd + nz, pd: g.u.pd + nz, hk: g.u.hk }, ds = starters(S), D7 = [...ds.DL, ...ds.LB, ...ds.LB, ...ds.DB], tight = (g.hole || 0) * SHORT[1]; let txt, near = 0;
  if (knee(S)) { n = fits(g.clk); txt = 'They take a knee.'; logp(g, txt, 0); endPoss(S, 'O', 25); g.plays = (g.plays || 0) + n; return { d, from, to: Math.max(1, from - n), n, dn: n, pl, txt, pat: null, kn: 1 }; }
  for (; ;) {
    if (down > 4) { txt = 'Stop! They fail on fourth down.'; logp(g, txt, 2); endPoss(S, 'O', 25); break; } if (down === 4 && !(g.ot && otGo(g, g.them - g.us, pos))) { if (pos > 60) { const ok = chance(S, fgP(wxLeg(70, pos, wxKick(g, 1)), pos)); if (ok) g.them += 3; txt = ok ? `They settle for a field goal after ${n} play${n === 1 ? '' : 's'}.` : 'Their field goal misses!'; logp(g, txt, ok ? 0 : 1); endPoss(S, 'O', ok ? 25 : 100 - pos); g.kr = ok && !g.ot ? 1 : 0; break; } txt = `Stop! They punt after ${n} play${n === 1 ? '' : 's'}.`; logp(g, txt, 1); endPoss(S, 'O', Math.max(100 - Math.round(pos + 41 - wxKick(g, 1) * .8), 12)); break; }
    if (g.home === true) { const z = noise(S, { down, togo, pos, clk: g.clk - n * PLAY }); def.rd = g.u.rd + z; def.pd = g.u.pd + z; near = 0; } // louder on third and fourth down
    const cover = pos >= SHORT[0] ? tight : 0; def.rd += cover - near; def.pd += cover - near; near = cover;
    n++; const c = chance(S, clamp(g.lean + (togo < 4 ? .2 : togo > 9 ? -.12 : 0), .1, .9)) ? 'run' : chance(S, .68) ? 'short' : 'deep'; if (c === 'run') runs++;
    const r = snap(S, c, off, def, chance(S, .8) ? d : 'base'); pl.push([pos, down, togo, c, r.r, r.y, r.to]);
    const fix = redo; if (fix && fix.n === n) { if (fix.k === 'side') { r.r = 'inc'; r.y = 0; } else if (fix.k === 'fum') { r.to = 1; pos += r.y - (c === 'deep' ? 18 : 4); } else r.y = 99 - pos; if (fix.end && !r.to) { txt = 'They run out of time.'; logp(g, txt, 1); endPoss(S, 'O', 25); break; } }
    if (r.to) { txt = r.to === 1 ? 'You recover a fumble!' : 'Interception! Your ball.'; logp(g, txt, 2); { const p = pick(S, ds[r.to === 1 ? 'LB' : 'DB'].concat(ds.DL)); add(S, p, 'tk', 1); add(S, p, r.to === 1 ? 'ff' : 'ic', 1); } endPoss(S, 'O', 100 - Math.min(97, pos + (c === 'deep' ? 18 : 4))); break; }
    if (r.r === 'sack') { const p = pick(S, ds.DL.length ? ds.DL : [null]); add(S, p, 'sk', 1); add(S, p, 'tt', 1); } else if (r.r !== 'inc' && D7.length && pos + r.y < 100 && chance(S, .14 + D7.length * .09)) add(S, pick(S, D7), 'tt', 1);
    pos += r.y; togo -= r.y; if (pos <= 0) { g.us += 2; txt = 'Safety! Two points.'; logp(g, txt, 2); endPoss(S, 'O', 35); break; }
    if (pos >= 100) { g.them += 6; tr = theirTry(S, driveT(S, n, redo)); txt = `They score a touchdown in ${n} play${n > 1 ? 's' : ''}.`; logp(g, txt + (tr ? tr.txt : ''), -1); endPoss(S, 'O', 25); g.kr = g.ot ? 0 : 1; break; }
    if (togo <= 0) { down = 1; togo = 10; } else down++;
  }
  g.runs = (g.runs || 0) + runs; g.plays = (g.plays || 0) + n; return { d, from, to: clamp(pos, 0, 100), pl, n, txt, dn: [n, down], pat: tr };
}
// After a touchdown the score stands at 6 and g.pat waits: 1 for the choice, 2 for a try for two that has been picked. The quarter and the game cannot end before it is done.
// On the last play of the game there is a try only if it can change who wins.
const tryOn = g => { const d = g.us - g.them; return !(g.ot ? g.half : g.q === 4 && g.clk <= 0) || d <= 0 && d >= -2; };
// The chart. d: the lead after the six points. Late in the game some leads are worth more than one point.
const goTwo = (g, d, last) => g.ot || last ? g.ot > 1 || d === -2 : g.q === 4 && [-12, -10, -5, -2, 1, 5, 12].includes(d);
// Kicks and rolled tries draw their luck from where the career's random line stands, without moving it on.
const luck = (S, k) => rnd({ seed: S.seed ^ Math.imul(k, 0x9E3779B1) }), foul = g => g.wx && g.wx.k !== 'clear' ? .03 * (g.wx.p || 0) : 0;
const patPc = k => clamp(.88 + (k - 50) / 45 * .11, .88, .99), patP = S => patPc(S.g.u.k || 60) - foul(S.g), twoPc = (o, d) => clamp(.45 + (o - d) / 220, .3, .6);
// how: kick | two. ext is the outcome of a try you played yourself.
function pat(S, how, ext) {
  const g = S.g; if (!g || g.over || !g.pat) return null; if (mustTwo(g)) how = 'two'; const q = g.q, two = how ? how === 'two' : g.pat === 2 || goTwo(g, g.us - g.them, g.q === 4 && g.clk <= 0), ok = two ? ext ? !!ext.td : luck(S, 2) < twoPc(Math.max(g.u.run, g.u.short), g.oDef) : luck(S, 1) < patP(S);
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
const wantOs = g => g.side === 'D' && g.clk <= (g.them - g.us > 8 ? 40 : 25), osSec = g => { g.clk -= Math.min(3, g.clk - 1); };
function onside(S) {
  const g = S.g; if (!g || g.over || !g.os || g.side !== 'D') return null; const ok = luck(S, 5) < onsideP(S); g.os = 0; osSec(g); if (ok) { g.side = 'O'; g.pos = 47; } else g.pos = 55; g.down = 1; g.togo = 10; g.kr = 0; g.turned = 1;
  const txt = ok ? 'You get the onside kick! Your ball at the 47.' : 'They fall on the onside kick at your 45.'; logp(g, txt, ok ? 2 : -1); if (ok) newLook(S); return { ok, txt };
}
function theirOs(S) {
  const g = S.g, d = g.us - g.them; if (g.over || g.ot || g.clk <= 0 || g.side !== 'O' || d <= 0 || d > 16 || g.clk > (d > 8 ? 30 : 15)) return; const ok = luck(S, 6) < .12; osSec(g); g.kr = 0; g.down = 1; g.togo = 10; g.tos = ok ? 1 : 2; if (ok) { g.side = 'D'; g.pos = 47; } else g.pos = 55;
  logp(g, ok ? 'They get their own onside kick at their 47.' : 'You fall on their onside kick at their 45.', ok ? -1 : 1);
}
/* ---------- close calls and the coach's challenge ---------- */
// The refs do not see everything. What really happened is what the play on the field gave; on a close one they may call something else, for you or against you. You may ask them to look again: one challenge a game, kept when you were right, two won ones at most.
// g.rv, the close call of the play that just ended, until it is answered: k what it is about (side a foot on the sideline, fum a knee before the ball came out, fd the first down, goal the goal line), D 1 in a drive of theirs, by 1 when they challenge, w 1 when the call is wrong,
// m how clear it is in yards, above zero when it is good for the team with the ball, t what to play instead, un what the call changed, n the length of the log, at the moment it happened, v the score to show, b what the booth says: 1 throw it, 2 leave it.
// g.cw, g.cl: challenges won and lost today, g.tc: they had theirs, g.co: how many close calls you were asked about (the first one of a day is more often right, so a flag thrown at everything wins less than a good eye). S.chw, S.chl: yours over the whole career. A simulated game has no close calls. All the luck here is drawn without moving the career's random line.
const canFlag = g => !g.cl && (g.cw || 0) < 2, missP = g => (g.q > 2 || g.ot ? .44 : .28) + (g.co ? .2 : 0), hair = z => .04 + Math.pow(z, 1.6) * .5, CLOSE = { over: .7, goal: .6, fd: .5, foot: .8, miss: 1.4, gl: 96 }, refZ = S => [41, 42, 43, 44, 45, 46].map(k => luck(S, k) * (k === 41 || k === 44 ? Math.max(1, lenOf(S) / 60) : 1)); // longer quarters do not mean more arguments
const momentOf = g => ({ dn: g.down, tg: g.togo, pos: g.pos, q: g.q, clk: g.clk, ot: g.ot });
// CLOSE, in yards: over how little a dive got across the goal line, goal how little was missing, fd a first down either way, foot how near the sideline, miss how far a ball was from his hands; gl: a touchdown of theirs from no further away than this.
// What the refs make of your play. over: by how much a dive made it, 99 for a man who ran in. u: how it really ended. f: x where the ball was, near how close the next defender was, dove, edge how far from the sideline, off how far the receiver was from the ball, bx where it came down, run how long he had it, who.
// It comes back with u, the call, or with nothing when there was nothing to argue about. gift: a call your way that nobody argues about.
function closeCall(S, c, u, f) {
  const g = S.g; if (!g || g.over || g.pat || g.tt || g.side !== 'O' || u.r === 'sack' || u.to === 2) return null; const mine = canFlag(g), they = !g.tc, z = refZ(S), miss = z[1] < missP(g), late = g.q > 2 || g.ot ? 1.3 : .7, h = hair(z[2]), line = g.pos + g.togo, theirs = z[1] < .24;
  const out = (k, w, m, call, t, by) => ({ k, c, w: w ? 1 : 0, m, u: call, t: w ? { ...t } : 0, by: by ? 1 : 0, at: momentOf(g), ...(u.note === 'slide' ? { sl: 1 } : 0) }), gone = { r: 'inc', y: 0, to: 0, hit: u.hit, note: 'line' };
  if (u.to) return mine && z[0] < .85 ? out('fum', miss, miss ? h : -h, u, { ...u, to: 0, note: 'tackle' }) : null;
  if (u.r === 'inc') { if (!mine || !(f.edge < CLOSE.foot && f.off < CLOSE.miss) || !/oob|dropped/.test(u.note) || z[0] > .9) return null; const y = clamp(Math.round(f.bx - g.pos), -9, 100 - g.pos); return out('side', miss, miss ? h : -h, gone, { r: c, y, to: 0, hit: u.hit, note: 'oob', who: f.who, ...(g.pos + y > 99 ? { td: 1 } : 0) }); }
  if (c === 'pass' && f.edge < CLOSE.foot && f.run < .9 && !u.td) { if (mine && z[0] < .24 * late) return out('side', 1, h, gone, u); return they && z[3] < .5 ? out('side', theirs, theirs ? -h : h, u, gone, 1) : null; }
  if (u.td) { const no = { ...u, td: 0, y: 99 - g.pos, note: 'tackle' }; if (!(f.over < CLOSE.over) || !(f.near < 2.5)) return null; const m = Math.max(.04, f.over); if (mine && z[0] < .4 * late) return out('goal', 1, m, no, u); return they && z[3] < .4 ? out('goal', 0, m, u, 0, 1) : null; }
  if (f.x > 99.5 - CLOSE.goal) return mine && z[0] < .75 ? out('goal', 0, Math.min(-.04, f.x - 99.5), u) : null;
  const d = f.x + .5 - line, made = u.y >= g.togo; if (line < 100 && Math.abs(d) < CLOSE.fd && made === d >= 0) {
    const p = [0, .05, .2, .5, .8][g.down]; if (!made) return mine && z[0] < p ? out('fd', 0, Math.min(-.04, d), u) : z[3] < .07 && they ? out('fd', 1, Math.min(-.04, d), { ...u, y: g.togo }, u, 1) : z[3] < .12 ? { k: 'fd', gift: 1, u: { ...u, y: g.togo } } : null; // now and then they give you one, and the others may complain
    if (mine && z[0] < p * .4 * late) return out('fd', 1, Math.max(.04, d), { ...u, y: g.togo - 1 }, u); return they && z[3] < .22 ? out('fd', 0, Math.max(.04, d), u, 0, 1) : null; }
  return null;
}
// What changed between a and b, as [path, old value], and how to put it back.
function changes(a, b, p = [], L = []) {
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k], o = v => v && typeof v === 'object'; if (x === y) continue; if (o(x) && o(y) && Array.isArray(x) === Array.isArray(y) && !(Array.isArray(x) && x.length !== y.length)) changes(x, y, [...p, k], L); else L.push(x === undefined ? [[...p, k]] : [[...p, k], x]); } return L;
}
const putBack = (S, L) => { for (const [p, ...v] of L) { let o = S; for (let i = 0; o && i < p.length - 1; i++) o = o[p[i]]; if (!o) continue; if (v.length) o[p[p.length - 1]] = v[0]; else delete o[p[p.length - 1]]; } };
// The call has been played: keep what it takes to undo it. was: the career as text, from before it. The coordinator in the booth sees it right 65, 78 or 90 times in a hundred.
function markCall(S, r, was) {
  const g = S.g, C = r.by ? 0 : r.D ? S.dc : S.oc, { u, ...q } = r, right = C && luck(S, 47) < [.65, .78, .9][clamp(C.lv, 1, 3) - 1]; g.rv = { ...q, b: !C ? 0 : right === !!r.w ? 1 : 2, un: changes(JSON.parse(was), S), n: g.log.length }; if (!r.by) g.co = (g.co || 0) + 1; if (!g.rv.v) g.rv.v = { us: g.us, them: g.them, q: g.q, clk: g.clk, ot: g.ot, side: 'O' }; return g.rv;
}
const noFlag = S => { if (S.g && S.g.rv) S.g.rv = 0; };
// The red flag. It counts at once: right, and the play goes the other way; wrong, and the challenge is gone.
function throwFlag(S) {
  const g = S.g, v = g && g.rv; if (!v) return null; g.rv = 0; if (v.n !== g.log.length) return null; const ok = v.w ? 1 : 0; if (ok) { putBack(S, v.un); g.rv = 0; }
  if (v.by) g.tc = 1; else if (ok) { g.cw = (g.cw || 0) + 1; S.chw = (S.chw || 0) + 1; } else { g.cl = 1; S.chl = (S.chl || 0) + 1; }
  let x = null; if (ok && v.D) { redo = v.t; x = defend(S, 'base', ...v.a || []); redo = null; } else if (ok) x = call(S, v.c, v.t); return { ok, v, x, txt: x ? x.txt : g.last };
}
// Their drive with the refs in it. A close call sits on one play of it (t.n): the touchdown, a catch at the sideline or a hit that shook the ball loose. If it is overturned, the same drive is played again up to there and goes on from the right call.
function refDrive(S, d, ...a) { // it takes what defend takes, and asks for it by its public name, so a test that steers E.defend still steers the drives
  const g = S.g; if (!g || g.over || g.side !== 'D' || g.tt || g.pat || !canFlag(g)) return API.defend(S, d, ...a); const z = refZ(S); if (z[0] > .22 && z[3] > .15) return API.defend(S, d, ...a);
  const was = JSON.stringify(S), o = { us: g.us, them: g.them, at: momentOf(g) }, miss = z[1] < missP(g), h = hair(z[2]), x = API.defend(S, d, ...a), L = (x && x.pl || []).slice(0, !o.at.ot && o.at.q % 2 === 0 ? fits(o.at.clk) : 99), free = q => q[0] + q[5] < 97 && !q[6], some = l => l.length ? L.indexOf(l[Math.floor(z[4] * l.length)]) + 1 : 0;
  const td = g.them - o.them > 5 && L.length && L[L.length - 1][0] >= CLOSE.gl, i = td && z[0] < .22 ? L.length : z[3] < .1 ? some(L.slice(0, -1).filter(q => free(q) && q[3] !== 'run' && q[3] === q[4] && q[5] > 5)) : z[3] < .15 ? some(L.filter(q => free(q) && q[4] !== 'inc' && q[4] !== 'sack' && q[5] > 0)) : 0; if (!i) return x;
  const k = td && z[0] < .22 ? 'goal' : z[3] < .1 ? 'side' : 'fum', q = L[i - 1], t = x.sec * i / x.n, m = o.at, over = !m.ot && t > m.clk && m.q % 2;
  const r = { k, D: 1, by: 0, a, w: miss ? 1 : 0, m: miss ? -h : h, t: { n: i, k, t, end: !m.ot && m.q % 2 === 0 && t >= m.clk ? 1 : 0 }, at: { ...m, pos: q[0], dn: q[1], tg: q[2], y: q[5], run: q[3] === 'run' ? 1 : 0 }, v: { us: o.us, them: o.them + (k === 'goal' ? 6 : 0), q: over ? m.q + 1 : m.q, clk: m.ot ? 0 : over ? lenOf(S) - t + m.clk : Math.max(0, m.clk - t), ot: m.ot, side: 'D' } };
  markCall(S, r, was); return x;
}
/* ---------- the clock between plays, timeouts, changed plays and the late field goal ---------- */
// A play of yours that ends in bounds, with the ball still yours, lets the clock run RUNOFF seconds more before the next snap. g.ro: those seconds, not taken off yet. The screen shows them go and you may stop them; whatever comes next takes them off, so closing the app saves nothing.
const RUNOFF = 4, runs4 = (S, g, x, ext, q) => !!x.r && !x.td && !x.r.to && x.r.r !== 'inc' && g.side === 'O' && !g.ot && g.q === q && g.clk > 0 && (ext ? ext.note !== 'oob' : luck(S, 8) > .2);
function runoff(S) { const g = S.g, n = g && g.ro; if (!n) return; g.ro = 0; if (!g.over) tick(S, n); }
// Two timeouts and four changed plays in each half, two changed plays in each overtime, where no clock runs. Nothing carries over. g.tm: which half it counts for, timeouts left, changes left. A game without it still has them all.
// v: a quarter and overtime to look at, when the screen is not as far as the game.
const TOUT = 10, spanOf = v => v.ot ? v.ot + 2 : v.q < 3 ? 1 : 2, tempo = (S, v) => { const m = S.g.tm, n = spanOf(v || S.g); return m && m[0] === n ? [m[1], m[2]] : n > 2 ? [0, 2] : [2, 4 + gives(S, 'oc').plays]; };
const spend = (S, i) => { const t = tempo(S); if (!t[i]) return 0; t[i]--; S.g.tm = [spanOf(S.g), ...t]; return 1; }, newPlay = S => spend(S, 1);
// Your timeout while the seconds run. used: how many of them had gone. At least one second stays on the clock.
// Until the next snap is over nobody is tired and a loud crowd on the road is quiet, and the quarterback's arm gets a part of what it lost back for good.
const rested = S => S.g.rst === S.g.log.length + 1;
function stopRun(S, used) {
  const g = S.g; if (!g || g.over || !g.ro || !spend(S, 0)) return 0; const n = Math.min(Math.max(0, Math.round(used)), g.ro, g.clk - 1); g.ro = 0; if (n > 0) tick(S, n);
  g.rst = g.log.length + 1; const w = qbw(S); w.t = Math.round(w.t * 7) / 10; w.h = Math.round(w.h * 7) / 10; return 1;
}
// Your timeout while they have the ball: their drive takes ten seconds less, but each of their plays still takes one. x is what defend(S, d, 0, 1) gave. x.at is the game as it stood before the clock ran, so whatever comes after it
// (the end of the half or the game, who wins, the coin toss, the onside kick) is worked out again. late: the screen is in the next quarter already, and the clock never goes back into the last one. Returns the seconds saved.
// A close call in that drive that is still to be answered moves with it: when it happened, and what it takes to undo it.
const saves = (x, clk, late) => x && x.at ? Math.max(0, x.sec - Math.max(x.n, late ? clk : 0, x.sec - TOUT)) : 0;
// Can n timeouts leave you time on the clock after their drive?
const inTime = (x, clk, n) => Math.max(x.n, x.sec - TOUT * n) < clk;
function stopClock(S, x, late) {
  const g = S.g, a = x && x.at; if (!g || !a) return 0; const b = JSON.parse(a.g), n = saves(x, b.clk, late), rv = g.rv && g.rv.D ? g.rv : 0; if (!n || !tempo(S, b)[0]) return 0;
  let was = 0; if (rv) { was = JSON.parse(JSON.stringify(S)); putBack(was, rv.un); }
  for (const k of ['tm', 'cw', 'cl', 'tc', 'cy']) if (g[k] !== undefined) b[k] = g[k]; for (const k in g) delete g[k]; Object.assign(g, b); S.seed = a.seed; S.adapt = a.adapt; spend(S, 0); x.sec -= n;
  if (x.v && x.sec - THEM < b.clk) { [g.them, x.pat, x.txt, g.log[0].t, g.us, x.to] = x.v; x.v = x.ld = 0; } // they had run out of time, and now they have it
  if (b.q % 2 === 0) atGun(S, x, b.clk);
  if (b.q === 4 && g.them - x.b === 6 && !x.pat && x.sec < b.clk && (x.pat = theirTry(S, x.sec))) g.log[0].t += x.pat.txt; // no longer the last play, so there is a try
  g.log[0].s = `${g.us}-${g.them}`; a.g = JSON.stringify(g); tick(S, x.sec, 1); if (b.q === 4 && g.them > x.b) theirOs(S);
  if (late) g.brk = ''; if (b.q % 2 === 0 && x.sec + n >= b.clk) x.last = 1; if (x.last && g.q === b.q && !g.ot && !g.over && !g.tos && g.side === 'O') g.brk = `Your ball with ${Math.floor(g.clk / 60)}:${String(g.clk % 60).padStart(2, '0')} left!`;
  if (rv) { was.g.tm = g.tm; rv.un = changes(was, S); rv.n = g.log.length; const t = rv.t; t.t = x.sec * t.n / x.n; t.end = b.q % 2 === 0 && t.t >= b.clk ? 1 : 0; g.rv = rv; } return n;
}
// In the last half minute of a half (more of it when the quarters are longer) you may kick on any down.
const canKick = S => { const g = S.g; return !!g && !g.over && !g.ot && !g.pat && !g.tt && g.side === 'O' && g.down < 4 && g.q % 2 === 0 && g.clk <= 30 * GL(S) && g.pos >= 55; };
// What a simulated coach does with it: he stops the clock when he needs the time, and kicks when there is none left for another play.
const inHurry = S => { const g = S.g, d = g.us - g.them; return g.q === 2 ? g.pos >= 45 && g.clk <= 20 * GL(S) : g.q === 4 && d <= 0 && d > -17 && g.clk <= 30 * GL(S); };
const lastKick = S => { const g = S.g, d = g.us - g.them; return canKick(S) && g.pos >= 62 && g.clk <= PLAY + (tempo(S)[0] ? 0 : RUNOFF) && (g.q === 2 || d <= 0 && d >= -3); };
function autoCall(S) {
  const g = S.g; if (g.hurt) settle(S, g.hurt.lv === 1 ? 'stay' : 'out'); if (g.pat) return pat(S); if (g.os && wantOs(g)) return onside(S); if (g.side === 'D') return defend(S, g.lean > .55 ? 'box' : 'base');
  if (lastKick(S)) return call(S, 'fg'); if (g.down === 4 && g.ot) return fourthOT(S); if (g.down === 4) { if (g.togo <= 1 && g.pos > 45) return call(S, 'run'); if (g.pos >= 62) return call(S, 'fg'); if (!(g.q === 4 && g.clk < 20 && g.us < g.them)) return call(S, 'punt'); return call(S, 'deep'); }
  const u = g.u, best = { box: u.deep > u.short + 4 ? 'deep' : 'short', base: 'short', shell: 'run' }[g.show]; return call(S, chance(S, .7) ? best : pick(S, ['run', 'short', 'deep']));
}
/* ---------- the crowd ---------- */
// S.g.pulse is how loud the stadium is, 0 to 100. p0: how big a place it is tonight. pm: the swing of the game so far. jo: how much the last play makes them jump. The down, the clock and the score add the rest.
const crowdOf = g => g.home === false ? -1 : g.home === null ? 0 : 1; // whose crowd it is: 1 yours, -1 theirs, 0 both
function loud0(S) { // how big the school is, how full the stands are, the rankings, a rivalry and the blackout
  const g = S.g, t = S.teams[g.home === false ? g.opp : S.me], mine = t.id === S.me, full = mine ? S.fans : clamp(45 + (t.w - t.l) * 7, 15, 100), stad = mine ? S.fac.stad : clamp((t.pres - 38) / 6, 1, 10), rk = [S.me, g.opp].reduce((a, i) => { const r = S.ord ? rankOf(S, i) : 999; return a + (r <= 10 ? 5 : r <= 25 ? 3 : 0); }, 0);
  return clamp(Math.round(12 + clamp((t.pres - 40) / 55, 0, 1) * 30 + full * .14 + stad + rk + (g.home === null ? 14 : g.opp === S.rival || g.big && g.big.k === 'riv' ? 8 : g.gr ? GRP.loud : 0) + (g.blk ? 14 : 0)), 8, 88);
}
// Safe to call at any time: it looks at what changed since the last call (pz) and moves the crowd once for it.
function pulse(S) {
  const g = S.g; if (!g) return 0; const h = crowdOf(g), z = g.pz, now = [g.us, g.them, g.side, g.pos, g.down, g.log.length]; if (g.p0 === undefined) { g.p0 = loud0(S); g.pm = 0; }
  if (z && z[5] !== now[5]) { // a play or a drive went by: v is how good it was for you
    const u = g.us - z[0], t = g.them - z[1], good = g.log[0] ? +g.log[0].good : 0, lost = z[2] === 'O' && g.side === 'D', y = g.pos - z[3]; let v = (u > 5 ? 24 : u === 3 && z[3] <= 72 ? 15 : u > 1 ? 10 : 0) - (t > 5 ? 22 : t > 1 ? 7 : 0);
    if (!u && !t) v = lost ? good < 0 ? -20 : /^Punt/.test(g.last) ? -7 : -14 : z[2] !== g.side ? good > 1 ? 20 : 11 : good < 0 ? -12 : g.down === 1 && z[4] > 1 ? Math.max([0, 0, 4, 16, 24][z[4]] || 0, y >= 20 ? 14 : y >= 15 ? 10 : 0) : y >= 20 ? 14 : y >= 15 ? 10 : y < -2 ? -11 : g.down === 4 ? -9 : 0;
    const j = h ? v * h : Math.abs(v) * .7, b = rout(g); g.pm = clamp(g.pm * .82 + j * (.55 + g.p0 / 140), -Math.min(28, g.p0 * .55), 30);
    const n = loudAt(S); g.jo = Math.round(clamp(j * (1.1 + g.p0 / 75) * (1 + .3 * lateOf(S, g)) * (1 - .6 * b), -n * .5, j > 0 ? Math.max(6, topOf(g.p0) + (Math.abs(v) > 12 || lateOf(S, g) > .6 ? 4 : -6) - n) : 0));
  } g.pz = now; return g.pulse = loudAt(S);
}
// A normal hum on ordinary downs, and up from there with the moment. Big downs, 1st to 4th and a try for two: HOT while the crowd's own defense is out there, COOL while its own team has the ball.
const HOT = [0, .14, .18, .6, .72, .82], COOL = [0, 0, .04, .3, .44, .56], humOf = p => 8 + p * .55, topOf = p => Math.min(100, 72 + p * .42);
// How decided the game is, 0 to 1: the later it is, the smaller the lead that settles it.
const rout = g => g.ot ? 0 : clamp((Math.abs(g.us - g.them) - ([99, 99, 22, 17, 11][g.q] || 11)) / 12, 0, 1);
// Close and late, 0 to 1: within one score it climbs through the fourth quarter, and the last 25 seconds and overtime are close to the top. The end of the first half counts a little.
function lateOf(S, g) {
  if (g.ot) return .9; const m = Math.abs(g.us - g.them), c = m < 9 ? 1 : m < 12 ? .35 : 0, t = Math.max(0, g.clk), n = Math.max(26, lenOf(S));
  return g.q === 4 ? c * (t <= 25 ? .96 - .16 * t / 25 : .8 - .62 * Math.pow(Math.min(1, (t - 25) / (n - 25)), .6)) : g.q === 2 && t < 25 && m < 17 ? .3 * (1 - t / 25) : g.q === 3 ? .05 * c : 0;
}
// The spot alone, 0 to 1. It counts most when the team with the ball can tie or win with this drive, and less for its own crowd, who let it work.
function heat(S, g, h) {
  const own = !!g.pat || g.side === 'O', two = g.pat === 2 || g.tt, i = two ? 5 : g.pat ? 1 : clamp(g.down || 1, 1, 4), d = own ? g.them - g.us : g.us - g.them, goal = !two && !g.pat && (g.pos >= 90 || 100 - g.pos <= g.togo) ? .25 : 0, far = i > 2 && i < 5 && g.togo > 14 ? .85 : 1;
  const at = (T, k) => 1 - (1 - T[i] * far) * (1 - goal) * (1 - lateOf(S, g) * k * (d < 0 ? .93 : 1)); return h ? own === h > 0 ? at(COOL, .92) : at(HOT, 1) : (at(HOT, 1) + at(COOL, .92)) / 2;
}
// How loud it is in this spot, or with o in another one: their drive goes by play by play on the screen.
function loudAt(S, o) {
  const g = o ? { ...S.g, ...o } : S.g, h = crowdOf(g), p = g.p0 === undefined ? loud0(S) : g.p0, lo = humOf(p), hi = topOf(p), b = rout(g), m = (g.us - g.them) * h; let v = lo + (g.pm || 0) * .9;
  if (g.over) v = h && m < 0 ? lo * .4 : hi * (1 - .35 * b); else { v += Math.max(0, hi - v) * heat(S, g, h) * (1 - b); v += ((h && m < 0 ? 5 + p * .06 : lo * .8) - v) * b * .9; } return clamp(Math.round(v), 0, 100);
}
// How many of the seats are empty by now, 0 to 1. The fans of a home team that is far behind go first.
const gone = S => { const g = S.g, b = g ? rout(g) : 0, h = b && crowdOf(g); return !b ? 0 : h && (g.us - g.them) * h < 0 ? b : b * .25; };
// What your own crowd is worth to your defense in points of rating: next to nothing in a quiet place, about 3 in a full stadium that is going wild.
const noise = (S, o) => S.g.home === true ? clamp(((o ? loudAt(S, o) : pulse(S)) - NZ[0]) / NZ[1], 0, 3.2) : 0, NZ = [17, 23];
// The blackout: one home game a year. S.black is its week. If you never choose, the biggest home game left becomes it from the second half on, unless you turn that one down (S.nob).
const homeAt = (S, w) => { const g = myGame(S, w); return g && g.h === S.me ? S.teams[g.a] : null; };
function blackout(S) { // 'on' this is the one, 'auto' nobody chose and this is the biggest one left, 'can' you may choose it
  if (!['pre', 'week'].includes(S.phase) || !homeAt(S, S.week)) return ''; if (S.black === S.week) return 'on'; if (S.black !== null && S.black !== undefined) return ''; if (S.week <= 6) return 'can';
  let best = -1, top = -1; for (let w = S.week; w < wkN(S); w++) { const o = homeAt(S, w); if (!o) continue; const r = rankOf(S, o.id), v = o.pres + (r <= 10 ? 14 : r <= 25 ? 8 : 0) + (o.id === S.rival ? 10 : 0); if (v > top) { top = v; best = w; } } return best === S.week && S.nob !== S.week ? 'auto' : 'can';
}
// How big a game this is, 0 to 1. It only decides how the stadium sounds, never a rule. 0 is an ordinary game, .55 and up two ranked teams, .8 two of the top ten, 1 the national title.
function hype(S) {
  const g = S && S.g; if (!g) return 0; const o = i => S.ord && S.teams[i] ? seenRank(S, i) : 999, a = o(S.me), b = o(g.opp), lo = Math.min(a, b), hi = Math.max(a, b), x = g.big, po = S.po;
  let h = hi <= 10 ? .8 + (10 - hi) * .01 : hi <= 25 ? .55 + (25 - hi) * .01 : lo === 1 ? .28 : lo <= 10 ? .2 : lo <= 25 ? .12 : 0; if (lo === 1 && hi <= 5) h = .93;
  const left = po && po.n ? clamp(po.n - (po.r || 0), 2, 5) : 4, ev = !x ? 0 : { riv: .5, cc: .82, bowl: .62, nat: 1, min: 1 }[x.k] || 1 - .07 * left; // the playoff grows with every round
  if (ev) h = Math.max(ev + (hi <= 25 ? .08 : 0), h + (x.k === 'riv' ? .1 : 0)); else if (g.opp === S.rival) h = Math.max(h + .1, .5); else if (g.gr) h = Math.max(h + .06, .32); if (g.gd) h = Math.max(h, .8);
  return clamp(h + (g.blk ? .12 : 0) + (g.ot ? .12 : 0), 0, 1);
}
function setBlack(S) { const k = blackout(S); if (S.g || !k) return ''; const off = k !== 'can'; S.black = off ? null : S.week; if (off) S.nob = S.week; return off ? '' : 'on'; }
function simGame(S) { let n = 0; { const g = S.g, o = g && g.own; if (o) { g.oOff += o[0]; g.oDef += o[1]; const k = g.hand > 3 ? .35 : 1, b = g.back ?? 1, e = extra(S, g); g.back = b + (1 - b) * k; g.hole = (g.hole || 0) * (1 - k); const v = extra(S, g) - e; g.u.rd += v; g.u.pd += v; g.own = 0; /* a game you began yourself gets only a part back, or SIM GAME would be the way to protect a lead */ } } noFlag(S); runoff(S); while (!S.g.over && n++ < 400) autoCall(S); }

/* ---------- Senior Day, revenge games, the watch list ---------- */
// Senior Day is the last home game of the regular season: its week, or -1. Everybody in his last year is honored, hurt or suspended too. Not a man who sits this season out: he is back for another one.
// S.srd: the last season they were honored in. g.sr: 1 today is the day, 2 the show before the kickoff is over.
const SRD = { mor: 8 }, srWeek = S => { for (let w = wkN(S) - 1; w >= 0; w--) if (homeAt(S, w)) return w; return -1; }, seniors = S => S.roster.filter(p => p.yr > 3 && !p.rs).sort((a, b) => POS.indexOf(a.pos) - POS.indexOf(b.pos) || b.ovr - a.ovr);
// How many of them are honored in week w, 0 on any other day.
const srOn = (S, w = S.week) => ['pre', 'week'].includes(S.phase) && w === srWeek(S) ? seniors(S).length : 0;
// Once a season: at the show before the kickoff, where it counts from the first play on, or quietly after a game nobody saw. Gives back how many there were.
function srHonor(S) {
  if (S.srd === S.year) return 0; const L = seniors(S); S.srd = S.year; if (!L.length) return 0; for (const p of L) p.mor = Math.min(100, p.mor + SRD.mor); if (S.g && !S.g.log.length) S.g.u = setMine(S);
  const l = L.slice(0, L.length > 3 ? 2 : 3).map(p => `${p.pos} ${p.n}`), n = L.length - l.length; say(S, `Senior Day: ${n ? l.join(', ') + ` and ${n} more` : l.join(' and ').replace(/ and (?=.* and )/, ', ')} ${L.length > 1 ? 'were' : 'was'} honored before the last home game.`); return L.length;
}
// A grudge: they won when you last met, this season or the one before. Or it is a school you used to coach. Never in the rivalry game, which has a story of its own.
// k: rev or ret. u and v: your points and theirs. w: the week, 0 last season, -1 after this regular season. n: your seasons there, f: the year they fired you.
const GRP = { mor: 2, fans: 3, loud: 4 };
function grudge(S, opp) {
  if (!S.teams[opp] || opp === S.me) return null; const H = S.hist || [], at = H.filter(h => h.team === opp), out = at.find(h => h.fired), o = at.length ? { n: at.length, ...(out ? { f: out.y } : {}) } : {};
  let l = allGames(S).filter(g => g.h === S.me && g.a === opp || g.a === S.me && g.h === opp).pop(), r = null; if (l) { const [u, v] = l.h === S.me ? l.s : [l.s[1], l.s[0]]; r = { u, v, w: S.sched.findIndex(w => w.includes(l)) + 1 || -1 }; } else { const h = H[0]; if (h && h.team === S.me && h.y === S.year - 1) { l = gamesOf(h).filter(g => g.o === opp).pop(); if (l) r = { u: l.us, v: l.them, w: 0 }; } }
  return r && r.v > r.u ? { k: 'rev', ...r, ...o } : at.length ? { k: 'ret', ...o } : null;
}
// What it is called and why. home: true, false, or null on a neutral field.
const grudgeT = (q, home) => q.k === 'rev' ? ['REVENGE GAME', `${q.n ? 'YOUR OLD SCHOOL' : 'THEY'} BEAT YOU ${q.v}-${q.u} ${q.w > 0 ? 'IN WEEK ' + q.w : q.w ? 'THIS SEASON' : 'LAST SEASON'}`] : [home === false ? 'THE RETURN' : 'YOUR OLD SCHOOL', q.f ? `THEY FIRED YOU IN YEAR ${q.f}` : `YOU COACHED ${home === false ? 'HERE' : 'THEM'} FOR ${q.n > 1 ? q.n + ' SEASONS' : 'ONE SEASON'}`];
// A win pays a little: morale for getting even, fans for beating the old school (see crowd). A loss costs no more than any other.
const grPay = (S, x) => { if (x && x.win && x.gr && x.gr.k === 'rev') evM(S, GRP.mor); };
// The watch list: the ten names people talk about before the first game. It moves with your roster until the first kickoff, then it is printed: S.hz.wl, their ids from first to tenth.
function hzPrint(S) { const z = S.hz; if (z && z.y === S.year && !z.wl && !S.week) z.wl = heisPre(S).slice(0, 10).map(x => x.id); const V = farRace(S); if (V && !V.hz.wl && !S.week) V.hz.wl = heisPre(V).slice(0, 10).map(x => x.id); }
const hzWatch = S => { const L = heisPre(S), l = S.hz && S.hz.wl; return l ? l.map(id => L.find(x => x.id === id)).filter(Boolean).concat(L.filter(x => !l.includes(x.id))) : L; };
// The place somebody had on it: 1 to 10, 0 for nobody's pick, -1 when no list was kept.
const hzSpot = (S, id) => S.hz && S.hz.wl ? S.hz.wl.indexOf(id) + 1 : -1;
// The best of yours who is not on it: his place, and how many points of rating would put him there.
function hzWant(S) { const L = hzWatch(S), i = L.findIndex((x, i) => i > 9 && x.mine); return i < 0 ? null : { id: L[i].id, at: i + 1, n: Math.max(1, Math.floor((L[9].v - L[i].v) * 5 + 1e-6) + 1) }; }
// Last year's numbers. Yours are his own, or null when he had none. The others get a season that goes with their place on the list and with nothing that is still to come.
function hzLast(S, x) {
  if (x.mine) { const p = P(S, x.id), y = p && (p.yrs || []).find(y => y.y === S.year - 1), s = y && y.st || {}; return s.py || s.ry || s.cy || s.tk ? s : null; }
  const r = i => wxh(S.year, x.id, i) - .5, k = GL(S) * (x.yr < 3 ? 9 : 12), q = clamp(x.v * .7 + r(21) * 1.2, -.8, 1.7), n = v => Math.max(1, Math.round(v));
  if (x.pos === 'QB') return { py: n(k * 21 * (.6 + q * .04) * (10.6 + q * 1.1) * (1 + r(22) * .16)), pt: n(k * (1.2 + q * .45 + r(23) * .4)), pi: n(k * (.45 - q * .1 + r(24) * .3)) }; if (x.pos === 'RB') return { ry: n(k * 11 * (5.3 + q * .8) * (1 + r(22) * .2)), rt: n(k * (.6 + q * .28 + r(23) * .25)) };
  const cr = n(k * (4.4 + q * .5 + r(22) * .7)); return { cr, cy: n(cr * (13 + q + r(24) * 2)), ct: n(k * (.45 + q * .22 + r(23) * .25)) };
}

/* ---------- weekly flow ---------- */
// Your quarters are short, so everybody's are. LGF: what one minute a quarter leaves of a full game, in points, passing and rushing yards, and how many drives a defense sees. An average team of yours comes out in the middle.
const LGF = { pts: .54, py: .62, ry: .45, dr: 4.2 }, PTS = [0, 3, 6, 7, 9, 10, 13, 14, 16, 17, 20, 21, 23, 24, 27, 28, 30, 31, 34, 35, 37, 38, 41, 42, 44, 45, 48, 49, 52, 55, 56, 59, 62, 63, 66, 70, 73, 77, 80, 84], lgf = (S, k) => LGF[k] * GL(S);
// A full score, the winner's points first, as it looks in a game as long as yours.
function short(S, w, l) { const at = v => PTS.reduce((b, p, i) => Math.abs(p - v) < Math.abs(PTS[b] - v) ? i : b, 0), j = at(l * lgf(S, 'pts')), i = at(w * lgf(S, 'pts')); return [PTS[Math.min(PTS.length - 1, Math.max(i, j + 1))], PTS[Math.min(PTS.length - 2, j)]]; }
function quick(S, h, a, neutral) { const wx = wxAt(S, h, a, neutral ? 1 : 0), H = S.teams[h], A = S.teams[a]; let m = (rate(H) - rate(A)) * .6 + (neutral ? 0 : 2.5) + norm(S, 0, 11); if (Math.abs(m) < 1) m = m < 0 ? -3 : 3; const lo = clamp(Math.round(norm(S, 14.98 - wx.p * 3.5, 7)), 0, 35); const real = n => ({ 1: 0, 2: 3, 4: 3, 5: 6, 8: 7, 11: 10 }[n] ?? n), l = real(lo); let w = real(lo + Math.round(Math.abs(m))); if (w <= l) w = l + 3; w = w === 5 ? 6 : w; const z = short(S, w, l); return m > 0 ? z : [z[1], z[0]]; }
function book(S, g, sh, sa, w) {
  g.s = [sh, sa]; const H = S.teams[g.h], A = S.teams[g.a], hw = sh > sa; hw ? (H.w++, A.l++) : (A.w++, H.l++); H.lw = hw ? 'W' : 'L'; A.lw = hw ? 'L' : 'W'; for (const [t, p] of [[H, sh], [A, sa]]) { const y = Math.max(90, 165 + p / lgf(S, 'pts') * 7.4 + norm(S, 0, 38)), k = clamp(norm(S, .59, .07), .35, .8); t.yp = (t.yp || 0) + Math.round(y * k); t.yr = (t.yr || 0) + Math.round(y * (1 - k)); t.yg = (t.yg || 0) + 1; }
  if (H.conf === A.conf && S.confs[H.conf].k && w < wkN(S)) { const [x, y] = hw ? [H, A] : [A, H]; x.cw++; y.cl++; }
}
function kickoff(S) { // begins the user's game for the week, if any
  if (S.phase === 'pre') { hzPrint(S); S.phase = 'week'; S.camp = 0; }
  const g = myGame(S); if (!g) return null; if (blackout(S) === 'auto') S.black = S.week; const home = g.h === S.me; return startGame(S, home ? g.a : g.h, home, S.week === wkN(S) - 1 ? 'Rivalry game' : S.teams[g.h].conf === S.teams[g.a].conf ? 'Conference game' : 'Non-conference game', bigGame(S));
}
/* ---------- the pregame show ---------- */
// Every week the TV show goes to one game: the biggest one between two major schools. S.gd = { y, l }: this season's stops by week, the week of the conference title games last.
// One stop: h and a play, r is where they were ranked that day, p who each of the three hosts picks (only for a game of yours). Nothing here moves the career's random line.
// S.gdt: your wins and losses on the show. S.gdr: what the last one brought, for the result page.
const GDP = { five: 8, vis: 5, dbt: 3, near: 2, cc: 2, hr: 1 }, gdName = S => realL(S) ? 'College GameDay' : 'Saturday GameDay';
const gdWk = S => S.phase === 'post' ? S.po && !S.po.rounds.length ? wkN(S) : -1 : ['pre', 'week'].includes(S.phase) ? S.week : -1;
const gdList = (S, w) => (w === wkN(S) ? S.po && S.po.ccs || [] : S.sched[w] || []).filter(g => g.a !== null && g.a !== undefined && S.teams[g.h].lv < 2 && S.teams[g.a].lv < 2);
const gdRiv = (S, h, a) => S.teams[h].rv === a || h === S.me && a === S.rival || a === S.me && h === S.rival;
// How big a game is: both ranks, how close the two teams are, a rivalry, who is still unbeaten and how late it is. Schools that just had the show wait their turn.
function gdSize(S, g, w) {
  const T = S.teams, H = T[g.h], A = T[g.a], r = [rankOf(S, g.h), rankOf(S, g.a)], v = k => k > 45 ? -4 : k > 25 ? (46 - k) * .25 : 7 + (25 - k) * .55 + (k < 11 ? 3 : 0), lo = Math.max(...r), late = clamp((w - 3) / 9, 0, 1), was = S.gd && S.gd.l || [];
  let x = v(r[0]) + v(r[1]) + (lo <= 10 ? 9 : lo <= 25 ? 5 : 0) - Math.abs((rate(H) - rate(A)) * .6 + (w === wkN(S) ? 0 : 2.5)) * .8 + (gdRiv(S, g.h, g.a) ? 5 : 0) + [H, A].filter(t => !t.l && t.w > 3).length * (1.5 + 3.5 * late) + (w === wkN(S) ? 4 * (2 - H.lv - A.lv) : 0);
  for (let k = 1; k < 4; k++) { const o = was[w - k]; if (o) x -= [g.h, g.a].filter(i => o.h === i || o.a === i).length * [0, 17, 12, 8][k] + (o.h === g.h ? 4 : 0); }
  return x + wxh(S.year, w, g.h, g.a, 77) * 4;
}
// This week's stop. It is decided at the first look, which is when the week begins, and then stands. Other weeks: what was written down, or null.
function gameDay(S, w = gdWk(S)) {
  if (!S.sched) return null; const D = S.gd && S.gd.y === S.year ? S.gd : S.gd = { y: S.year, l: [] }, L = w < 0 ? [] : gdList(S, w), o = D.l[w]; if (o && (w === wkN(S) && !L.length || L.some(g => g.h === o.h && g.a === o.a))) return o; if (w !== gdWk(S) || !L.length) return null;
  let b = null, bv = -1e9; for (const g of L) { const v = gdSize(S, g, w); if (v > bv) { bv = v; b = g; } } while (D.l.length < w) D.l.push(null); D.l[w] = { h: b.h, a: b.a, r: [rankOf(S, b.h), rankOf(S, b.a)] };
  if ((b.h === S.me || b.a === S.me) && w) say(S, w === wkN(S) ? `${gdName(S)} is coming to your conference title game.` : `${gdName(S)} is coming to ${b.h === S.me ? 'your stadium for the game against ' + S.teams[b.a].n : S.teams[b.h].n + ' for your game there'}.`); return D.l[w];
}
const gdMine = S => { const o = gdWk(S) < 0 ? null : gameDay(S); return o && (o.h === S.me || o.a === S.me) && (S.phase !== 'post' || inCC(S)) ? o : null; };
// Who the people with the signs and the hosts talk about: your best man with the ball, or the other school's man in the race for best player.
const gdStar = (S, id) => { if (id !== S.me) { const c = S.hz && S.hz.c && S.hz.y === S.year && S.hz.c.filter(c => c.t === id).sort((a, b) => b.q - a.q)[0]; return c ? { n: c.n, pos: c.pos } : null; } const s = starters(S), v = p => (p.st.py || 0) * .5 + (p.st.ry || 0) + (p.st.cy || 0) + p.ovr / 9, p = [...s.QB, ...s.RB, ...s.WR, ...s.TE].filter(Boolean).sort((a, b) => v(b) - v(a))[0]; return p ? { n: p.n, pos: p.pos } : null; };
// The three hosts. Each goes by the ratings, the home crowd and the ranking, and the later one speaks the more he follows his stomach. The picks stand once they are made.
function gdDesk(S) {
  const o = gdMine(S); if (!o) return null; const T = S.teams, w = gdWk(S), h = n => wxh(S.year, w, o.h, o.a, n), m = (rate(T[o.h]) - rate(T[o.a])) * .6 + (w === wkN(S) ? 0 : 2.5) + clamp(o.r[1] - o.r[0], -20, 20) * .12;
  if (!o.p) o.p = [5, 8, 12].map((n, i) => m + (h(30 + i) - .5) * 2 * n > 0 ? o.h : o.a); const X = teamStats(S, [o.h, o.a]), used = [];
  return o.p.map((id, i) => {
    const k = id === o.h ? 0 : 1, t = T[id], x = X[k], y = X[1 - k], r = o.r[k], st = gdStar(S, id), nm = st && st.n.split(' ').pop(), run = /^W\d/.test(x.streak) ? +x.streak.slice(1) : 0, dog = k ? m > 3 : m < -3, l = [];
    const put = (q, ...a) => l.push([q, a[Math.floor(h(50 + i * 7 + l.length) * a.length)]]);
    if (t.w > 2 && t.l < 2) put('rec', `${t.w}-${t.l} is no accident.`, `They are ${t.w}-${t.l} for a reason.`); if (nm) put('star', `${nm} is the best player out here.`, `Nobody has an answer for ${nm}.`, `Give ${nm} the ball and stand back.`);
    if (x.g > 2 && x.opp < 21 && x.opp <= y.opp) put('def', `That defense gives up ${Math.round(x.ra)} a game.`, `Nobody moves the ball on that defense.`); if (x.g > 2 && x.ppg > 23 && x.ppg >= y.ppg) put('off', `They score ${Math.round(x.rf)} a game. Good luck.`, `Nobody has slowed that offense down.`);
    if (dog) put('dog', 'I smell an upset.', 'Call me crazy. I like the underdog.'); if (run > 3) put('run', `They have won ${run} in a row.`); if (gdRiv(S, o.h, o.a)) put('riv', 'Forget the records. This one is personal.');
    if (r <= 10) put('rank', `You do not get to number ${r} by luck.`); if (!dog) put('fav', 'They are the better team. Simple as that.', 'I have been watching film all night.'); if (w < wkN(S)) k ? put('away', 'They do not mind a long bus ride.', 'A loud crowd wakes them up.') : put('home', 'Listen to this crowd!', 'Nobody likes to play in this place.'); else put('neu', 'They want this trophy more.');
    put('gut', 'I have a feeling about this one.', 'Do not ask me why. I just know.'); put('camp', 'I watched them practice. They are ready.', 'They looked sharp all week.'); const f = l.filter(q => !used.includes(q[0])).slice(0, 5), q = f[Math.floor(h(40 + i) * f.length)]; used.push(q[0]); return { id, k: q[0], t: q[1] };
  });
}
// The signs behind the desk. | starts a new line. M and O: the mascots of the home side and of the visitors.
const GDS = [c => `BEAT|THE ${c.O}`, c => `${c.O}|CLAP WHEN|PLANES LAND`, c => `${c.O} EAT|SOUP WITH|A FORK`, c => `${c.O}|LEFT THE|STOVE ON`, c => `${c.O} PUT|KETCHUP ON|PANCAKES`, c => `${c.O} STILL|USE A FAX`, c => `${c.O} DO NOT|RETURN|THEIR CARTS`, c => `${c.O} TYPE|WITH TWO|FINGERS`, c => `FREE HUGS|FOR SAD|${c.O}`, c => `${c.O} WAVE|BACK AT|STRANGERS`,
  c => `${c.O} SKIP|THE LAST|STAIR`, c => `HONK FOR|THE ${c.M}`, c => `MY DOG|PICKED THE|${c.M}`, c => `SPOILER:|${c.M} WIN`, c => `${c.M}|ON THREE`, () => 'HI MOM', () => 'MOM, SEND|MONEY', () => 'WE DROVE|ALL NIGHT', () => 'MY PROF|THINKS I|AM SICK', () => 'I LOST|A BET', () => 'OUR KICKER|CAN COOK', () => 'WILL PUNT|FOR FOOD', () => 'IS THIS|THE LINE|FOR TACOS?', () => 'UP SINCE|4 AM', () => 'THIS SIGN|TOOK ALL|WEEK',
  () => 'GRANDMA|RUNS A|FASTER 40', () => 'TV MADE|ME DO IT', () => 'HOLD MY|HOT DOG', () => 'DAD, I LEFT|THE GAS CAP|OPEN', () => 'I CAME FOR|THE MASCOT', () => 'MY ARM|IS TIRED', () => 'CAN YOU|READ THIS?', c => c.s ? `${c.s}|FOR MAYOR` : '', c => c.s ? `${c.s}|STOLE MY|PARKING SPOT` : '', c => c.s ? `${c.s} CAN|HAVE MY|LUNCH` : '', c => c.s ? `IT IS|${c.s}|TIME` : '', c => c.s ? `NAME YOUR|SON ${c.s}` : '',
  c => c.z ? `WHO IS|${c.z}?` : '', c => c.z ? `I STOPPED|${c.z}|IN 3RD GRADE` : '', c => c.w > 2 && !c.l ? `${c.w}-0 IS|NOT A TYPO` : '', c => c.w > 2 && !c.l ? 'WHAT IS|A LOSS?' : '', c => c.ow > 2 && !c.ol ? `${c.ow}-0 ENDS|TODAY` : '', c => c.r > 1 && c.r < 26 ? `NUMBER ${c.r}|IS TOO LOW` : '', c => c.r === 1 ? 'NOBODY|AHEAD OF US' : '', c => c.r > 25 ? 'RANK US,|PLEASE' : '', c => c.v ? 'THIS IS|PERSONAL' : '', c => c.v ? `MY EX|LIKES THE|${c.O}` : '', c => c.cold ? 'I CANNOT|FEEL MY|FACE' : ''];
function gdSigns(S) {
  const o = gdMine(S); if (!o) return []; const T = S.teams, H = T[o.h], A = T[o.a], w = gdWk(S), m = t => t.m.split(' ').pop().toUpperCase(), l = i => { const s = gdStar(S, i); return s ? s.n.split(' ').pop().toUpperCase() : ''; }, c = { M: m(H), O: m(A), s: l(o.h), z: l(o.a), w: H.w, l: H.l, ow: A.w, ol: A.l, r: o.r[0], v: gdRiv(S, o.h, o.a), cold: forecast(S).k === 'snow' };
  return GDS.map((f, i) => [f(c), wxh(S.year, w, o.h, i, 90) - (i < 2 || i > 31 ? .25 : 0)]).filter(q => q[0] && q[0].split('|').every(x => x.length < 15)).sort((a, b) => a[1] - b[1]).map(q => q[0]);
}
// At the start of a game: is this the one on the show?
function gdStart(S) { const o = gdMine(S), g = S.g; if (o && (o.h === g.opp || o.a === g.opp)) { gdDesk(S); g.gd = 1; } }
// The game is over: recruits saw it. A win warms up your five best open ones and more so whoever is on campus, brings credits and an hour of calls next week (gdNext). A close loss still counts for a little.
function gdPay(S, x) {
  const o = x && x.gd && gdMine(S); if (!o) return; const m = x.us - x.them, d = x.win && !!o.p && !o.p.includes(S.me) ? 1 : 0, n = x.win ? GDP.five + d * GDP.dbt : m > -9 ? GDP.near : 0, open = S.board.filter(r => r.st === 'open' && r.i < 100 && !(r.i >= 70 && blocked(S, r))), L = n ? open.slice().sort((a, b) => worth(S, b) - worth(S, a)).slice(0, 5) : [], V = x.win ? open.filter(r => r.vis && r.vw === (S.rt || 0)) : [], c = x.win ? GDP.cc + d : 0;
  S.gdt = S.gdt || [0, 0]; S.gdt[x.win ? 0 : 1]++; S.cc += c; S.gdr = { y: S.year, rt: (S.rt || 0) + 1, w: gdWk(S), o: x.opp, win: x.win, n, k: L.length, v: V.length, c, d, hr: x.win ? GDP.hr : 0 }; if (x.win) { flag(S, 'gdw'); if (d) flag(S, 'gdx'); }
  if (n) say(S, x.win ? d ? `All three hosts picked ${S.teams[x.opp].n}. You won anyway, and recruits noticed.` : `Recruits watched you win on ${gdName(S)}. The phones are ringing.` : `You lost a close one on ${gdName(S)}. Recruits liked what they saw.`);
  for (const r of V) warm(S, r, GDP.vis); for (const r of L) { warm(S, r, n); r.gw = S.rt || 0; } for (const r of new Set([...V, ...L])) decide(S, r);
}
// After the recruiting week has turned over: the extra hour, and where the show goes next.
function gdNext(S, x) { const d = S.gdr; if (x && x.gd && d && d.y === S.year && d.rt === S.rt && d.hr) S.hours += d.hr; gameDay(S); }

// Fans fill three blocks of 33% each. After every game each full block pays one credit. Winning fills them very slowly, losing empties them fast.
const BLOCK = 33, fanPay = f => Math.min(3, Math.ceil(f / BLOCK)); // some fans in a block are enough
// Fans are lost fast and won back slowly. A win brings win, and more for a team that was better or ranked, a rival or a title. A loss costs loss, and more at home, against a weaker team or by a lot, less against a ranked one.
// Over 80% hardly anybody is left to win over. A bigger stadium loses a few less. The last few (low) always come.
const FANS = { win: 2, loss: 9, low: 4, big: { riv: 3, cc: 4, bowl: 2, po: 3, ny: 4, nat: 10, min: 10 } };
function fanMove(S, x) {
  const f = S.fans, m = x.us - x.them, gap = rate(S.teams[x.opp]) - rate(me(S)), r = seenRank(S, x.opp), b = x.big && x.big.k;
  if (x.win) return Math.max(1, Math.round((FANS.win + (m >= 14) + (gap >= 4 ? 1 : 0) + (r <= 10 ? 3 : r <= 25 ? 2 : 0) + (FANS.big[b] || 0) + (x.blk ? 1 : 0) + (x.gd ? 2 : 0)) * (f >= 90 ? .35 : f >= 80 ? .5 : f < 35 ? 1.4 : 1))) + (x.gr && x.gr.k === 'ret' ? GRP.fans : 0);
  return -Math.max(2, Math.round((FANS.loss + (x.home === true ? 3 : 0) + (gap <= -4 ? 4 : 0) + (m <= -21 ? 5 : m <= -14 ? 2 : 0) + (b === 'riv' ? 2 : 0) - (r <= 10 ? 4 : r <= 25 ? 2 : 0) - (S.phase === 'post' ? 4 : 0)) * (.45 + f / 125) * (1 - fx(S, 'stad') * .05)));
}
// Over the summer a full house gets smaller and an empty one gets a little hope.
const fanYear = f => Math.round(f > 40 ? 40 + (f - 40) * .75 : f + (40 - f) * .4);
function crowd(S, x) {
  const f0 = S.fans, n = fanMove(S, x);
  S.fans = clamp(Math.round(f0 + n), Math.min(f0, FANS.low), 100); const c = fanPay(S.fans); S.cc += c; S.fcc = (S.fcc || 0) + c; S.fanr = { a: f0, b: S.fans, c };
}
function finishWeek(S) {
  if (S.phase === 'pre') hzPrint(S), S.phase = 'week', S.camp = 0; const bye = !myGame(S), old = rankOf(S, S.me); for (const L of S.ord) L.forEach((id, i) => { const t = S.teams[id]; t.lr = i + 1; t.ps = t.sc; t.lw = ''; });
  for (const g of S.sched[S.week]) { if (g.h === S.me || g.a === S.me) { const x = S.g; g.h === S.me ? book(S, g, x.us, x.them, S.week) : book(S, g, x.them, x.us, S.week); } else { const [a, b] = quick(S, g.h, g.a); book(S, g, a, b, S.week); } }
  const mg = S.g; if (mg) { if (S.week === wkN(S) - 1) { S.riv = mg.win; S.tot.riv[mg.win ? 0 : 1]++; } S.last = { ot: mg.ot, why: mg.why, opp: mg.opp, us: mg.us, them: mg.them, win: mg.win, big: mg.big }; }
  S.fanr = null; if (mg) crowd(S, mg); gdPay(S, mg); grPay(S, mg); if (mg && mg.gr) S.last.gr = mg.gr; if (srOn(S)) srHonor(S); after(S, bye, mg); S.week++; rank(S); heisWeek(S); farWeek(S); S.recapWk = { from: old, to: rankOf(S, S.me) };
  recTick(S, mg && mg.win); gdNext(S, mg); if (mg) press(S, 'week', mg); S.g = null; S.ev = null; if (S.week >= wkN(S)) endRegular(S); if (mg && S.phase !== 'review') rollEvent(S, 2);
}
function after(S, bye, g) {
  if (g) hzGame(S, g);
  S.lu = []; if (g) { if (g.hurt) settle(S, 'out'); mvp(S, g.win); logGame(S, g); noteStar(S, g); const v = P(S, S.mvp); if (v && g.win && g.big && !['riv', 'cc'].includes(g.big.k)) (v.aw = v.aw || []).push(['Bowl MVP', S.year]); }
  const st = Object.values(starters(S)).flat(), lead = S.roster.some(p => p.tr === 'Leader');
  for (const p of S.roster) {
    const on = g && g.pl ? g.pl.includes(p.id) : st.includes(p); if (p.nick) p.nick--; cdWeek(S, p, g, on); if (p.dn) { const n = p.hw + (p.hl > 1 && chance(S, .5) ? 1 : 0); p.nick = n + 2; p.dn = p.hl = p.hw = 0; if (n) { p.inj = n + 1; say(S, `${p.pos} ${p.n} played hurt: out ${weeks(n)}.`); } } p.gpa += gpaDelta(S, p, bye) + ((S.tut || []).includes(p.id) ? .25 : 0);
    addXp(S, p, teach(S) * (g && on ? gameXp(p, g, p.gv || 0) : 24) * { hard: 1.35, mid: 1, study: .65 }[S.practice] * learn(S, p) * (1 + fx(S, 'train') * .1) * (p.tr === 'Workhorse' ? 1.3 : 1));
      if (g) { const f = S.phase === 'post' ? 'pg' : 'gp'; p[f] = (p[f] || 0) + (on ? 1 : 0); p.mor += g.win ? 3 : lead ? -1 : -3; }
    p.mor += (on ? 1 : p.yr > 1 && !p.rs ? -1.5 : 0) + (S.practice === 'hard' ? -1 : 0) + (60 - p.mor) * .05 + (S.roster.some(q => q.tr === 'Partier') ? .3 : 0);
    if (p.inj) p.inj--; if (p.sus > 1 && p.gpa >= GPA_MIN) { p.sus = 0; say(S, `${p.pos} ${p.n} is eligible again.`); } else if (p.sus !== 1 && p.gpa < GPA_MIN) { p.sus = 1; say(S, `${p.pos} ${p.n} is suspended until their GPA is back to ${GPA_BACK}.`); } else if (p.sus && p.gpa >= GPA_BACK) { p.sus = 0; say(S, `${p.pos} ${p.n} is eligible again.`); }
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
  S.phase = 'post'; S.regW = me(S).w; S.regL = me(S).l; const ccs = []; S.confs.forEach((c, ci) => { if (!c.k) return; const o = byConf(S, ci); ccs.push(o[1] ? { c: ci, h: o[0].id, a: o[1].id } : { c: ci, h: o[0].id, a: null, s: [1, 0] }); }); S.crank = S.confs[me(S).conf].k ? byConf(S, me(S).conf).indexOf(me(S)) + 1 : 0;
  S.po = { cc: ccs.find(g => !g.s && (g.h === S.me || g.a === S.me)) || null, ccs, rounds: [], r: 0, n: 9, names: [], champs: [], seeds: [], bowl: null, in: false }; gameDay(S); if (!S.po.cc) selectField(S);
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
  const ch = po.ccs.map(g => g.s[0] > g.s[1] ? g.h : g.a); for (const i of ch) T[i].cc = 1; for (const L of S.ord) L.forEach((id, i) => { T[id].lr = i + 1; T[id].ps = T[id].sc; }); rank(S); S.regRank = rankOf(S, S.me); po.champs = ch; heisVote(S); farWeek(S, 1); cotyVote(S); if (ch.includes(S.me)) { S.tot.conf++; say(S, `${S.confs[me(S).conf].n} champions.`); }
  const F = fields(S, ch), mineL = me(S).lv === 2 && !!F.sm, B = mkB(S, F.big, 0), L = mkB(S, F.sm, 1), my = mineL ? L : B, other = mineL ? B : L;
  Object.assign(po, my, { other, in: my.seeds.includes(S.me), cc: po.cc }); const all = mkBowls(S, B.seeds, ch, 1), at = all.findIndex(g => g.h === S.me || g.a === S.me); if (at >= 0) po.bowl = { ...all.splice(at, 1)[0], at }; po.slate = all; watch(S); fieldShow(S, F, ch); press(S, 'field');
}
// S.po.sh: what the ranking show needs, kept from the day the field was set, because records and places move on afterwards. li: 0 majors, 1 minors. n: teams in. cut: everybody up to this place is in, below it only who is in by rule: champions, the best mid-major and an independent in the top 12.
// l: the top 25, also: teams in from further down, me: yours. One team: [id, wins, losses, places up since before the title games, seed or 0, why, place]. out: the first four out. done: the show is over.
function fieldShow(S, F, ch) {
  const po = S.po, T = S.teams, li = po.minor ? 1 : 0, L = S.ord[li], B = li ? F.sm : F.big, best = {}, cut = B.out.length ? L.indexOf(B.out[0]) : L.length, th = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  for (const g of allGames(S)) { const [w, l] = g.s[0] > g.s[1] ? [g.h, g.a] : [g.a, g.h], r = L.indexOf(l) + 1; if (r) best[w] = Math.min(best[w] || 999, r); }
  const why = id => {
    const t = T[id], n = S.confs[t.conf].n, b = best[id] || 999, ok = B.f.includes(id), lost = t.l === 1 ? 'one game' : t.l + ' games'; if (ch.includes(id)) return `${t.l ? 'Won' : 'Unbeaten, won'} the ${n} title`; if (t.l && ok && L.indexOf(id) >= cut) return t.lv === 1 ? 'The best mid-major team' : S.confs[t.conf].k ? 'Took the last place' : 'An independent in the top 12'; if (po.ccs.some(g => g.a !== null && (g.h === id || g.a === id))) return `Lost the ${n} title game`;
    if (!t.l) return 'Unbeaten'; if (b < 16) return ok ? `Beat number ${b} ${T[L[b - 1]].n}` : `Beat number ${b}, but lost ${lost}`; if (t.l === 1) return 'Only one loss'; if (!ok) return `Lost ${lost}`; if (t.sr && t.sr < 16) return `The ${t.sr > 1 ? th(t.sr) + ' ' : ''}hardest schedule`; return b < 41 ? `Best win: number ${b}` : `Won ${t.w} of ${t.w + t.l} games`;
  }, row = id => { const t = T[id], r = L.indexOf(id) + 1; return [id, t.w, t.l, r && t.lr ? t.lr - r : 0, B.f.indexOf(id) + 1, why(id), r]; };
  po.sh = { li, n: B.f.length, cut, l: L.slice(0, 25).map(row), also: B.f.filter(i => L.indexOf(i) > 24).map(row), out: B.out.slice(0, 4), me: row(S.me), done: 0 };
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
// Where the real conferences play for their title, and which of these places have a roof.
const TCITY = { SEC: 'Atlanta, GA', 'Big Ten': 'Indianapolis, IN', 'Big 12': 'Arlington, TX', ACC: 'Charlotte, NC', MAC: 'Detroit, MI' }, ccCity = n => TCITY[n.replace(/ championship$/i, '')] || '', roofed = big => !!big && big.k === 'cc' && !!ccCity(big.n) && !/^ACC/.test(big.n);
function bigGame(S) { if (S.phase !== 'post') return S.week === wkN(S) - 1 && myGame(S) ? { k: 'riv', n: 'Rivalry game', c: '' } : null; const po = S.po; if (inCC(S)) return { k: 'cc', n: S.confs[po.cc.c].n + ' championship', c: ccCity(S.confs[po.cc.c].n) }; const n = postName(S), c = CITY[n] || ''; if (po.bowl && !po.bowl.s) return { k: 'bowl', n, c }; const left = po.n - po.r; return left === 1 ? { k: po.minor ? 'min' : 'nat', n, c: !po.minor && realL(S) && S.year === 1 ? 'Las Vegas, NV' : '' } : { k: left < 4 && CITY[n] ? 'ny' : 'po', n, c, r: po.names[po.r] }; }
const inCC = S => !!(S.po && S.po.cc && !S.po.rounds.length);
function postGame(S) { const po = S.po; if (!po) return null; if (inCC(S)) return po.cc; if (po.r >= po.n) return null; if (po.r === 0 && po.bowl && !po.bowl.s) return po.bowl; return po.rounds[po.r].find(g => (g.h === S.me || g.a === S.me) && !g.s) || null; }
const postName = S => inCC(S) ? S.confs[S.po.cc.c].n + ' title game' : S.po.bowl ? S.po.bowl.n : rn(S, S.po.r);
// Under the title on the game screen: which round it is and where it is played.
const postWhere = S => { if (inCC(S)) return ccCity(S.confs[S.po.cc.c].n); const n = postName(S), r = S.po.bowl ? '' : S.po.names[S.po.r]; return [n === r ? '' : r, CITY[n] || ''].filter(Boolean).join(', '); };
function postKick(S) { const g = postGame(S); if (!g) return null; return startGame(S, g.h === S.me ? g.a : g.h, !inCC(S) && S.po.r < S.po.home && !S.po.bowl ? g.h === S.me : null, postName(S), bigGame(S)); }
function finishPost(S) {
  S.ev = null;
  const po = S.po, cc = inCC(S), old = rankOf(S, S.me); if (cc) po.cc = po.ccs.find(g => g.c === po.cc.c) || po.cc; const mine = postGame(S), mg = S.g; if (mine && S.g) { const x = S.g; mine.s = mine.h === S.me ? [x.us, x.them] : [x.them, x.us]; if (!cc) x.win ? me(S).w++ : me(S).l++; crowd(S, x); gdPay(S, x); grPay(S, x); after(S, false, x); S.last = { ot: x.ot, why: x.why, opp: x.opp, us: x.us, them: x.them, win: x.win, big: x.big, ...(x.gr ? { gr: x.gr } : {}) }; if (po.bowl === mine) po.bowlWin = x.win; }
  else if (!cc) { for (const p of S.roster) { if (p.inj) p.inj--; if (p.nick) p.nick--; cdWeek(S, p); } setMine(S); } // a week off heals
  S.g = null; if (cc) { if (!mine.s) mine.s = quick(S, mine.h, mine.a, true); recTick(S); gdNext(S, mg); selectField(S); if (mg) rollEvent(S, 2); return; } recTick(S); S.meets = 2;
  if (mine && mine.s && po.bowl === mine) tally(S, mine); for (const g of po.slate || []) if (!g.s) { g.s = quick(S, g.h, g.a, true); tally(S, g); }
  if (po.other && po.other.r < po.other.n) advance(S, po.other); advance(S, po); if (mine && mine.s) press(S, 'post', mg); if (po.r >= po.n) { while (po.other && po.other.r < po.other.n) advance(S, po.other); rank(S, 1); S.recapWk = { from: old, to: rankOf(S, S.me) }; if (po.win === S.me) { S.tot.titles++; say(S, me(S).lv === 2 ? 'Minor champions!' : 'National champions!'); } const row = b => { const g = b && b.rounds[b.n - 1][0]; return g && (g.s[0] > g.s[1] ? [g.h, g.a, g.s[0], g.s[1]] : [g.a, g.h, g.s[1], g.s[0]]); }, m = row(po), o = row(po.other); S.ch.unshift({ y: S.year, big: me(S).lv === 2 ? o : m, fcs: me(S).lv === 2 ? m : o }); S.ch.length = Math.min(60, S.ch.length); review(S); }
  if (mg && S.phase !== 'review') rollEvent(S, 2); // one after every game, in the postseason too
}
// One line for the history list: how the season ended.
function outcome(S) { const po = S.po; if (po.win === S.me) return me(S).lv === 2 ? 'Minor champions' : 'National champions'; if (po.bowl) return (po.bowlWin ? 'Won ' : 'Lost ') + po.bowl.n; if (!po.in) return S.po.champs.includes(S.me) ? 'Conference champions' : 'No postseason'; const i = po.rounds.findIndex(r => r.some(g => !g.bye && (g.h === S.me && g.s[0] < g.s[1] || g.a === S.me && g.s[1] < g.s[0]))); return i === po.n - 1 ? 'Lost title game' : po.bw && po.bw[i] ? 'Lost ' + rn(S, i) : 'Lost in ' + po.names[i].toLowerCase(); }

/* ---------- off-season ---------- */
// What a season is worth to the voters. AWP: what an average starter and the best in the country do a game at each position, in the sums of the race. f: where he is between the two, 0 to 1 and a bit over.
// Then the team, its record and its place, and a little of his rating. AWB: what it takes for each honor.
const AWP = { QB: [8.5, 17], RB: [6, 13], WR: [5, 12], TE: [4, 10], DL: [3, 8.5], LB: [2.5, 7.5], DB: [3, 8.5] }, AWB = { ac: 2.1, fr: 2.2, poy: 2.8, dpoy: 2.6, aa: 2.9 };
function awardV(S, p, z = 0) {
  const t = me(S), n = t.w + t.l || 1, g = Math.max((p.gp || 0) + (p.pg || 0), n * .75), v = k => (p.st[k] || 0), k = Math.max(1, g) * GL(S), q = teamStats(S, [S.me])[0], r = rankOf(S, S.me);
  const f = p.pos === 'OL' ? (q.rf / (19.5 * lgf(S, 'pts')) - 1) / .8 : p.pos === 'K' ? (v('fg') * 2 - (v('fa') || 0)) / k / .9 : (hzVal(p.st, p.pos) / PWT[p.pos] / k - AWP[p.pos][0]) / (AWP[p.pos][1] - AWP[p.pos][0]);
  return [clamp(f, -1, 1.25) + clamp((t.w / n - .5) * 1.7 + (r < 26 ? (26 - r) / 25 * .5 : 0), -.8, 1.35) + clamp((p.ovr - [80, 72, 62][t.lv]) / 12, -1, 1) * .5 + z, f];
}
// Honors a player keeps on their profile: [name, year].
function honors(S) {
  const st = Object.values(starters(S)).flat(), give = (p, a) => { (p.aw = p.aw || []).push([a, S.year]); }, bw = wonBowls(S); let fr = null;
  for (const p of S.roster) { if (S.po.win === S.me && !p.rs) give(p, 'Champion'); if (!p.rs) for (const n of bw) give(p, n); if (!st.includes(p)) continue; const [v, f] = awardV(S, p, norm(S, 0, .3)); p.hv = f < .2 ? -9 : v; p.bad = p.pos === 'QB' && (p.st.pi || 0) >= (p.st.pt || 0); if (p.hv >= AWB.aa && f > .7) give(p, 'All-American'); if (p.hv >= AWB.ac && !p.bad) give(p, 'All-Conference'); if (p.yr === 1 && p.hv >= AWB.fr && (!fr || v > fr[1])) fr = [p, v]; }
  if (fr) give(fr[0], 'Freshman of the Year');
  for (const [a, ps] of [['Offensive Player of the Year', ['QB', 'RB', 'WR', 'TE', 'OL']], ['Defensive Player of the Year', ['DL', 'LB', 'DB']]]) { const b = st.filter(p => ps.includes(p.pos) && !p.bad).sort((x, y) => (y.hv || 0) - (x.hv || 0))[0]; if (b && b.hv >= (ps[0] === 'DL' ? AWB.dpoy : AWB.poy)) { give(b, a); say(S, `${b.n} is the conference ${a}.`); } }
  for (const p of S.roster) { delete p.hv; delete p.bad; (p.yrs = p.yrs || []).push({ y: S.year, yr: p.yr, rs: p.rs, ovr: Math.floor(p.ovr), xl: xlOf(p), gp: (p.gp || 0) + (p.pg || 0), st: p.st }); }
}
// The best man of each of your games this season, for the season strip: o the other school, u and h the score, p his position, n his last name, s his numbers.
function noteStar(S, g) {
  const p = P(S, S.mvp), l = p && p.lg, s = {}; if (!l || l.o !== g.opp || l.u !== g.us || l.h !== g.them) return; for (const k of ['py', 'pt', 'pi', 'ry', 'rt', 'cr', 'cy', 'ct', 'sk', 'tk', 'kr', 'kt', 'tt', 'fg']) if (l[k]) s[k] = l[k];
  if (!S.gst || S.gst.y !== S.year) S.gst = { y: S.year, l: [] }; S.gst.l.push({ o: g.opp, u: g.us, h: g.them, p: p.pos, n: p.n.split(' ').pop(), s });
}
// The best man of yours in the game (S.mvp). He is only the game's MVP, and it only counts for him, when you won.
function mvp(S, won) { const v = p => { const d = k => (p.st[k] || 0) - ((p.pst || {})[k] || 0); return d('py') * .04 + d('pt') * 4 - d('pi') * 3 + (d('ry') + d('cy')) * .1 + (d('rt') + d('ct') + d('kt')) * 6 + d('sk') * 3 + d('tk') * 5; }; let b = null, bv = 0, c = null, cv = 0; for (const p of S.roster) { const x = v(p), y = ['tt', 'fg'].reduce((a, k) => a + ((p.st[k] || 0) - ((p.pst || {})[k] || 0)) * (k === 'fg' ? 3 : 1), 0); p.gv = x; if (x > bv) { bv = x; b = p; } if (y > cv) { cv = y; c = p; } p.pst = { ...p.st }; } b = b || c; if (b && won) b.mvp = (b.mvp || 0) + 1; S.mvp = b ? b.id : 0; } // on a bad day the best tackler or the kicker
// Job security. A bad year puts you on the hot seat, and the school says so. On the seat you have to clearly improve, and then it is over.
// One terrible year is only the end when the team was also still losing at the finish, and never in your first year.
const seatNeed = S => clamp((S.hist[0] && S.hist[0].team === S.me ? S.hist[0].rw : 0) + 2, S.exp - 3, S.exp - 1);
const lost4 = S => S.sched.map((_, i) => myGame(S, i)).filter(g => g && g.s).slice(-4).filter(g => (g.h === S.me) !== (g.s[0] > g.s[1])).length;
function hotSeat(S, r) {
  const w = S.regW, was = S.seat || 0, dw = w - S.exp, need = was ? seatNeed(S) : 0, won = `${w}-${S.regL}${r.w + r.l > w + S.regL ? ' in the regular season' : ''}`, awful = !r.title && !r.conf && (dw <= -4 && w <= S.exp * .4 || !w && dw < -1) && S.sec < 45 - patience(S); r.why = ''; S.seat = 0;
  if (was && w < need && !r.title && !r.conf) { r.why = `Another bad year, ${won}. It took ${need} win${need === 1 ? '' : 's'} to stay.`; return true; }
  if (was) { S.sec = Math.max(S.sec, 40); say(S, `You turned it around at ${me(S).n}. The hot seat is gone.`); }
  else if (S.tenure > 1 && awful && lost4(S) > 2 && S.sec < 35) { r.why = `${won}, and they expected ${S.exp} wins. No sign of a turnaround.`; return true; }
  else if (awful || S.sec < 20 && dw < 0 && !r.title) { S.seat = r.seat = 1; S.sec = Math.max(S.sec, 5); r.why = `${won}, and they expected ${S.exp} wins.`; say(S, `You are on the hot seat at ${me(S).n}. They want a better year.`); }
  return false;
}
/* ---------- school records, the chase for them, and what a season leaves behind ---------- */
// S.rec holds the records of the school you coach now: 'py' is one season, 'py.c' a career there. The books of schools you left wait in S.recs.
// Every school starts with records from before your time: [name, position, season: small school, extra at a giant, luck, career: the same three].
const RECS = { py: ['passing yards', 'QB', 1480, 520, 300, 3700, 1300, 700], pt: ['passing touchdowns', 'QB', 14, 5, 5, 34, 12, 10], ry: ['rushing yards', 'RB', 620, 280, 180, 1500, 650, 400], rt: ['rushing touchdowns', 'RB', 7, 3, 3, 16, 7, 6], cy: ['receiving yards', 'WR', 960, 320, 240, 2250, 800, 500], ct: ['touchdown catches', 'WR', 9, 4, 4, 21, 9, 7], sk: ['sacks', 'DL', 5, 2, 2, 11, 4, 4], ic: ['interceptions', 'DB', 8, 2, 3, 18, 5, 5] };
const recHash = (...a) => { let h = 2166136261; for (const x of a) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; } h = Math.imul(h ^ h >>> 16, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
const recName = k => (k.endsWith('.c') ? 'career ' : '') + RECS[k.slice(0, 2)][0];
function oldRec(S, k, c) { const i = Object.keys(RECS).indexOf(k) * 2 + c, id = S.me, h = n => recHash(id * 131 + 7, i, n), r = RECS[k], u = clamp((me(S).pres - 40) / 55, 0, 1), o = 2 + c * 3; return { v: Math.max(2, Math.round((r[o] + u * r[o + 1] + h(1) * r[o + 2]) * GL(S))), n: F1[Math.floor(h(2) * F1.length)] + ' ' + F2[Math.floor(h(3) * F2.length)], p: r[1], y: -Math.floor(2 + h(4) * 27), t: id }; }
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
function seasonIn(S, r) { // at the start of the review: the games, the star, the team's numbers, the spending.
  const t = me(S), po = S.po, L = [], add = (g, at, p) => { if (!g || !g.s || g.bye || g.a === null) return; const h = g.h === S.me, o = S.teams[h ? g.a : g.h], k = rankOf(S, o.id), z = h ? g.s : [g.s[1], g.s[0]]; L.push({ s: `${o.id}${at || (h ? 'h' : 'a')}${z[0]}-${z[1]}${k <= 25 && (o.lv === 2) === (t.lv === 2) ? '#' + k : ''}${p}`, win: z[0] > z[1], q: S.pw[o.id] + (p ? 3 : 0) + (at || h ? 0 : 1.5), m: z[0] - z[1] }); };
  for (let i = 0; i < wkN(S); i++) add(myGame(S, i), '', ''); const cc = po.cc && (po.ccs || []).find(g => g.c === po.cc.c); add(cc, 'n', 'C'); add(po.bowl, 'n', 'B'); if (po.in) po.rounds.forEach((x, i) => add(x.find(g => g.h === S.me || g.a === S.me), i < po.home ? '' : 'n', 'P' + (po.n - i))); r.gs = L.map(x => x.s).join(' ');
  const top = (win, f) => L.map((x, i) => [x.win === win ? f(x) : -1e9, i]).sort((a, b) => b[0] - a[0])[0] || [-1e9], b = top(true, x => x.q + clamp(x.m, 0, 28) * .12), w = top(false, x => -x.q - x.m); r.bt = [b[0] > -1e9 ? b[1] : -1, w[0] > -1e9 ? w[1] : -1];
  r.star = starOf(S, r); r.exp = S.exp; r.p0 = Math.round(t.pres); r.dif = S.dif;
  const X = {}, ts = S.teams.filter(x => S.confs[t.conf].k ? x.conf === t.conf : (x.lv === 2) === (t.lv === 2)); for (const x of ts) X[x.id] = { g: 0, f: 0, a: 0, p: x.yg ? x.yp / x.yg : 0, r: x.yg ? x.yr / x.yg : 0 }; for (const g of allGames(S)) for (const [i, x, y] of [[g.h, g.s[0], g.s[1]], [g.a, g.s[1], g.s[0]]]) if (X[i]) { X[i].g++; X[i].f += x; X[i].a += y; } const M = X[S.me], n = M.g || 1, sum = k => S.roster.reduce((a, p) => a + (p.st[k] || 0), 0); for (const x of Object.values(X)) { x.f /= x.g || 1; x.a /= x.g || 1; } M.p = Math.max(sum('py') + (me(S).wp || 0), sum('cy')) / n; M.r = (sum('ry') + (me(S).wr || 0)) / n; const oth = Object.values(X).filter(x => x.g && x !== M), fa = allowed(S, oth.reduce((a, x) => a + x.a, 0) / (oth.length || 1), M.g), sc = { a: fa, p: lgf(S, 'py'), r: lgf(S, 'ry') }, at = (k, d) => 1 + oth.filter(x => (x[k] * (sc[k] || 1) - M[k]) * d > 0).length, d1 = v => Math.round(v * 10) / 10; r.tm = [d1(M.f), at('f', 1), d1(M.a), at('a', -1), Math.round(M.p), at('p', 1), Math.round(M.r), at('r', 1), ts.length]; if (!S.confs[t.conf].k) r.tm.push(1);
  r.sp = Object.fromEntries(['rec', 'nil', 'port', 'keep', 'inv'].filter(k => S.led[k]).map(k => [k, S.led[k]])); r.rb = S.rbk.l.map(({ k, n, p, o, on, oy }) => ({ k, v: S.rec[k].v, n, p, o, on, oy })); for (const x of r.rb) if (x.k.length < 3) r.notes.push(`${x.n} set the school record for ${recName(x.k)}: ${x.v}.`);
}
function seasonOut(S, r) { skillPts(S, r); r.sec1 = S.sec; r.rep1 = S.rep; r.p1 = Math.round(me(S).pres); r.grade = gradeOf(r); keepGoals(S); } // at its end: what changed, and the grade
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
  const t = me(S), r = { y: S.year, team: S.me, w: t.w, l: t.l, rank: rankOf(S, S.me), title: S.po.win === S.me, conf: S.po.champs.includes(S.me), po: S.po.in, bowl: S.po.bowlWin, bw: wonBowls(S), riv: S.riv, draft: [], notes: [], lv: t.lv, rw: S.regW, rl: S.regL, cw: t.cw, cl: t.cl, crank: S.crank, out: outcome(S), fan: 1, cn: S.confs[t.conf].n }, cy = cyWon(S); if (cy) r.cy = 1;
  S.tot.w += t.w; S.tot.l += t.l; for (const x of S.roster) x.car = merge(x.car || {}, x.st);
  recWeek(S, 1); seasonIn(S, r);
  shelve(S, r);
  const cls = S.board.filter(x => x.st === 'signed'); for (const g of S.goals) { g.done = +({ wins: () => S.regW >= g.n, rival: () => !!S.riv, gpa: () => teamGpa(S) >= g.n, draft: () => false, class: () => cls.some(x => x.stars >= g.n) }[g.k])(); if (g.done) S.cc += g.cc; }
  const cc = S.fcc || 0; const inc = 2 * Math.round(12 + t.pres * .2 + t.w + [3, 0, -2][t.lv]), gifts = Math.min(20, 2 * S.legends.filter(l => l.t === S.me && l.rd < 4 && S.year - l.y > 0 && S.year - l.y < 5).reduce((a, l) => a + (l.rd === 1 ? 2 : 1), 0)), tot = S.fund + inc + gifts, cap = Math.max(capOf(S), reserved(S)), extra = Math.max(0, tot - cap); S.led = { start: Math.min(cap, S.fund), inc, gifts, over: Math.max(0, Math.min(cap, S.fund) + inc + gifts - cap) }; S.fund = Math.min(cap, tot); const conv = Math.floor(extra / 10); S.cc += conv;
  const dw = S.regW - S.exp; r.money = { inc, gifts, draft: 0, extra, conv, cc }; r.sec0 = S.sec; r.rep0 = S.rep; S.sec = clamp(S.sec + dw * 9 + (S.riv ? 5 : -5) + (r.title ? 30 : r.po ? 12 : 0) + (r.conf ? 8 : 0) + (cy ? CYP.sec : 0), 0, 100); S.rep = clamp(Math.round(S.rep + (cy ? CYP.rep : 0) + dw * 2.5 + (r.conf ? 3 : 0) + (r.po ? 4 : 0) + (r.title ? 9 : 0) + (t.w >= 10 ? 5 : 0)), 5, 100);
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
function derby(S) { const g = S.sched && myGame(S, wkN(S) - 1); if (!g || !g.s) return null; const h = g.h === S.me ? 0 : 1; return { y: S.year, o: h ? g.h : g.a, win: g.s[h] > g.s[1 - h], s: [g.s[h], g.s[1 - h]] }; }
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
  const t = me(S), live = !(S.hist[0] && S.hist[0].y === S.year), rows = [...(live ? [{ y: S.year, team: S.me, w: t.w, l: t.l, tg: haul(S), aw: laurels(S.roster, S.year), rank: S.ord ? rankOf(S, S.me) : 0, live: 1, cy: cyWon(S) }] : []), ...S.hist], all = [...S.roster, ...S.legends, ...(S.hof || []), ...(S.out || [])];
  return [...new Set([S.me, ...S.hist.map(h => h.team)])].map(id => {
    const R = rows.filter(h => h.team === id), o = { t: id, y0: Math.min(...R.map(h => h.y), S.year), y1: Math.max(...R.map(h => h.y), 0), now: id === S.me, w: R.reduce((a, h) => a + h.w, 0), l: R.reduce((a, h) => a + h.l, 0), nat: [], conf: [], bowl: [], aw: [], retd: offNo(S, id), riv: rivalry(S, id) };
    for (const h of R) {
      const put = (k, n, opp, us, them) => o[k === 'min' ? 'nat' : k].push({ k, n, y: h.y, w: h.w, l: h.l, rank: h.rank || 0, live: h.live, o: opp, us, them });
      if (h.tg) for (const x of h.tg) put(...x); else { const c = h.title && (S.ch || []).find(c => c.y === h.y), x = c && c[h.lv === 2 ? 'fcs' : 'big']; if (h.title) put(h.lv === 2 ? 'min' : 'nat', '', ...(x && x[0] === id ? x.slice(1) : [])); if (h.conf) put('conf', h.cn || ''); const b = h.bw && h.bw.length ? h.bw : h.bowl ? [/^Won /.test(h.out || '') ? h.out.slice(4) : ''] : []; for (const n of b) put('bowl', n); }
      for (const [a, n, pos, pid] of h.aw || laurels(all, h.y)) o.aw.push({ k: 'aw', a, n, pos, id: pid, y: h.y });
      if (h.cy) o.aw.push({ k: 'aw', a: CYP.a, n: S.coach, pos: 'HC', id: 'hc', y: h.y });
    } return o;
  });
}
const epi = (S, rd) => pick(S, rd === 1 ? ['Ten-year starter, two rings.', 'Rookie of the year, then five all-star seasons.', 'Franchise cornerstone.', 'Big contract, bad knee, great broadcaster.'] : ['Solid starter for seven seasons.', 'Special-teams captain, fan favorite.', 'Played for four teams in nine years.', 'Came home to coach high school ball.']);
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
/* ---------- the coach's contract, and the market for coaches ---------- */
// S.deal: n seasons signed for, l seasons left (during a season with this one, after it without), w wins a normal season there should bring, pay credits at the start of every season, on: 1 once signed,
// m the most seasons they offer, ex: 1 while the school offers an extension. A career from before contracts gets a running one: 4 seasons minus those at the school, at least 1.
const deal = S => S.deal || (S.deal = S.phase === 'jobs' ? oldJobs(S) : (l => ({ ...newDeal(S, S.me), n: Math.max(3, l), l }))(clamp(4 - (S.tenure || 0), 1, 4)));
// A career that was choosing between offers when contracts came keeps those offers.
function oldJobs(S) { S.offers = S.offers || []; S.mk = { y: S.year, l: S.offers.filter(o => o !== S.me).map(o => [o, '']) }; return { ...newDeal(S, S.me), l: 0 }; }
const payOf = (S, id, n) => clamp(Math.round(3 + (S.teams[id].pres - 45) / 17), 3, 6) + clamp(n, 1, 4) - 2;
// HOTUP: how much bigger your name counts for them after such a year.
// Doing really well: a title, the playoffs, or three wins more than they asked for. Then other schools call even a coach who is under contract, and buy him out of it.
const HOTUP = 9, hotYear = S => { const r = S.hist[0]; return !!r && !r.fired && !!(r.title || r.conf || r.po || r.rw - (r.exp === undefined ? S.exp : r.exp) > 2); };
const goodYear = S => { const r = S.hist[0]; return !!r && !r.fired && !!(r.title || r.conf || r.po || r.rw >= (r.exp === undefined ? S.exp : r.exp)); };
// What a school puts on the table. After a year on the hot seat your own school gives you one more season, no more.
function newDeal(S, id) { const own = id === S.me && S.hist.length > 0, m = own && S.seat ? 1 : own || !S.hist.length || S.rep - askOf(S, S.teams[id]) >= 5 ? 4 : 3, n = Math.min(3, m), up = own && goodYear(S) ? 1 : 0; return { n, l: n, m, up, w: jobInfo(S, id).wins, pay: payOf(S, id, n) + up, on: 1 }; }
const dealOpts = S => S.deal.ex ? [2, 3] : [1, 2, 3, 4].filter(n => S.deal.m === 1 ? n === 1 : n > 1 && n <= (S.deal.m || 4)), dealPay = (S, n) => S.deal.ex ? Math.min(9, Math.max(S.deal.pay, payOf(S, S.me, 2)) + n - 1) : payOf(S, S.me, n) + (S.deal.up || 0);
// Signing. A long contract pays more a season and starts with more trust.
function signDeal(S, n) {
  const d = deal(S), ex = d.ex, o = dealOpts(S); if (!o.includes(n)) n = o[o.length - 1]; const pay = dealPay(S, n), l = ex ? d.l + n : n, first = S.phase === 'pre' && !S.hist.length;
  S.sec = first || !ex && S.tenure === 0 ? 60 + 5 * (n - 2) : clamp(S.sec + (ex ? 5 : 0), 0, 100); S.deal = { n: l, l, m: d.m, w: jobInfo(S, S.me).wins, pay, on: 1 }; if (first) S.cc += pay; say(S, ex ? `You signed for ${n} more seasons at ${me(S).n}.` : `You signed for ${n} season${n > 1 ? 's' : ''} at ${me(S).n}.`); return '';
}
const payFor = (S, x) => x.now || payOf(S, x.id, x.m) + (x.up || 0);
const patience = S => S.deal ? clamp((S.deal.n - 3) * 6, -6, 9) : 0, freeCoach = S => !!(S.hist[0] && S.hist[0].fired) || deal(S).l < 1, courted = S => freeCoach(S) || S.phase === 'jobs' && (S.offers || []).some(i => i !== S.me);
// Every off-season about one school in eight looks for a coach: fired after a bad year against what was expected, retired, or gone to a bigger school. The bigger job is taken then, and his old one opens.
// S.mk.l: [school, why (f fired, r retired, m moved up), the school he left for]. At least two jobs stay open on every level. Kept in the save, so the page is the same every time.
function openJobs(S) {
  const T = S.teams.filter(t => t.id !== S.me), av = S.confs.map((c, i) => { const m = S.teams.filter(t => c.k ? t.conf === i : t.lv === c.l); return m.reduce((a, t) => a + t.pres, 0) / Math.max(1, m.length); }), L = confRank(S), need = t => jobNeed(S, t, L), u = (t, k) => wxh(S.seed, S.year, t.id, k), was = S.mk ? S.mk.l.map(x => x[0]) : [], up = {}, out = [], has = id => out.some(x => x[0] === id);
  for (const t of T) up[t.id] = t.w - (t.w + t.l) / (1 + Math.exp(-(t.pres - av[t.conf]) / 13)); const bad = t => clamp((t.base - t.pres) * .12, -1, 1.5) - up[t.id] + (u(t, 90) - .5) * 1.6;
  for (const lv of [0, 1, 2]) { const l = T.filter(t => t.lv === lv && !was.includes(t.id) && !coAt(S, t.id)); out.push(...l.filter(t => t.w <= t.l + 2).sort((a, b) => bad(b) - bad(a)).filter((t, i) => i < 2 || bad(t) > .8).slice(0, Math.max(2, Math.round(l.length * .09))).map(t => [t.id, 'f'])); }
  for (const t of T) if (u(t, 91) < .04 && !has(t.id)) out.push([t.id, 'r']);
  const busy = out.map(x => x[0]); for (const x of out.slice().sort((a, b) => need(S.teams[b[0]]) - need(S.teams[a[0]]))) { const t = S.teams[x[0]], v = need(t); if (u(t, 92) > .4 || out.filter(y => S.teams[y[0]].lv === t.lv).length < 3) continue; const c = T.filter(q => need(q) < v - 5 && need(q) > v - 32 && q.w > q.l + 2 && up[q.id] > 1 && !busy.includes(q.id)).sort((a, b) => up[b.id] - up[a.id])[0]; if (c) { busy.push(c.id); x.splice(0, 3, c.id, 'm', t.id); } }
  return { y: S.year, l: out };
}
// The coach rating at which a school wants you now. The last two seasons count against what was asked of you, and a step up a level takes a big season or a bigger name.
const formOf = S => { const h = S.hist.slice(0, 2).filter(r => r.exp !== undefined); return h.length ? clamp(h.reduce((a, r) => a + r.rw - r.exp, 0) / h.length * 1.5, -6, 6) : 0; };
const bigYear = S => { const r = S.hist[0]; return !!r && !!(r.title || r.po || r.rw - S.exp > 2); };
const jump = S => S.hist[0] && S.hist[0].title ? 0 : bigYear(S) ? 4 : goodYear(S) ? 8 : 14;
function askOf(S, t, L) { const f = S.hist[0] && S.hist[0].fired, up = Math.max(0, me(S).lv - t.lv); return Math.ceil(jobNeed(S, t, L) + (f ? 4 : -CALL - formOf(S)) + up * jump(S)); }
// The market as the page shows it: your own school, the jobs that want you, then the others. The best school first.
function market(S) {
  const L = confRank(S), r = S.hist[0], row = (id, x) => ({ id, ...newDeal(S, id), ...x }), v = x => jobNeed(S, S.teams[x.id], L), l = (S.mk ? S.mk.l : []).map(([id, why, to]) => row(id, { why, to, ok: S.offers.includes(id), at: clamp(askOf(S, S.teams[id], L), 5, 99), big: +(askOf(S, S.teams[id], L) - Math.max(0, me(S).lv - S.teams[id].lv) * (jump(S) - 4) <= S.rep && !bigYear(S)) })).filter(x => x.ok || x.at > S.rep).sort((a, b) => b.ok - a.ok || v(b) - v(a));
  return r && r.fired ? l : [freeCoach(S) ? row(S.me, { own: 1, ok: true }) : { id: S.me, own: 1, ok: true, m: S.deal.l, w: S.deal.w, now: S.deal.pay }, ...l];
}
function toJobs(S) { // reach = how hard a job you can get. It is always shown.
  runDraft(S); const f = S.hist[0].fired, d = deal(S), reach = S.rep + (f ? -4 : CALL + formOf(S)), L = confRank(S), need = t => jobNeed(S, t, L); S.reach = reach; S.wild = -1; d.l = f ? 0 : Math.max(0, d.l - 1); d.ex = +(d.l > 0 && d.l < 3 && goodYear(S)); S.mk = openJobs(S); S.offers = [];
  // Under contract only better schools call (or, when there are hardly any, some about as good), at most three, and only after a really good season (hotYear). Without one the best dozen of the open jobs that want you do. Schools far below yours do not try, unless there is little else. A fired coach always has at least two of the smaller ones.
  if (freeCoach(S)) { const o = S.mk.l.map(x => x[0]), y = o.filter(i => askOf(S, S.teams[i], L) <= S.rep).sort((a, b) => need(S.teams[b]) - need(S.teams[a])), w = y.filter(i => need(S.teams[i]) > need(me(S)) - 20), few = goodYear(S) ? 6 : 3; S.offers = (w.length < few ? y.slice(0, few) : w).slice(0, 12); if (!f) wildCall(S, need, reach); else for (const i of o.sort((a, b) => need(S.teams[a]) - need(S.teams[b]))) if (S.offers.length < 2 && !S.offers.includes(i)) S.offers.push(i); }
  else if (hotYear(S)) { const v = need(me(S)), p0 = me(S).pres, y = S.mk.l.map(x => S.teams[x[0]]).filter(t => askOf(S, t, L) <= S.rep + HOTUP).sort((a, b) => need(b) - need(a)), up = y.filter(t => need(t) > v + 3 && t.pres > p0); S.offers = (up.length > 1 ? up : y.filter(t => up.includes(t) || need(t) > v - 9 && t.pres > p0 - 8 && t.lv <= me(S).lv)).slice(0, 3).map(t => t.id); if (S.offers.length < 3) wildCall(S, need, reach); }
  S.offers.sort((a, b) => need(S.teams[b]) - need(S.teams[a])); S.phase = 'jobs';
  S.invite = null; const t = me(S); if (!f && t.lv > 0 && S.tenure > 1 && t.w >= 9 && t.pres >= [0, 68, 58][t.lv]) { const c = S.confs.map((c, i) => i).filter(i => S.confs[i].l === t.lv - 1 && S.confs[i].k && S.teams.filter(x => x.conf === i).length < 20), av = i => { const m = S.teams.filter(x => x.conf === i); return m.reduce((a, x) => a + x.pres, 0) / m.length; }; if (c.length) S.invite = c.sort((a, b) => av(a) - av(b))[Math.min(c.length - 1, ri(S, 0, 2))]; }
}
// A great season can bring one call from well above your level.
function wildCall(S, need, reach) {
  const r = S.hist[0], dw = r.rw - S.exp; if (!(r.title || dw >= 4 || r.po && dw >= 2) || hsh(S, 1) > (r.title ? .9 : .5)) return;
  const a = S.mk.l.map(x => S.teams[x[0]]).filter(t => !S.offers.includes(t.id) && need(t) > reach && need(t) <= reach + (r.title ? 20 : 14) && t.pres > me(S).pres + 3); if (!a.length) return; S.wild = a[Math.floor(hsh(S, 2) * a.length)].id; S.offers.push(S.wild);
}
function takeJob(S, id, bring) {
  const out = id !== S.me && S.hist[0] && !S.hist[0].fired && S.deal && S.deal.l > 0;
  if (id !== S.me || deal(S).l < 1) S.deal = newDeal(S, id); S.deal.ex = 0;
  if (id !== S.me) { flag(S, 'job'); const b = P(S, bring), old = S.me; S.me = id; S.tenure = 0; S.fb = {}; S.fw = {}; S.seat = 0; S.sec = 60; S.fans = 40; { const n = clamp(Math.round((me(S).pres - 40) / 11), 1, 5); S.fac = { train: n, acad: n, stad: n }; } S.oc = S.dc = null; S.invite = null; S.pin = b ? [b] : []; mkRoster(S, me(S).pres, 0, 3); if (b) { b.mor = 85; b.why = ''; b.prom = 0; if (offNo(S).some(r => r.no === b.no)) b.no = 0; S.roster.push(b); numbers(S); } moveBoard(S, old); S.fund = Math.min(capOf(S), 2 * (22 + Math.round(me(S).pres / 8))); S.led = { start: S.fund }; S.inv = {}; say(S, out ? `${me(S).n} buys out your contract. You take over there.` : `You take over at ${me(S).n}.`); press(S, 'job', b ? { with: b.n } : {}); }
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
  if (S.wy !== S.year && S.tenure) watch({ ...S, po: null, news: [] }); S.phase = 'portal'; S.pday = 1; S.pvis = 1; S.ptk = PITCHES; const t = { pres: class1(me(S).pres) - Math.max(0, me(S).pres - 74) * .6 + Math.max(0, me(S).pres - 88) * .5 }; S.pout = []; for (const p of S.roster) {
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
function keep(S, id, yes) { const o = S.pout.find(x => x.id === id); if (o.d) return 'Already decided'; const p = P(S, id); if (yes) { if (S.fund - bids(S) < o.cost) return 'Not enough in the fund'; pay(S, 'keep', o.cost); o.d = 'kept'; p.mor = clamp(p.mor + 15, 70, 100); } else { o.d = 'left'; S.roster = S.roster.filter(p => p.id !== id); say(S, `${p.pos} ${p.n} transfers to ${S.teams[o.to].n}.`); } return ''; }
// A promise of playing time is free, but it can fail, and breaking it next season costs you the player.
const vowPc = (S, o) => { const p = P(S, o.id); return clamp(.3 + (p.mor - 40) / 150 + ({ 'Wants to play': .3, 'You broke a promise': -.3 }[o.why] || 0), .08, .85); };
function vow(S, id) { const o = S.pout.find(x => x.id === id), p = P(S, id); if (o.d) return 'Already decided'; if (chance(S, vowPc(S, o))) { o.d = 'kept'; p.prom = 1; p.mor = Math.max(62, p.mor + 8); return `${p.n} believes you and stays`; } keep(S, id, false); return `${p.n} did not buy it and leaves for ${S.teams[o.to].n}`; }
const bidCost = (p, k) => k === 2 ? Math.ceil(p.cost * 1.5) : p.cost, bids = S => S.phase === 'portal' ? reserved(S) : 0;
// Everybody knows one thing he cares about (w); the second one (want2) comes out when you sell him the right subject. PITCHES talks a day for the whole portal, and no subject works twice on the same man.
const PITCHES = 4, talks = S => S.ptk ?? PITCHES, want2 = p => { const l = Object.keys(WANTS).filter(k => k !== p.w); return l[mix(p.id, 9) % l.length]; }, knows2 = p => (p.pt || []).includes(want2(p));
const sold = (S, p) => (p.pt || []).reduce((a, k) => a + (k === p.w ? .05 + fit(S, p, k) * .17 : k === want2(p) ? .05 + fit(S, p, k) * .13 : 0), 0);
function sell(S, id, k) {
  const p = S.pin.find(x => x.id === id); if (!p || p.st8) return 'Already decided'; if (!WANTS[k] || (p.pt || []).includes(k)) return 'You already talked about that'; if (talks(S) < 1) return 'No pitches left today'; S.ptk = talks(S) - 1; p.pt = [...(p.pt || []), k];
  const g = fit(S, p, k), n = p.n.split(' ').pop(); return k !== p.w && k !== want2(p) ? `${n} does not care about that` : g > .6 ? `${n} loves it` : g > .3 ? `${n} likes what he hears` : `${n} cares about that, but your school is weak there`;
}
// The race for him: [school, share], the leader first. Your share is the chance that he signs with you if you make the fair offer or the one that is out. hot: how often his favorite other school has raised its offer.
function portalRace(S, p) { const m = p.st8 ? 0 : bidPc(S, p, p.off || 1), w = p.riv.map((t, i) => 1 + mix(p.id, t) % 100 / 100 + (i ? 0 : (p.hot || 0) * .8)), s = w.reduce((a, b) => a + b, 0); return [[S.me, m], ...p.riv.map((t, i) => [t, (1 - m) * w[i] / s])].sort((a, b) => b[1] - a[1]); }
const goesTo = (S, p) => { const L = portalRace(S, p).filter(x => x[0] !== S.me), s = L.reduce((a, x) => a + x[1], 0); let r = rnd(S); return (L.find(x => (r -= x[1] / s) < 0) || L[0])[0]; };
// What he did last season, from how good he is and the part he played: a star at a small school, a backup at a big one, a high school senior. The same man always has the same numbers, so nothing is saved. As long as your own quarters.
function pastSt(S, p) {
  const r = k => mix(p.id, 50 + k) % 1000 / 1000, u = k => .8 + r(k) * .4, n = v => Math.max(0, Math.round(v)), q = clamp((p.ovr - 62) / 14 + ({ up: .6, late: 1.2, down: -.2 }[p.kind] || 0), -1.2, 3), gp = p.kind === 'down' ? 3 + Math.floor(r(1) * 4) : p.kind === 'late' ? 9 + Math.floor(r(1) * 3) : 10 + Math.floor(r(1) * 4), k = GL(S) * gp * (p.kind === 'down' ? .5 : 1), o = { gp }, P = p.pos;
  if (P === 'QB') { o.pa = n(21 * u(2) * k); o.pc = n(o.pa * clamp(.56 + q * .04 + (r(3) - .5) * .06, .4, .74)); o.py = n(o.pc * (10.2 + q) * u(4)); o.pt = n((1 + q * .45) * k * u(5)); o.pi = n(Math.max(.15, .6 - q * .14) * k * u(6)); }
  else if (P === 'RB') { o.ra = n(13 * u(2) * k); o.ry = n(o.ra * (4.4 + q * .7) * (.9 + r(3) * .2)); o.rt = n((.45 + q * .3) * k * u(4)); }
  else if (P === 'WR' || P === 'TE') { o.cr = n((P === 'WR' ? 4.6 : 3) * (1 + q * .12) * u(2) * k); o.cy = n(o.cr * (12 + q * .8) * (.9 + r(3) * .2)); o.ct = n((P === 'WR' ? .4 : .28) * (1 + q * .5) * k * u(4)); }
  else if (P === 'K') { o.fa = n(1.5 * u(2) * gp); o.fg = Math.min(o.fa, n(o.fa * clamp(.6 + (p.ovr - 55) * .008 + (r(3) - .5) * .08, .4, .97))); o.lk = n(38 + q * 5 + r(4) * 6); }
  else if (P !== 'OL') { const [a, b, c] = { DL: [2.6, .5, 0], LB: [4.6, .2, .08], DB: [3.4, .02, .28] }[P], x = Math.max(.3, 1 + q * .45); o.tt = n(a * u(2) * k * (.8 + x * .2)); o.sk = n(b * x * k * u(3)); o.ic = n(c * x * k * u(4)); o.ff = n(.1 * x * k * u(5)); }
  return o;
}
// The chance shown on the card is the real one: your offer, what they want, your school's name, a promise and a visit, against how many schools are after them.
const bidPc = (S, p, k = p.off) => k ? clamp(.1 + [0, .2, .34][k] + fit(S, p, p.w) * .1 + sold(S, p) - (p.hot || 0) * .05 + clamp((brand(me(S)) - p.ovr + 6) / 70, -.15, .15) + (p.prom ? .12 : 0) + (p.vis ? .12 : 0) - p.riv.length * .05 - (dif(S).riv - 1) * .4, .04, .93) : 0;
// k: 0 no offer, 1 fair, 2 big. The money is held while the offer is out and spent only if the player signs.
function bid(S, id, k) { const p = S.pin.find(x => x.id === id); if (p.st8) return 'Already decided'; if (p.off === k) k = 0; const held = bids(S) - (p.off ? bidCost(p, p.off) : 0); if (k && S.fund - held < bidCost(p, k)) return 'Not enough in the fund'; if (k && spotsNow(S) <= 0) return 'Roster is full'; p.off = k; return ''; }
function portalVisit(S, id) { const p = S.pin.find(x => x.id === id); if (p.st8 || p.vis) return 'Already visited'; if (!S.pvis) return 'One campus visit a day'; S.pvis--; p.vis = 1; return ''; }
function portalDay(S) {
  if (S.pday > 3) return []; const out = []; for (const p of S.pin.filter(p => p.day === S.pday && !p.st8).sort((a, b) => b.off - a.off || b.ovr - a.ovr)) {
    const mine = p.off > 0, room = spotsNow(S) > 0; if (mine && room && chance(S, bidPc(S, p))) { p.st8 = 'in'; pay(S, 'port', bidCost(p, p.off)); const { cost, kind, riv, day, off, vis, st8, was, w, near, pt, hot, ...q } = p; S.roster.push({ ...q, mor: 72 }); numbers(S); out.push(`${p.n} signs with you!`); say(S, `${p.pos} ${p.n} joins from ${kind === 'late' ? 'high school' : S.teams[was].n}.`); }
    else { p.st8 = 'out'; p.to = goesTo(S, p); if (mine) out.push(room ? `${p.n} picks ${S.teams[p.to].n}.` : `No spot left for ${p.n}.`); }
  } S.pday++; S.pvis = 1; S.ptk = PITCHES; for (const p of S.pin) if (!p.st8 && chance(S, .35)) { p.hot = (p.hot || 0) + 1; if (p.off) out.push(`${S.teams[p.riv[0]].n} raises its offer for ${p.n}.`); } recTick(S); return out;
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
  for (const p of S.roster) { if (p.rs) { p.rs = 0; p.rsUsed = 1; } else p.yr++; p.gpa = clamp(p.gpa + .35, 2.2, 4); p.mor = clamp(p.mor + 5, 50, 90); lift(p, ATT[p.pos].map((_, i) => Math.max(0, p.pot + lean0(p)[i] - p.ovr - lean(p)[i]) * .12)); p.inj = p.sus = p.sit = p.gp = p.pg = p.nick = p.dn = 0; delete p.cd; p.why = ''; p.mt = -1; p.st = {}; p.pst = {}; }
  for (const r of S.board.filter(r => r.st === 'signed')) { const { stars, w, i, ri: a, rv, sc, off, vis, near, vw, st, tops, db, nil, fw, safe, cm, pw, x, tch, up, ...p } = r; S.roster.push({ ...p, st: {}, from: S.year + 1 }); }
  for (const t of S.teams) if (t.id !== S.me) { t.off = clamp(t.off * .35 + norm(S, class1(t.pres), 4) * .65, 36, 97); t.def = clamp(t.def * .35 + norm(S, class1(t.pres), 4) * .65, 36, 97); }
  coLeave(S); coGrow(S); wear(S); for (const k of ['oc', 'dc']) if (S[k] && --S[k].yrs <= 0) { say(S, `Your ${k === 'oc' ? 'offensive' : 'defensive'} coordinator's contract is up. An interim takes over.`); S[k] = null; }
  keepGoals(S); S.year++; S.tenure++; { const p = deal(S).pay; S.cc += p; say(S, `Your contract pays ${p} credits for this season.`); } S.fans = fanYear(S.fans); preseason(S);
}
// A coordinator with stars to gain gets one after a really good season: 11 wins or a title. His last year is too late for that.
function coGrow(S) {
  const h = S.hist[0]; if (!h || h.team !== S.me || !(h.w >= 11 || h.conf || h.title)) return;
  for (const k of ['oc', 'dc']) if (S[k] && S[k].lv < 3 && S[k].yrs > 1) { S[k].lv++; say(S, `Your ${COS[k]} coordinator got better: he earned a star.`); }
}
// Buildings wear out. S.fb: the most boxes each one ever had at this school. S.fw: the last season it got a new box or lost one.
// From 7 boxes on one goes every season, below that every second one, never the last one, never when it got a new box this season (a repair does not count) and never in the first season at a school.
const FACN = { stad: 'stadium', train: 'training', acad: 'academics' };
const facBest = (S, k) => Math.max(S.fac[k], S.fb && S.fb[k] || 0), facBroke = (S, k) => facBest(S, k) - S.fac[k];
const wearDue = (S, k) => S.fac[k] > 1 && S.tenure > 1 && !!S.fw && S.fw[k] !== undefined && S.year - S.fw[k] >= (S.fac[k] > 6 ? 1 : 2);
// A box you had before costs half.
const buildCost = (S, k) => { const c = facCost(S.fac[k]); return facBroke(S, k) ? Math.ceil(c / 2) : c; }, canFix = S => Object.keys(FACN).some(k => facBroke(S, k) && S.cc >= buildCost(S, k));
function wear(S) {
  const L = Object.keys(FACN).filter(k => wearDue(S, k)); S.fb = { ...S.fb }; S.fw = { ...S.fw };
  for (const k in FACN) { S.fb[k] = facBest(S, k); if (L.includes(k)) S.fac[k]--; if (L.includes(k) || S.fw[k] === undefined) S.fw[k] = S.year; }
  if (L.length) say(S, `Wear and tear: ${L.map(k => FACN[k]).join(', ').replace(/, (?!.*, )/, ' and ')} lost a box.`);
}
const facCost = lv => lv < 10 ? lv + 2 : 0;
function build(S, k) { const c = buildCost(S, k); if (S.fac[k] >= 10) return 'Fully built'; if (S.cc < c) return 'Not enough credits'; S.cc -= c; if (!facBroke(S, k)) S.fw = { ...S.fw, [k]: S.year }; S.fac[k]++; return ''; }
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
  // The clock used to run off between plays. Without that one minute holds as many plays as two did, so every length moves down one, and the old school records with it.
  if (S.ck !== 2) { S.ck = 2; const was = S.qlen || 120, g = S.g; S.qlen = was > 120 ? 120 : 60; const k = GL(S) / (was / 120); if (k !== 1) for (const R of [S.rec, ...Object.values(S.recs || {})]) for (const r of Object.values(R || {})) if (r && r.y < 0) r.v = Math.round(r.v * k); if (g) { g.clk = Math.min(S.qlen, Math.ceil(g.clk * S.qlen / was)); delete g.ro; delete g.outs; } }
  // The other games of a running season, brought down to the length of yours.
  if (!S.sh) { S.sh = 1; for (const g of allGames(S)) if (g.h !== S.me && g.a !== S.me) { const [a, b] = g.s, z = short(S, Math.max(a, b), Math.min(a, b)); g.s = a > b ? z : [z[1], z[0]]; } }
  if (S.g && S.g.ot) otFill(S.g);
  if (!S.d1) division1(S); deal(S);
  numbers(S);
  if (S.rt === undefined) { S.rt = S.week; for (const r of S.board) if (r.st === 'open') r.cm = Math.max(S.week + 1, decDay(S, r.stars)); if (S.phase === 'post' && S.po && S.po.rounds.length) S.wy = S.year; }
  if (S.g && !S.g.gd) gdStart(S);
  if (S.ev && !(EV[S.ev.k] && P(S, S.ev.p))) S.ev = null;
  // Until 15 the best man of a lost game was called its MVP too. This season's games say who that was, so those go. (mvx: done)
  if (!S.mvx) { S.mvx = 1; if (S.gst && S.gst.y === S.year) for (const x of S.gst.l) if (x.u < x.h) { const p = S.roster.find(p => p.pos === x.p && p.n.split(' ').pop() === x.n && p.mvp > 0); if (p) p.mvp--; } }
  return S;
}
function old1(S) {
  const d = parse(PACK); S.v = 2; S.confs = d.confs.slice(0, 1 + Math.max(...S.teams.map(t => t.conf))); S.ch = []; S.ach = {}; S.simd = 0; S.teams.forEach((t, i) => { t.lv = d.confs[t.conf].l; t.base = d.teams[i].pres; t.rv = i ^ 1; t.st = ''; }); S.tut = S.tut || [];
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
// An ordinary week with a game in it, and nothing left to answer.
const calmWk = S => S.phase === 'week' && !S.ev && S.week > 2 && !!myGame(S), oppOf = S => { const g = myGame(S); return g.h === S.me ? g.a : g.h; };
// key: [level, roster strength, stop when]
const DEMO = { camp: [0, 84, S => S.phase === 'pre' && S.year > 1 && !!S.camp], show: [0, 90, S => !!(S.po && S.po.sh) && S.po.in && S.po.sh.me[6] > 1], list: [0, 95, () => 1], race: [0, 97, S => calmWk(S) && S.week > 8 && heis(S).slice(0, 4).some(x => x.mine)], night: [0, 98, S => !!(S.hz && S.hz.win) && S.hz.fin.slice(0, 4).some(x => x.mine)], coty: [1, 92, S => !!(S.hz && S.hz.win) && cyWon(S)],
  srd: [0, 88, S => calmWk(S) && srOn(S) > 2], rvg: [0, 72, S => { if (!calmWk(S)) return false; const b = bigGame(S), q = b && b.k === 'riv' ? null : grudge(S, oppOf(S)); return !!q && q.k === 'rev'; }], blk: [0, 90, S => calmWk(S) && !!homeAt(S, S.week) && !!blackout(S)], bye: [0, 88, S => S.phase === 'week' && !S.ev && offWk(S, S.week)],
  aft: [0, 85, S => !!S.ev && S.ev.w === 2 && S.week > 2], talk: [0, 85, calmWk], sus: [0, 88, S => calmWk(S) && S.week > 4], form: [0, 88, S => calmWk(S) && !!homeAt(S, S.week)], qb: [0, 88, S => calmWk(S) && !!homeAt(S, S.week)], flag: [0, 88, S => calmWk(S) && !!homeAt(S, S.week)], late: [0, 88, S => calmWk(S) && !!homeAt(S, S.week)], def: [0, 88, S => calmWk(S) && !!homeAt(S, S.week)],
  pre: [0, 0, () => 1], mid: [0, 0, S => S.week >= 7], squad: [0, 0, S => S.week >= 3], dil: [0, 0, calmWk], cc: [0, 97, inCC], gameday: [0, 95, S => S.phase === 'week' && S.week > 4 && !S.ev && !!gdMine(S)], big: [0, 99, S => myPo(S)], champ: [0, 99, S => myPo(S) && S.po.r === S.po.n - 1], watch: [0, 66, S => live(S) && S.roster.filter(p => p.why).length > 1], sign: [0, 85, S => S.phase === 'sign' && hatShow(S).some((x, i, l) => i === l.length - 1 && x.ok && x.r.stars > 3)], nat: [0, 99, S => myPo(S) && S.po.r === S.po.n - 1], sm: [2, 90, S => myPo(S)], smf: [2, 92, S => myPo(S) && S.po.r === S.po.n - 1], pick: [0, 99, S => canPick(S)], bowl: [0, 76, S => S.phase === 'post' && !!S.po.bowl && !S.po.bowl.s && me(S).lv < 1], rev: [0, 99, S => S.phase === 'review'], draft: [0, 95, S => S.phase === 'review' && S.roster.some(p => p.yr === 4 && p.ovr > 84)], decl: [0, 90, S => S.phase === 'review'], inv: [0, 95, S => S.phase === 'portal' && S.hist[0].draft.length > 0], jobs: [1, 90, S => S.phase === 'jobs' && S.offers.length > 0], ctro: [1, 92, S => S.phase === 'jobs' && !freeCoach(S) && S.invite == null && S.offers.length > 1], fired: [0, 45, S => S.phase === 'review'], invite: [2, 92, S => S.phase === 'jobs'], portal: [0, 0, S => S.phase === 'portal'], years: [2, 0, S => S.year > 5 && S.week > 0] };
function demo(pk, key) {
  const [lv, str, stop] = DEMO[key]; let S; for (let z = 0; z < 25; z++) {
    const t0 = parse(pk || PACK), ls = top3({ teams: t0.teams, confs: t0.confs }, t0.confs.some(c => c.l === lv) ? lv : 1), team = ls[z % ls.length].id; S = newCareer({ pack: pk, team, seed: 40 + z * 97, dif: str > 80 ? 'easy' : 'med' }); S.demo = key; if (key !== 'pre') { mkRoster(S, str || me(S).pres, 1); S.exp = expWins(S); }
    if (key === 'jobs') S.deal = { ...newDeal(S, S.me), l: 1 }; if (key === 'ctro') S.deal = { ...newDeal(S, S.me), n: 4, l: 4 }; if (key === 'fired') { S.tenure = 3; S.sec = 1; S.seat = 1; S.hist = []; } if (auto(S, stop)) { if (key === 'fired' && !S.hist[0].fired) continue; break; }
  }
  if (key === 'squad') { const st = starters(S), b = S.roster.find(p => !isStarter(S, p)); st.WR[1].sit = 1; st.LB[0].inj = 3; st.DB[0].sus = 1; st.DB[0].gpa = 1.9; if (b) { b.rs = 1; } setMine(S); }
  if (key === 'blk' && blackout(S) === 'can') setBlack(S);
  if (key === 'talk') { const p = starters(S).QB[0]; if (p) { p.mor = 48; p.gpa = Math.min(p.gpa, 2.4); } S.cc = 30; }
  if (key === 'sus') { const st = starters(S); for (const p of [st.QB[0], st.WR[0]]) if (p) { p.sus = 1; p.gpa = 1.9; } S.cc = 30; setMine(S); }
  // Straight into a game, at the moment it is about.
  const at = { form: { q: 1, clk: 60, us: 0, them: 0, pos: 30, fm: 1 }, qb: { q: 1, clk: 45, us: 0, them: 0, pos: 30 }, flag: { q: 4, clk: 40, us: 17, them: 20, pos: 60, down: 3, togo: 8 }, late: { q: 4, clk: 27, us: 17, them: 19, pos: 66 }, def: { q: 4, clk: 40, us: 20, them: 21, pos: 30, side: 'D' } }[key];
  if (at && kickoff(S)) {
    S.tips = S.tipk = 1; if (key !== 'qb') S.tipr = 1; Object.assign(S.g, { side: 'O', down: 1, togo: 10, kr: 0, sr: 0, brk: '', seen: 1, ro: 0, log: [{ t: 'Practice', s: `${at.us}-${at.them}`, good: 0 }] }, at); noFlag(S);
    if (key === 'flag') { const was = JSON.stringify(S), st = starters(S).WR, w = st[0] || st[1], u = { r: 'inc', y: 0, to: 0, note: 'line' }; call(S, 'pass', { ...u, sec: 5 }); S.g.hurt = null; markCall(S, { k: 'side', w: 1, m: .12, by: 0, no: w ? numOf(S, w) : 84, sk: 1, c: 'pass', u, t: { r: 'pass', y: 14, to: 0, note: 'oob', who: 'wr1', sec: 5 }, at: { dn: 3, tg: 8, pos: 60, q: 4, clk: 40, ot: 0 } }, was); }
  }
  if (key === 'champ' && postKick(S)) { Object.assign(S.g, { us: 34, them: 27, over: 1, win: 1 }); finishPost(S); }
  if (key === 'draft') runDraft(S);
  if (key === 'decl') { const k = S.roster.filter(p => !p.rs), j = k.filter(p => p.yr < 4), s = k.find(p => p.yr === 4); j.slice(0, 2).forEach(p => { p.yr = 3; p.ovr = 91; p.tr = ''; p.gp = 12; }); j.slice(2, 4).forEach((p, i) => { p.gp = 1 + i * 2; p.rsUsed = 0; }); if (s) { s.gp = 3; s.rsUsed = 0; } mkDecl(S, 1); }
  if (key === 'portal') { S.roster.slice(0, 5).filter((_, i) => i % 2 === 0).forEach(p => { p.mor = 30; p.tr = ''; p.rs = 0; }); mkPortal(S); }
  if (key === 'dil') { S.evw = ''; before(S); } if (key !== 'dil' && key !== 'aft') { S.ev = null; S.evw = evKey(S); }
  if (S.po && S.po.sh) { S.po.sh.done = +(key !== 'show'); if (key === 'show') S.hz.seen = 1; } if (key === 'jobs') S.invite = null; if (key === 'invite') S.invite = S.confs.findIndex(c => c.l === 1 && c.k); S.dif = 'ext'; return S;
}
const API = { farOn, farRace, courted, hotYear, deal, newDeal, dealOpts, dealPay, payFor, signDeal, freeCoach, openJobs, askOf, market, bigYear, goodYear, gives, facBest, facBroke, wearDue, buildCost, canFix, boosts, hzVal, short, LGF, TGT, HZS, AWP, AWB, awardV, fanMove, fanYear, endCamp, most, sell, talks, want2, knows2, portalRace, pastSt, PITCHES, fit, realL, lateOf, tempo, newPlay, rested, runoff, stopRun, saves, inTime, stopClock, canKick, RUNOFF, THEM, appeal, appealCost, idle, SWAPTO, lenOf, GL, hype, pickOT, mustTwo, otNoFg, otNeed, jobInfo, jobNext, jobNeed, confRank, seatNeed, coAt, coLeave, ranIt, COS, CYP, cyNow, cyWon, hcName, cotyRace, rerate, starsAt, oddsAt, allGames, seenRank, pulse, loudAt, gone, noise, blackout, setBlack, hype, recs, chase, recName, RECS, gamesOf, starOf, gradeOf, gradeWhy, press, heis, SRD, srWeek, srOn, srHonor, seniors, GRP, grudge, grudgeT, hzPrint, hzWatch, hzSpot, hzWant, hzLast, heisPre, heisNeed, hzVs, hzNow, hzOf, hzBig, hzGrade, HZM, HZP, heisWeek, hzName, book2, careerOf, flag, settle, subOf, wearOf, weeks, mkRoster, CONFS, LV, brand, parse, PACK, pull, blocked, byConf, postName, inCC, donate, upgrade, DIF, dif, regoal, fx, outlook, stakes, whyRank, RW, demo, DEMO, POS, NEED, CAP, WEEKS, wkN, offWk, BYEGPA, GPA_MIN, GPA_BACK, POSS, YEARS, COST, WANTS, TRAITS, OCS, DCS, FAC, LOOKS, mkTeams, newCareer, me, rate, P, starters, isStarter, units, setMine, capOf, setSlate, myGame, rank, rankOf, target, hoursOf, fit, reserved, spots, spotsNow, recruit, raiseCap, CAPUP, CAPSTEP, DRAFTK, payPc, findL, fav, EV, PROS, bestMove, targets, canRec, autoRec, WK, week, todo, calls, callText, reply, CALLS, friday, mvPc, dinner, dinnerPay, seek, know, canKnow, priceOf, canAuto, homeWk, capP, STEP, xpNeed, xlOf, room: (S, p, i) => p ? room(S, p, i) : hall(S), numOf, numbers, retire, canRetire, RETMAX, rivalry, relicOf, RIVT, boost, boostAll, bestUp, upsOf, fanPay, teamGpa, gradeWk, tutorsOf, gpaDelta, risk, tutor, cdOf, perk, perkNo, perkCost, redshirt, canRs, answer, before, evText, handOpts, wxAt, forecast, wxText, wxMph, wxNow, wxKick, wxSt, gdName, gdWk, gameDay, gdMine, gdDesk, gdSigns, gdStar, GDS, GDP, call, defend, autoCall, simGame, closeCall, markCall, throwFlag, noFlag, refDrive, canFlag, pat, patP, goFor2, goTwo, onside, onsideP, fgP, kickoff, finishWeek, postGame, attrs, ATT, soft, kickOf, postKick, finishPost, kickRet, retOpts, returner, signDay, hatShow, recTick, bigGame, teamStats, pickPc, classRank, classPts, classAt, door, hears, far, bigger, REACH, mkBoard, meet, meetPc, watch, postWhere, canPick, openBowls, pickBowl, rn, CITY, BOWLS, mkBowls, tie, realL, toJobs, takeJob, joinConf, keep, vow, vowPc, bid, bids, bidPc, portalVisit, portalDay, KIND, INV, invest, invOk, runDraft, declare, talkPc, skills, skillUp, skHours, SKMAX, SKV, stayCost, rdOf, rsOk, RSMAX, pipeOf, gem, nilOf, flipPc, nextYear, facCost, build, hireCost, hire, cut, clamp };
if (typeof module !== 'undefined') module.exports = API; else root.E = API;
})(typeof self !== 'undefined' ? self : this);
