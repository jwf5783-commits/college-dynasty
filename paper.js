// The newspaper. First half: the newsroom, which decides what is worth a front page and writes it (no DOM). Second half: the printing press, which draws a page.
// S.paper holds pages waiting to be shown, S.papers the last twelve that were, S.papb the desk's notes: how often each kind ran, and the records as they stood when the season began.
// Nothing here uses the career's random numbers. Wording is picked by turn, from a start that differs by career.
(function (root) {
'use strict';
const KEEP = 12, hash = (...a) => { let h = 2166136261; for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 13) >>> 0; };
const up1 = s => s ? s[0].toUpperCase() + s.slice(1) : s, W0 = 'no one two three four five six seven eight nine ten eleven twelve'.split(' '), num = n => W0[n] || String(n), big = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','), nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), pl = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`, last = n => String(n || '').split(' ').pop();
const nm = t => t.n.length > 18 ? t.n.replace(' State', ' St.').replace('Southeastern', "S'eastern").replace('Southeast', 'SE') : t.n;
// The town's paper. Made-up names, always the same one for a school.
const MAST = ['Saturday Ledger', 'Evening Crier', 'Saturday Signal', 'Morning Bell', 'Saturday Bugle', 'Evening Almanac', 'Autumn Ledger', 'Saturday Gazette'], mast = t => `The ${t.n.replace(/[()]/g, '')} ${MAST[hash(t.n) % MAST.length]}`;
const desk = S => { const b = S.papb = S.papb || { n: {}, z: hash(S.seed, S.coach) % 997 }; b.n = b.n || {}; return b; }, all = S => [...(S.paper || []), ...(S.papers || [])];
const turn = (S, k, n) => { const b = desk(S), i = b.n[k] || 0; b.n[k] = i + 1; return (b.z + hash(k) + i) % n; };
// What a player did, as a sentence without the name.
function did(p, s) {
  if (!p || !s) return ''; const td = n => n ? ` and ${pl(n, 'touchdown')}` : '', yd = n => `${big(n)} yard${n === 1 ? '' : 's'}`;
  if (s.py) { const a = `threw for ${yd(s.py)}${td(s.pt)}`, r = s.ry >= 25 || s.rt ? `ran for ${s.ry > 0 ? yd(s.ry) + td(s.rt) : pl(s.rt, 'touchdown')}` : ''; return !r ? a : (s.ry || 0) * .1 + (s.rt || 0) * 6 > s.py * .04 + (s.pt || 0) * 4 ? `${r}${s.rt && s.ry > 0 ? ',' : ''} and ${a}` : `${a}${s.pt ? ',' : ''} and ${r}`; } if (s.ry && s.ry >= (s.cy || 0)) return `ran for ${yd(s.ry)}${td(s.rt)}`; if (s.cy) return `caught ${num(s.cr || 1)} pass${(s.cr || 1) === 1 ? '' : 'es'} for ${yd(s.cy)}${td(s.ct)}`;
  if (s.fg) return `made ${pl(s.fg, 'field goal')}`; if (s.sk) return `had ${pl(s.sk, 'sack')}`; if (s.ic) return `had ${pl(s.ic, 'interception')}`; if (s.tk) return `took the ball away ${s.tk === 1 ? 'once' : s.tk === 2 ? 'twice' : num(s.tk) + ' times'}`; if (s.tt) return `made ${pl(s.tt, 'tackle')}`; return '';
}
// Quotes and dry lines, by where and when: a season that is over has no Monday, and a road game has no parking lot in town.
const SAYW = ['We did what we practiced all week.', 'They are a good team. We were better today.', 'It counts the same as the others.', 'We will enjoy it until Monday.', 'Ask me again next week.', 'Nobody in here is surprised.', 'We kept doing the simple things.'], SAYT = ['They are a good team. We were better today.', 'This is what the summer was for.', 'Nobody in here is surprised.', 'We will remember this one.', 'Everybody in this room has a share in it.', 'We kept doing the simple things.'], SAYL = ['We know what the film will say.', 'That one is on us.', 'Nobody in here is hiding from it.', 'There is no good way to describe it.', 'We had our chances and we remember all of them.', 'Give them credit. They earned it.', 'We have to be better than that.'];
const TOWN = ['The barber on Main Street has given up on other topics.', 'Monday classes will be held as planned.', 'This newspaper has ordered extra ink.', 'The bookstore has cleared its front window.'], DRY = { win: ['The scoreboard was checked and found to be correct.', ...TOWN.slice(0, 3)], loss: ['Nobody asked for a recount.', 'The film has been requested. It will not be enjoyed.', 'The bookstore reports no rush on souvenirs.', 'Monday classes will be held as planned.'], town: TOWN, weak: ['The bookstore reports no rush on souvenirs.', 'Monday classes will be held as planned.', 'The mail room closed on time.'] };
Object.assign(DRY, { winh: [...DRY.win, 'The band knew the song and played it again.', 'The parking lot emptied slowly.', 'The hot dogs ran out before the time did.'], wina: [...DRY.win, 'The bus ride home was reported to be loud.', 'Church bells were rung. It was not a church holiday.'], lossh: [...DRY.loss, 'The parking lot emptied early.', 'The band packed up without being asked.'], lossa: [...DRY.loss, 'The bus ride was quiet.'] });
// Every moment and its ways of telling it: [headline, line under it, opening, 1 when it already has its dry line]. c is made by about().
const H = {
  upset: [
    c => [`${c.T} stuns ${c.OR}`, `The final was ${c.s}. The form book said otherwise.`, `${c.T} beat ${c.OR} ${c.s} ${c.at}, a result few people had on paper before the kickoff.`, 1],
    c => [`${c.OR} falls to ${c.T}, ${c.s}`, `A score that will be read twice in both towns.`, `There was no trick to it. ${c.T} did more with the ball ${c.at} and finished the job.`, 1],
    c => [`An upset: ${c.T} ${c.u}, ${c.O} ${c.v}`, `The ${c.M} were not supposed to win this one.`, `${up1(c.mk)} ${c.T} beat a team it was not expected to trouble, ${c.s} ${c.at}.`],
    c => [`${c.T} takes down ${c.OR}`, `The ${c.M} win ${c.s} ${c.at} and move to ${c.rec}.`, `${c.O} came in as the better team on paper. The game was not played on paper.`, 1],
    c => [`The favorite loses, ${c.s}`, `${c.O} had the reputation. ${c.T} had the points.`, `The season has its surprise, and it belongs to ${c.T}: ${c.s} over ${c.OR} ${c.at}.`],
    c => [`${c.T} wins the one nobody picked`, `${c.OR} was the choice nearly everywhere. The score was ${c.s}.`, `The ${c.M} went into it as the smaller name and came out of it with the win ${c.at}.`],
    c => [`${c.O} beaten by ${c.T}`, `The result, ${c.s}, was confirmed by everyone present.`, `${up1(c.mk)} ${c.T} is now ${c.rec}, and this win will be talked about for years.`, 1],
    c => [`${c.T} upsets ${c.OR}`, `The score ${c.at} was ${c.s}.`, `The ${c.M} were given a small chance and took all of it.`, 1],
    c => [`${c.O} is beaten, ${c.s}`, `${c.T} does what few expected of it.`, `Every season has a few games that do not go by the book. ${c.T} won one of them ${c.at}.`]],
  shock: [
    c => [`${c.O} stuns ${c.T}, ${c.v}-${c.u}`, `The ${c.M} were expected to win. They did not.`, `${up1(c.mk)} ${c.T} lost ${c.at} to ${c.O}, and there was no luck in it to blame.`],
    c => [`${c.T} slips, ${c.v}-${c.u}`, `${c.O} takes a game that looked settled in advance.`, `Most of the talk before the game was about the weeks after it. ${c.O} was listening.`, 1],
    c => [`The loss ${c.T} did not see coming`, `${c.O} wins ${c.v}-${c.u} and leaves with the better story.`, `${c.T} is ${c.rec} after a defeat ${c.at} that nobody had marked on the schedule.`],
    c => [`${c.T} beaten by ${c.O}`, `The score was ${c.v}-${c.u}. It was not a misprint.`, `The ${c.M} were favored and played like a team that had read about it.`, 1],
    c => [`No answer for ${c.O}`, `${c.T} loses ${c.v}-${c.u} and falls to ${c.rec}.`, `${up1(c.mk)} ${c.T} had the name and the ranking. ${c.O} had the better afternoon.`],
    c => [`${c.O} ${c.v}, ${c.T} ${c.u}`, `The favorite has the loss, and a long week ahead of it.`, `It is the kind of score that needs no headline writer. ${c.T} lost a game it was meant to win ${c.at}.`, 1],
    c => [`${c.T} loses one it should have won`, `${c.O} takes it, ${c.v}-${c.u}.`, `The ${c.M} are ${c.rec}, and the one against ${c.O} will not be forgotten soon.`],
    c => [`A bad day for ${c.T}`, `The ${c.M} lose to ${c.O}, ${c.v}-${c.u}.`, `${c.O} only had to be the better team for one afternoon, and it was.`, 1]],
  title: [
    c => [`Champions`, `${c.T} wins the ${c.nat} title, ${c.s} over ${c.O}.`, `The last game of the season was won by ${c.T}. There is nobody left to play.`, 1],
    c => [`${c.T} wins it all`, `The ${c.M} beat ${c.OR} ${c.s} for the ${c.nat} championship.`, `The season began with ${c.many} teams and one trophy. The trophy is going to ${c.T}.`],
    c => [`The title belongs to ${c.T}`, `${c.O} falls ${c.s} in the final.`, `${c.T} is the ${c.nat} champion. It took ${pl(c.w, 'win')} and most of the year.`],
    c => [`${c.T} ${c.u}, ${c.O} ${c.v}: Champions`, `The ${c.nat} title is decided, and the ${c.M} have it.`, `When it ended, ${c.T} had beaten ${c.O} and finished the season ${c.rec}.`],
    c => [`${c.T} stands alone`, `The ${c.M} are ${c.nat} champions after a ${c.s} final.`, `Every other team in the country finished the season with something to explain. ${c.T} did not.`, 1],
    c => [`It is done: ${c.T} takes the title`, `A ${c.s} win over ${c.O} settles the ${c.nat} championship.`, `${c.T} won the final, the title and the right to be the team everybody wants to beat.`]],
  conf: [
    c => [`${c.T} wins the ${c.CF}`, `The ${c.M} are conference champions at ${c.rec}.`, `The ${c.CF} season is over and ${c.T} is on top of it.`],
    c => [`${c.CF} title goes to ${c.T}`, c.gm ? `${c.O} is beaten ${c.s} in the title game.` : `First place was enough, and the ${c.M} had it.`, `${c.T} finished ${c.cr} in the conference and will hang a banner for it.`],
    c => [`Champions of the ${c.CF}`, c.gm ? `${c.T} ${c.u}, ${c.O} ${c.v}.` : `${c.T} finishes first at ${c.cr}.`, `Somebody has to win the conference. This year it is ${c.T}, and few would argue.`, 1],
    c => [`The ${c.CF} has its champion: ${c.T}`, `The trophy goes to the ${c.M}, now ${c.rec}.`, `${c.T} came through a long conference season and is still standing at the end.`],
    c => [`${c.T} takes the ${c.CF}`, c.gm ? `A ${c.s} win over ${c.OR} settles it.` : `The ${c.M} went ${c.cr} against their neighbors.`, `The conference title is not the last game of the year. It is the first one people will remember.`],
    c => [`First place at ${c.T}`, `The ${c.M} are champions of the ${c.CF}.`, `Every team in the ${c.CF} began with the same goal. ${c.T} is the one that reached it.`]],
  coty: [
    c => [`${c.T} has the Coach of the Year`, `${c.Cn} got more out of a team than anybody else.`, `The award for the best coach ${c.among} goes to ${c.T}.`],
    c => [`Coach of the Year: ${c.L}`, `The vote is in, and the winner works at ${c.T}.`, `Four coaches were up for the award. ${c.Cn} took it home.`],
    c => [`More than anybody expected`, `${c.Cn} of ${c.T} is the Coach of the Year.`, `Nobody had the ${c.M} down for this before the season. The voters noticed.`],
    c => [`The best coach is at ${c.T}`, `${c.Cn} is named Coach of the Year.`, `The voters looked at every team ${c.among} and asked who had done the most with it. They stopped at ${c.T}.`],
    c => [`A golden whistle for ${c.T}`, `The Coach of the Year leads the ${c.M}.`, `The trophy is a whistle on a block of wood. It now belongs to ${c.Ch}.`],
    c => [`${c.L} is voted the best coach`, `The award goes to ${c.T} and its ${c.rec} season.`, `The other finalists clapped. ${c.Cn} went up and took the trophy.`],
    c => [`An award for the ${c.T} coach`, `${c.Cn} is the Coach of the Year.`, `The players win the games. This one is for the person who picks them.`, 1]],
  poty: [
    c => [`${c.L} wins the ${c.A}`, `The best player in the country plays at ${c.T}.`, `${c.pos} ${c.P} of ${c.T} has won the ${c.A} with ${c.pc} percent of the vote.`],
    c => [`The ${c.A} goes to ${c.L}`, `${c.T} has a winner, and the vote says so.`, `The ballots are counted. ${c.P} finished first, ahead of ${c.R2}.`],
    c => [`The vote is in: ${c.L}`, `${c.pos} ${c.P} takes the ${c.A}.`, `The voters looked at the whole country and stopped at ${c.T}.`],
    c => [`${c.L} is the best there is`, `The ${c.A} goes to a player of the ${c.M}.`, `${c.P} was asked where the trophy will go. The school has a shelf in mind.`, 1],
    c => [`${c.T} player wins the ${c.A}`, `${c.P}, ${c.yr}, is the choice.`, `It was no longer a secret in this town. Now the rest of the country has signed off on ${c.P}.`],
    c => [`The country picks ${c.L}`, `The ${c.A} comes to ${c.T}.`, `${c.P} beat out ${c.R2} for the award. The season made the case.`]],
  strong: [
    c => [`A strong class for ${c.T}`, `${up1(pl(c.n, 'player'))} signed. The class ranks ${nth(c.cr)} ${c.among}.`, `Signing day went the way ${c.T} hoped it would.`],
    c => [`${c.T} signs one of the best classes`, `Ranked ${nth(c.cr)} ${c.among}, it is a class other schools will look up.`, `The letters are in and the names are good ones.`],
    c => [`Help is on the way to ${c.T}`, `The new class ranks ${nth(c.cr)} ${c.among}.`, `${up1(pl(c.n, 'recruit'))} put a name on paper for ${c.T}. All of them can spell it.`, 1],
    c => [`The ink is dry at ${c.T}`, `${up1(num(c.n))} signed, and the class ranks ${nth(c.cr)} ${c.among}.`, `A year of phone calls ended with signatures, which is how it is supposed to end.`],
    c => [`${c.T} gets the players it wanted`, `The class ranks ${nth(c.cr)} ${c.among}.`, `A class like this is a year of letters, phone calls and long drives.`],
    c => [`Signing day belongs to ${c.T}`, `${up1(pl(c.n, 'new player'))} and a class ranked ${nth(c.cr)} ${c.among}.`, `The hats were on the table and enough of them were the right color.`, 1]],
  weak: [
    c => [`A thin class at ${c.T}`, c.n ? `${up1(pl(c.n, 'player'))} signed. The class ranks ${nth(c.cr)} ${c.among}.` : `Nobody signed.`, `Signing day came and most of the good news went to other towns.`],
    c => [`Signing day passes quietly at ${c.T}`, `The class ranks ${nth(c.cr)} ${c.among}.`, `The phone was working. It was checked.`, 1],
    c => [`${c.T} comes up short on signing day`, `${c.n ? up1(num(c.n)) : 'Nobody'} signed, and the coach wanted more.`, `The class ranks ${nth(c.cr)} ${c.among}, and the work for next year starts tomorrow.`],
    c => [`Few sign with ${c.T}`, `Next year's team will need its returning players.`, `${c.n ? up1(pl(c.n, 'recruit')) : 'Nobody'} chose ${c.T}. The others were polite about it.`, 1],
    c => [`A small stack of letters`, `${c.T} signs ${c.n ? num(c.n) : 'nobody'} and ranks ${nth(c.cr)} ${c.among}.`, `The class is not a large one, and nobody at ${c.T} said it was.`],
    c => [`${c.T} looks to next year's class`, `This one ranks ${nth(c.cr)} ${c.among}.`, `There are years when recruiting carries a program. This was the other kind.`]],
  rec: [
    c => [`${c.L} breaks the ${c.lab} record`, `${big(c.v)} is the new number. The old one was ${big(c.ov)}.`, `${c.P} holds the school record for ${c.name}: ${big(c.v)}.`],
    c => [`${big(c.v)}: A new school record`, `${c.P} passes ${c.own ? 'the old mark, which was also theirs' : c.OP}.`, `The record for ${c.name} has stood ${c.since}. It stands no longer.`],
    c => [`A new name in the record book`, `${c.P} takes the mark for ${c.name}.`, `The page had to be opened at ${c.T} this week. ${c.P} now has ${big(c.v)}.`],
    c => [`The record falls to ${c.L}`, `${up1(c.name)}: ${big(c.v)}.`, `The old mark, ${big(c.ov)}, was set ${c.set}. ${c.P} went by it and kept going.`],
    c => [`${c.L} rewrites the ${c.lab} record`, `The old mark of ${big(c.ov)}, set ${c.set}, is gone.`, `Records are kept so that somebody can break them. ${c.P} has done the job.`, 1],
    c => [`Nobody at ${c.T} has done more`, `${c.P} owns the record for ${c.name}.`, `It took until year ${c.y}, but the ${c.lab} record has a new owner at ${big(c.v)}.`]],
  job: [
    c => [`${c.T} hires ${c.Co}`, `The search is over, and the ${c.M} have a coach.`, `${c.Cn} will coach ${c.T}. The announcement was short.`],
    c => [`${c.T} has its coach`, `${c.Cn} takes over the ${c.M}.`, `There was a job to fill at ${c.T}, and it is filled.`],
    c => [`${up1(c.Ch)} takes over at ${c.T}`, `The ${c.M} went ${c.lr} last season.`, `The new coach starts with ${pl(c.men, 'player')}, one office and a list of things to fix.`],
    c => [`A new coach at ${c.T}`, `${c.Cn} arrives from ${c.F}.`, `${c.T} has settled the question it has been asked all winter.`],
    c => [`The ${c.M} choose ${c.Co === 'its coach' ? 'a coach' : c.Co}`, `A career record of ${c.tot} got the job.`, `${c.T} looked at the record, asked a few questions and offered the job.`],
    c => [`The job at ${c.T} is taken`, `${c.Cn} signs on to coach the ${c.M}.`, `The handshake lasted a second. The work will take longer.`, 1]],
  fired: [
    c => [`${c.T} fires ${c.Co}`, `The school will look for a new coach.`, `${c.Cn} is out after ${pl(c.yrs, 'season')} at ${c.T}. The record there was ${c.tr}.`],
    c => [`${c.Co === 'its coach' ? 'Coach' : c.Co} out at ${c.T}`, `The decision ends ${c.yrs === 1 ? 'one season' : `a stay of ${pl(c.yrs, 'season')}`}.`, `${c.T} has let its football coach go. The two sides finish at ${c.tr}.`],
    c => [`A change at ${c.T}`, `${c.Cn} has been let go.`, `The announcement ran to two sentences. ${c.Cn} leaves with a record of ${c.tr}.`],
    c => [`${c.T} lets ${c.Co} go`, `A ${c.rec} season was the last one.`, `The school has decided to start over. ${c.Cn} went ${c.tr} in ${pl(c.yrs, 'season')}.`],
    c => [`The end at ${c.T}`, `${c.Cn} will not be back next season.`, `It is over after ${pl(c.yrs, 'season')} and ${pl(c.tw, 'win')}. The final record is ${c.tr}.`],
    c => [`${c.T} will need a new coach`, `The old one was told today.`, `${c.Cn} is out. The file at ${c.T} closes at ${c.tr}.`]],
  seat: [
    c => [`${up1(c.Ch)} on the hot seat`, `${c.T} keeps its coach, with conditions.`, `${c.Cn} will be back next season. After that, nothing is promised.`],
    c => [`One more season`, `${c.T} is not ready to make a change. It is ready to talk about one.`, `${c.Cn} still has the job at ${c.T}, for now.`],
    c => [`Patience is thin at ${c.T}`, `A ${c.rec} season leaves the coach on notice.`, `Nobody at the school used the word "fired". Nobody was asked not to, either.`, 1],
    c => [`A warning at ${c.T}`, `The school expects more than ${c.rec}.`, `The meeting was short. ${c.Cn} came out of it with the job and a deadline.`],
    c => [`${c.T} sets its terms`, `Next season decides it for ${c.Ch}.`, `${c.T} finished ${c.rec}, and the school has said what it thinks of that.`],
    c => [`Win next year, or go`, `The message to ${c.Ch} could not be plainer.`, `The coach stays at ${c.T}. So does the pressure.`]],
  riv: [
    c => [`${c.T} beats ${c.O}, ${c.s}`, `The game that matters most here goes to the ${c.M}.`, `The other games are for the standings. This one is for the other fifty-one weeks.`],
    c => [`The rivalry game goes to ${c.T}`, `${c.O} is beaten ${c.s} ${c.at}.`, `They play it every year, and every year one town goes quiet. It is not this one.`],
    c => [`${c.O} must wait a year`, `${c.T} wins the rivalry game, ${c.s}.`, `The ${c.M} beat the team they most like to beat and closed the regular season at ${c.rec}.`],
    c => [`A year to enjoy it`, `${c.T} ${c.u}, ${c.O} ${c.v}.`, `${c.T} won the last game of the regular season, which in this town is also the first one people ask about.`],
    c => [`${c.T} has the last word`, `The ${c.M} beat their rival ${c.s} ${c.at}.`, `Relatives on the wrong side of it are advised to change the subject.`, 1],
    c => [`This one is for ${c.T}`, `${c.O} loses the rivalry game, ${c.s}.`, `The regular season ends at ${c.rec}, with the right kind of win at the end of it.`]],
  bowl: [
    c => [`${c.T} wins the ${c.BN}`, `The ${c.M} beat ${c.OR}, ${c.s}.`, `${c.T} is ${c.rec} after a win in the ${c.BN}.`],
    c => [`The ${c.BN} goes to ${c.T}`, `The final was ${c.s} over ${c.O}.`, `${c.T} came to win a game and take something home from it. It did both.`],
    c => [`A trophy for ${c.T}`, `The ${c.M} beat ${c.O} ${c.s} in the ${c.BN}.`, `There is a new one for the case, and it was earned against ${c.OR}.`],
    c => [`${c.T} beats ${c.O} in the ${c.BN}`, `The score was ${c.s}. The ${c.M} are ${c.rec}.`, `The postseason asks one question at a time. ${c.T} got this one right.`],
    c => [`The ${c.M} win on the big stage`, `${c.T} ${c.u}, ${c.O} ${c.v}.`, `The ${c.BN} had two good teams in it. The better one was ${c.T}.`],
    c => [`A good day for ${c.T}`, `The ${c.BN} is won, ${c.s}.`, `${c.O} was on the other side of it. ${c.T} fans who made the trip will not mind the drive.`, 1]],
  gdw: [
    c => [`${c.T} wins with everybody watching`, `The ${c.M} beat ${c.O} ${c.s} on ${c.GD}.`, `The trucks and the cameras are gone by Sunday. The win stays.`, 1],
    c => [`A show, then a win`, `${c.T} ${c.u}, ${c.O} ${c.v}.`, `${c.GD} came for the biggest game of the week, and ${c.T} won it.`],
    c => [`The biggest game goes to ${c.T}`, `${c.OR} is beaten ${c.s} ${c.at}.`, `${c.GD} set up its desk early in the morning. By the end of the day the ${c.M} were ${c.rec}.`],
    c => [`${c.T} picks the right week`, `A ${c.s} win over ${c.O}, with the cameras in town.`, `Recruits all over the country had this one on, and the coaches know it.`],
    c => [`A desk, three hosts and a win`, `The ${c.M} beat ${c.O}, ${c.s}.`, `The hosts of ${c.GD} had their say in the morning. ${c.T} had the last word.`, 1],
    c => [`${c.T} beats ${c.O} on GameDay`, `The final score was ${c.s}.`, `Everybody talked about this game all week. Today they talk about ${c.T}.`],
    c => [`Nobody picked ${c.T}`, `All three hosts were wrong. It ended ${c.s}.`, `Three people sat at the desk of ${c.GD}, and all three picked ${c.O}.`],
    c => [`The hosts were wrong about ${c.T}`, `The ${c.M} beat ${c.O}, ${c.s}.`, `Not one pick on ${c.GD} went to ${c.T}. The players heard about it before kickoff.`]],
  gdl: [
    c => [`${c.T} loses with everybody watching`, `${c.O} wins ${c.v}-${c.u} on ${c.GD}.`, `It was the biggest stage of the week, and a long walk off it.`],
    c => [`A long GameDay for ${c.T}`, `${c.O} ${c.v}, ${c.T} ${c.u}.`, `${c.GD} came for the biggest game of the week. ${c.O} won it.`],
    c => [`${c.O} takes the big one`, `The ${c.M} lose ${c.v}-${c.u}.`, `The desk, the cameras and the signs were all there. So was ${c.O}.`, 1],
    c => [`${c.T} falls short on GameDay`, `The final was ${c.v}-${c.u}.`, `The whole country was watching, and it saw ${c.O} win.`],
    c => [`The cameras saw ${c.O} win`, `${c.T} lost the biggest game of the week, ${c.v}-${c.u}.`, `${c.GD} packs up on Sunday. The ${c.M} are ${c.rec} and get back to work.`],
    c => [`Big day, wrong ending`, `${c.O} beats ${c.T}, ${c.v}-${c.u}.`, `There were signs, songs and three hosts at a desk. The scoreboard was the only part ${c.T} did not like.`, 1]],
  sday: [
    c => [`Senior Day at ${c.T}`, `${up1(c.P)} played the last home game.`, `Before the kickoff ${c.P} walked to midfield one more time.`],
    c => [`${c.T} says thank you`, `The last home game was for ${c.P}.`, c.one ? `The name was read out loud and the stands got up for him.` : `The names were read out loud and the stands got up for every one of them.`],
    c => [`One last time at home`, `${c.T} honors ${c.P} before the game.`, `The trumpets played, the mothers cried and the coaches looked at the clock.`, 1],
    c => [`A walk to midfield`, `Senior Day for ${c.P} at ${c.T}.`, `Four years are a long time until somebody reads your name to a full stadium.`, 1],
    c => [c.one ? `A senior has his day` : `The seniors have their day`, `${c.T} plays the last home game of the season.`, `There were flowers, hugs and more pictures than anybody will ever look at.`, 1],
    c => [`${c.T} honors ${c.one ? 'a senior' : 'its seniors'}`, `The score was ${c.u}-${c.v}. The day was about ${c.P}.`, `Not many people in the stands will remember the score of this one in ten years.`]],
  one: [
    c => [`${c.T} is No. 1`, `The ${c.M} are ranked first in the country.`, `There are ${c.many} teams in the ranking and ${c.T} is ahead of all of them.`],
    c => [`Nobody ahead of ${c.T}`, `The new ranking has the ${c.M} at the top.`, `The list came out and people here read only the first line.`, 1],
    c => [`First in the country`, `${c.T}, ${c.rec}, takes over the top spot.`, `The view from No. 1 is a good one. Everybody else can see you, too.`],
    c => [`The top spot goes to ${c.T}`, `A ${c.s} win over ${c.O} was enough.`, `${c.T} is ranked first. The hard part of being first is next week.`],
    c => [`${c.T} goes to the top`, `The ${c.M} are No. 1 at ${c.rec}.`, `It is a ranking, not a trophy, but nobody here is giving it back.`, 1],
    c => [`No. 1: ${c.T}`, `The ${c.M} have not been better this season.`, `The ranking agrees with what the scores had been saying about ${c.T}.`]],
  run: [
    c => [`${c.T} is still unbeaten`, `The ${c.M} are ${c.rec} after a ${c.s} win.`, `Nobody has found the way to beat ${c.T} yet. ${up1(num(c.w))} have tried.`],
    c => [`${up1(num(c.w))} games, ${num(c.w)} wins`, `${c.T} beats ${c.O} ${c.s} and stays perfect.`, `The loss column at ${c.T} is still empty.`],
    c => [`Nobody has beaten ${c.T}`, `The record is ${c.rec} and the schedule is getting shorter.`, `${c.O} was the latest to try. The score was ${c.s}.`],
    c => [`Perfect so far at ${c.T}`, `The ${c.M} win again, ${c.s}.`, `The coaches will not say the word "unbeaten". Everyone else in town has.`, 1],
    c => [`${c.T} keeps winning`, `${c.O} is the latest to lose, ${c.s}.`, `At ${c.rec} it is time to look at the standings, and the standings look good.`],
    c => [`Still no loss for ${c.T}`, `${c.O} is beaten ${c.s}.`, `The ${c.M} have played ${num(c.w)} games and won every one.`]],
  open: [
    c => [`${c.T} starts over at 0-0`, `The first game is ${c.opn}.`, `Everybody is unbeaten today. ${c.T} would like it to last past the first week.`, 1],
    c => [`A new season at ${c.T}`, `The school asks for ${pl(c.ex, 'win')}.`, `Last year ${c.T} went ${c.lr}. The number that counts now is ${num(c.ex)}, the wins the school expects.`],
    c => [`What ${c.T} has to do this year`, `${up1(pl(c.ex, 'win'))} in the regular season, for a start.`, `The ${c.M} open the season ${c.opn}. By then the talking will be over.`],
    c => [`${c.T} is ready, or nearly`, `The season opens ${c.opn}.`, `${up1(pl(c.men, 'player'))} on the list, one long schedule and a goal of ${pl(c.ex, 'win')}.`],
    c => [`The ${c.M} go again`, `Year ${c.y} begins with ${c.T} ranked ${nth(c.now)}.`, `The preseason ranking is out. It has been wrong before, in both directions.`, 1],
    c => [`Football is back at ${c.T}`, `First up: ${c.opn}.`, `The grass is cut and the schedule is on the wall. ${c.T} was ${c.lr} last season.`],
    c => [`The long wait ends at ${c.T}`, `The ${c.M} were ${c.lr} a year ago.`, `The school wants ${pl(c.ex, 'win')}. The town wants more than that.`]],
  retd: [
    c => [`No. ${c.no} will not be worn again`, `${c.T} retires the number of ${c.P}.`, `The equipment room at ${c.T} has one number fewer to hand out.`],
    c => [`${c.T} retires No. ${c.no}`, `It belonged to ${c.pos} ${c.P}, and now it always will.`, `${c.P} is on the wall at ${c.T}.`],
    c => [`${c.L}'s number goes on the wall`, `No. ${c.no} is retired at ${c.T}.`, `Plenty of players have worn No. ${c.no}. It is remembered for one of them.`],
    c => [`The last No. ${c.no}`, `${c.P} was the best to wear it, and the last.`, `${c.T} has taken the number out of use for good.`],
    c => [`A number is retired at ${c.T}`, `${c.P} wore No. ${c.no}.`, `Freshmen who ask for No. ${c.no} will be shown the wall.`, 1],
    c => [`An honor for ${c.P}`, `Nobody else at ${c.T} will wear No. ${c.no}.`, `The ${c.M} do not retire many numbers. This one was easy to agree on.`]],
  chase: [
    c => [`${c.L} closes in on the record`, `${up1(big(c.need))} more and the school mark falls.`, `${c.P} needs ${big(c.need)} ${c.name} to take the school record.`],
    c => [`${big(c.need)} to go for ${c.L}`, `The school record is ${big(c.v)}.`, `${c.P} is at ${big(c.have)} ${c.name}. The record at ${c.T} is close.`],
    c => [`A record in reach`, `${c.P} can pass the school mark soon.`, `The number to know at ${c.T} is ${big(c.need)}. That is what ${c.P} still needs.`],
    c => [`The record book is open`, `${c.P} is ${big(c.need)} short of the school mark.`, `The book has been taken down from the shelf at ${c.T}, just in case.`, 1],
    c => [`${c.L} and the number ${big(c.v)}`, `That is the school record, and it may not last.`, `${c.P} has ${big(c.have)} ${c.name} and games left to play.`],
    c => [`Watch ${c.L}`, `A school record is ${big(c.need)} away.`, `${c.P} is within reach of the best mark ${c.T} has.`]]
};
const KIND = Object.keys(H);
// Wordings that would not be true this time.
const LIE = { gdw: c => c.gx ? [0, 1, 2, 3, 4, 5] : [6, 7], rec: c => [...(c.own ? [2, 5] : []), ...(c.v < 100 ? [1] : [])], poty: c => /Player/.test(c.A) ? [4] : [], job: c => c.good ? [] : [4], upset: c => c.t.pres > c.o.pres ? [5] : [], shock: c => c.mr > 25 || c.t.pres < c.o.pres ? [4] : [], weak: c => c.n ? c.n > 4 ? [3, 4] : [] : [3, 4] };

// Everything a page can say about this career right now. x: the game, or whatever the moment is about.
function about(E, S, k, x) {
  const T = S.teams, t = T[S.me], o = x && x.opp !== undefined ? T[x.opp] : null, post = S.phase !== 'week' && S.phase !== 'pre', rk = i => post || !T[i].lr ? E.rankOf(S, i) : T[i].lr, mr = rk(S.me), or = o ? rk(o.id) : 999, no = r => r <= 25 ? 'No. ' + r + ' ' : '', name = S.coach && S.coach !== 'Coach' ? S.coach : '';
  return { t, o, mr, or, T: nm(t), M: t.m, rec: `${t.w}-${t.l}`, w: t.w, y: S.year, O: o ? nm(o) : '', OR: o ? no(or) + nm(o) : '', mk: mr <= 25 ? 'No. ' + mr : 'unranked', u: o ? x.us : 0, v: o ? x.them : 0, s: o ? `${x.us}-${x.them}` : '', at: !x || x.home === undefined || x.home === null ? 'on a neutral field' : x.home ? 'at home' : 'on the road',
    CF: S.confs[t.conf].n.replace(/^Conference (\w+)$/, 'Conference $1'), nat: t.lv === 2 ? 'minor' : 'national', many: T.filter(z => (z.lv === 2) === (t.lv === 2)).length, among: t.lv === 2 ? 'among the smaller schools' : 'in the country', GD: E.gdName(S), gx: !!(S.gdr && S.gdr.d), Co: name || 'its coach', Ch: name || 'the coach', Cn: name ? 'Coach ' + name : 'The coach' };
}
// The little box: [title, [left, right]...].
const five = (E, S) => { const L = S.order || [], at = L.indexOf(S.me), l = L.slice(0, at > 4 ? 4 : 5).concat(at > 4 ? [S.me] : []); return ['The ranking', ...l.map(i => [`${E.rankOf(S, i)} ${nm(S.teams[i])}`, `${S.teams[i].w}-${S.teams[i].l}`])]; };
const table = (E, S) => { const c = S.teams[S.me].conf; if (!S.confs[c].k || !S.teams.some(t => t.conf === c && t.cw)) return five(E, S); const L = E.byConf(S, c), at = L.findIndex(t => t.id === S.me), l = L.slice(0, at > 4 ? 4 : 5).concat(at > 4 ? [L[at]] : []); return ['Standings', ...l.map(t => [nm(t), `${t.cw}-${t.cl}`])]; };
const past = (S, h) => ['The record', ...h.slice(0, 5).map(r => [`Year ${r.y}`, `${r.w}-${r.l}`])];
// Other results of the same week, close to home first. After the season: the round that was just played, then the bowls.
const others = (S, w) => { const T = S.teams, c = T[S.me].conf, po = S.po, mine = g => g.h === S.me || g.a === S.me, by = (a, b) => T[b.h].pres + T[b.a].pres - T[a.h].pres - T[a.a].pres, L = w >= 0 ? (S.sched[w] || []).filter(g => g.s && !mine(g) && T[g.h].conf === c && T[g.a].conf === c).sort(by) : po ? [((po.rounds || [])[po.r - 1] || []), (po.slate || [])].flatMap(l => l.filter(g => g && g.s && !g.bye && T[g.h] && T[g.a] && !mine(g)).sort(by)) : []; return L.slice(0, 3).map(g => { const [a, b, x, y] = g.s[0] > g.s[1] ? [g.h, g.a, g.s[0], g.s[1]] : [g.a, g.h, g.s[1], g.s[0]]; return `${nm(T[a])} ${x}, ${nm(T[b])} ${y}`; }); };
// The second little box: the last results, or a season in a few numbers.
function side(E, S, k, c) {
  const t = c.t, h = S.hist[0], no = n => n > 0 && n < 900 ? [['Ranking', nth(n)]] : [], rv = v => v === undefined || v === null ? [] : [['Rival', v ? 'Won' : 'Lost']], cf = (o, w, l) => S.confs[t.conf].k && o && w + l > 0 ? [['Conference', `${w}-${l}`]] : [];
  if (k === 'retd') return null; if (k === 'open') return ['Last season', ['Record', c.lr], ...no(h.rank), ...rv(h.riv)]; if (k === 'job') return ['The team', ['Last season', c.lr], ...no(E.rankOf(S, S.me)), ['Players', String(c.men)]];
  if (k === 'fired' || k === 'seat') return ['This season', ['Win goal', String(S.exp)], ['Wins', String(h.rw === undefined ? h.w : h.rw)], ...no(h.rank), ...rv(h.riv)]; if (k === 'strong' || k === 'weak') return ['This season', ['Record', `${h.w}-${h.l}`], ...no(h.rank), ...rv(h.riv)];
  if (S.phase !== 'week') return ['The season', ['Record', c.rec], ...cf(1, t.cw, t.cl), ...no(E.rankOf(S, S.me)), ...rv(S.riv)];
  const l = []; for (let i = 0; i < S.week; i++) { const g = E.myGame(S, i); if (g && g.s) { const m = g.h === S.me, [u, v] = m ? g.s : [g.s[1], g.s[0]]; l.push([nm(S.teams[m ? g.a : g.h]), `${u > v ? 'W' : 'L'} ${u}-${v}`]); } } return l.length > 1 ? ['Results', ...l.slice(-5)] : null;
}
const fieldOut = S => !(S.po && S.po.sh && !S.po.sh.done && !S.po.r);
const nextUp = (E, S) => { if (S.phase === 'post' && !fieldOut(S)) return ''; if (S.phase === 'post') { const g = S.po && S.po.r < S.po.n && E.postGame(S); return g && !g.s && g.a !== null ? `Next: ${nm(S.teams[g.h === S.me ? g.a : g.h])}, in the ${E.postName(S).toLowerCase().replace(/(^|\s)[a-z]/g, z => z.toUpperCase())}.` : ''; } for (let i = S.week; i < E.wkN(S); i++) { const g = E.myGame(S, i); if (g) return `Next: ${nm(S.teams[g.h === S.me ? g.a : g.h])}, ${g.h === S.me ? 'at home' : 'away'}, week ${i + 1}.`; } return ''; };
const when = (S, k) => k === 'strong' || k === 'weak' ? 'Signing day' : k === 'job' ? 'Off-season' : S.phase === 'review' ? "Season's end" : S.phase === 'post' ? 'Postseason' : k === 'open' ? 'Opening week' : S.phase === 'pre' ? 'Preseason' : S.phase === 'week' ? 'Week ' + S.week : 'Off-season';
const sky = (S, x) => x && x.wx && x.wx.k !== 'clear' ? { rain: 'Rain', snow: 'Snow', wind: 'High wind' }[x.wx.k] || 'Fair' : S.phase === 'week' || S.phase === 'pre' ? S.week < 5 ? 'Warm' : S.week < 10 ? 'Fair and cool' : 'Cold' : 'Cold';

// Writes the page. Returns null when the moment has nothing true to say.
function write(E, S, k, x = {}) {
  const c = about(E, S, k, x), T = S.teams, t = c.t, b = []; let box = null, pic = { k: 'win', t: S.me, o: x.opp }, cap = '', mood = 0;
  const game = ['upset', 'shock', 'riv', 'bowl', 'one', 'run', 'gdw', 'gdl'].includes(k) || k === 'title' || k === 'conf' && x.opp !== undefined, m = game ? E.P(S, S.mvp) : null, line = m && m.lg ? did(m, m.lg) : '', hist = S.hist.filter(h => h.team === S.me);
  const star = () => { if (line) b.push(`${m.pos} ${m.n} ${line}.`); }, quote = l => { if (!m || !line) return; if (l === SAYW && (S.phase !== 'week' || S.week >= E.wkN(S))) l = SAYT; let z; for (let n = 0; n < l.length && (!z || all(S).slice(0, 6).some(p => p.b.some(q => q.startsWith(z)))); n++) z = `"${l[turn(S, l === SAYL ? 'sayl' : 'sayw', l.length)].slice(0, -1)},"`; b.push(`${z} ${last(m.n)} said.`); };
  if (game) { if (line) { cap = `${m.pos} ${m.n} ${line}.`; pic = { k: { QB: E.ranIt && E.ranIt(m.lg) ? 'run' : 'throw', RB: 'run', WR: 'catch', TE: 'catch', K: 'kick' }[m.pos] || 'hit', t: S.me, o: x.opp }; } if (!cap || k !== 'shock' && k !== 'gdl' && hash(S.year, S.rt) % 3 === 0) { pic = { k: 'win', t: S.me, o: x.opp }; cap = `${c.T} players after the final whistle.`; } }
  if (game && x.ot) b.push(x.ot > 1 ? `It took ${num(x.ot)} overtimes to settle it.` : 'It was settled in overtime.'); const move = () => { const now = E.rankOf(S, S.me); if (S.phase === 'week' && now <= 40 && c.mr < 900 && now !== c.mr) b.push(`${c.T}, ${c.rec}, goes from ${nth(c.mr)} to ${nth(now)} in the ranking.`); else b.push(`${c.T} is ${c.rec}.`); };
  if (k === 'gdw' || k === 'upset' || k === 'one' || k === 'run') { mood = 1; star(); move(); quote(SAYW); b.push(nextUp(E, S)); box = S.phase === 'week' && k !== 'one' ? table(E, S) : five(E, S); }
  if (k === 'sday') { const m0 = x.men[0], q = m0 && E.P(S, m0.id); mood = 2; if (!q) return null; c.P = x.men.length > 1 ? num(x.men.length) + ' seniors' : `${q.pos} ${q.n}`; c.one = x.men.length < 2; b.push(x.men.length > 1 ? `The class: ${x.men.slice(0, 5).map(m => m.t).join(', ').replace(/, (?=[^,]*$)/, ' and ')}${x.men.length > 5 ? ', to name five' : ''}.` : `${last(q.n)} is the only senior on the team.`, `${c.T} ${x.win ? 'won' : 'lost'} the game, ${x.win ? c.s : `${c.v}-${c.u}`}, against ${c.OR}.`, `${c.T} is ${c.rec}.`, nextUp(E, S)); box = table(E, S); pic = { k: 'star', t: S.me, id: q.id }; cap = `${q.pos} ${q.n} of ${c.T}.`; }
  if (k === 'shock' || k === 'gdl') { star(); move(); quote(SAYL); b.push(nextUp(E, S)); box = S.phase === 'week' ? table(E, S) : five(E, S); if (!line || hash(S.year, S.rt) % 3) { pic = { k: 'low', t: S.me, o: x.opp }; cap = `${c.T} on the field after the final whistle.`; } mood = -1; }
  if (k === 'riv') { mood = 1; star(); const rt = E.rivalry && E.rivalry(S); if (rt && rt.now && rt.mine) b.push(`${rt.n} ${rt.was ? 'stays at' : 'goes to'} ${c.T}.`); b.push(`${c.Cn} is now ${S.tot.riv[0]}-${S.tot.riv[1]} in rivalry games.`); quote(SAYT); if (hist.length && hist[0].y === S.year - 1 && t.rv === S.rival) b.push(`Last year the game went to ${hist[0].riv ? c.T : c.O}.`); box = table(E, S); }
  if (k === 'bowl') { mood = 1; c.BN = x.big.n; pic = { k: 'cup', t: S.me, cup: 'bowl', n: x.big.n }; cap = `The ${c.M} with the trophy.`; star(); quote(SAYT); b.push(nextUp(E, S) || `It was the last game of the season for ${c.T}.`); box = five(E, S); }
  if (k === 'title') {
    mood = 1; pic = { k: 'cup', t: S.me, cup: 'title' }; cap = `The ${c.M} with the championship trophy.`; star(); const n = S.tot.titles; b.push(n > 1 ? `It is title number ${n} for ${c.Ch}.` : `It is the first title for ${c.Ch}.`); quote(SAYT); b.push(`The final record is ${c.rec}.`);
    box = ['The road', ...(S.po.rounds || []).flatMap(r => r.filter(g => !g.bye && g.s && (g.h === S.me || g.a === S.me))).slice(-5).map(g => { const h = g.h === S.me; return [nm(T[h ? g.a : g.h]), h ? `${g.s[0]}-${g.s[1]}` : `${g.s[1]}-${g.s[0]}`]; })];
  }
  if (k === 'conf') { mood = 1; c.gm = x.opp !== undefined; c.cr = `${t.cw}-${t.cl}`; pic = { k: 'cup', t: S.me, cup: 'conf' }; cap = `The ${c.M} with the conference trophy.`; if (c.gm) star(); const sd = S.po && S.po.in ? S.po.seeds.indexOf(S.me) + 1 : 0; b.push(!fieldOut(S) ? 'The playoff ranking comes out next.' : sd ? `${c.T} is the ${nth(sd)} seed in the playoff.` : `The playoff field was set without ${c.T}.`); if (c.gm) quote(SAYT); b.push(nextUp(E, S)); const n = S.tot.conf; b.push(n > 1 ? `It is conference title number ${n} for ${c.Ch}.` : `It is the first conference title for ${c.Ch}.`); box = table(E, S); for (let i = box.length - 1; i > 1; i--) if (box[i][0] === c.T && box[i - 1][1] === box[i][1]) [box[i], box[i - 1]] = [box[i - 1], box[i]]; }
  if (k === 'coty') {
    mood = 1; const z = E.cyNow(S), q = z && z.l[0], was = S.hist.filter(h => h.cy); if (!q || !q.mine) return null; c.L = c.Co === 'its coach' ? c.T : last(c.Co); c.ex = q.e;
    b.push(`On paper ${c.T} was good for about ${pl(q.e, 'win')}. It has ${num(q.w)}.`, `${c.T} is ${c.rec}${t.cc ? ' and the conference champion' : ''}.`, `Also up for the award: ${z.l.slice(1).map(x => `${x.n} of ${nm(T[x.t])}`).join(', ').replace(/, (?=[^,]*$)/, ' and ')}.`, was.length ? `${c.Cn} also won it in year ${was[0].y}.` : `It is the first time for ${c.Ch}.`, nextUp(E, S));
    box = ['The finalists', ...z.l.map(x => [`${last(x.n)}, ${nm(T[x.t])}`, `${x.w}-${x.l}`])]; pic = { k: 'coach', t: S.me, cup: 'coach' }; cap = `${c.Cn} of ${c.T}.`;
  }
  if (k === 'poty') {
    mood = 1; const z = S.hz, w = z.win, p = E.P(S, w.id), f = z.fin, r = f[1]; if (!p) return null; c.P = w.n; c.L = last(w.n); c.A = / Year$/.test(w.a) ? w.a + ' award' : w.a; c.pos = w.pos; c.pc = f[0].pc; c.R2 = r ? `${r.t === S.me ? 'teammate ' : ''}${r.pos} ${r.n}${r.t === S.me ? '' : ' of ' + nm(T[r.t])}` : 'the field'; c.yr = ['', 'a freshman', 'a sophomore', 'a junior', 'a senior'][p.yr] || 'a player'; const d = did(p, f[0].s); if (d) b.push(`This season ${c.L} ${d}.`);
    b.push(`${c.T} is ${c.rec}${t.cc ? ' and the conference champion' : ''}.`); if (c.pc && r) b.push(`The vote: ${c.L} ${c.pc} percent, ${last(r.n)} ${r.pc}.`); const was = (S.hzw || []).find(h => h.t === S.me && h.y < S.year); if (was) b.push(`${c.T} also had the winner in year ${was.y}.`); if (E.cyWon && E.cyWon(S)) b.push(`${c.Cn} was named Coach of the Year on the same night.`); b.push(nextUp(E, S));
    box = ['The vote', ...f.slice(0, 5).filter((q, i) => !i || q.pc > 0).map(q => [`${last(q.n)}, ${nm(T[q.t])}`, q.pc + '%'])]; pic = { k: 'star', t: S.me, id: w.id, cup: 'heisman' }; cap = `${w.pos} ${w.n} of ${c.T}.`;
  }
  if (k === 'strong' || k === 'weak') {
    const l = S.board.filter(r => r.st === 'signed').sort((a, q) => q.stars - a.stars || q.ovr - a.ovr); c.n = l.length; c.cr = E.classRank(S, 1); mood = k === 'strong' ? 1 : -1; const st = n => `${num(n)}-star`;
    if (l[0]) b.push(`The best of the group is ${l[0].pos} ${l[0].n}, a ${st(l[0].stars)} recruit${l[0].near ? ' from close to home' : ''}.`); if (l[1]) b.push(`${l[1].pos} ${l[1].n} ${l[2] ? `and ${l[2].pos} ${l[2].n} are` : 'is'} also coming.`); const no = (S.sd || []).filter(z => !z.ok).map(z => S.board.find(r => r.id === z.id)).filter(Boolean)[0]; if (no) b.push(`${no.pos} ${no.n} waited until today and picked ${nm(T[no.rv])}.`); b.push(l.length ? `The new ${l.length > 1 ? 'players join' : 'player joins'} the team before week 1.` : `Not one recruit signed with ${c.T} this year.`);
    box = l.length ? ['The class', ...l.slice(0, 5).map(r => [`${r.pos} ${last(r.n)}`, r.stars + ' star' + (r.stars > 1 ? 's' : '')])] : five(E, S); pic = l.length ? { k: 'faces', t: S.me, ids: l.slice(0, 3).map(r => r.id) } : { k: 'coach', t: S.me, up: 1 }; cap = l.length ? `${l.length > 1 ? 'From left: ' : ''}${l.slice(0, 3).map(r => last(r.n)).join(', ')}.` : `${c.Cn} on signing day.`;
  }
  if (k === 'rec') {
    const [key, name, lab] = x.r, now = x.now || S.rx[key], old = x.old, p = S.roster.find(q => q.n === now.n) || {}; Object.assign(c, { P: now.n, L: last(now.n), v: now.v, ov: old.v, oy: old.y, OP: old.n, own: old.n === now.n, name, lab, set: old.y > 0 ? 'in year ' + old.y : pl(S.year - old.y, 'year') + ' ago', since: old.y > 0 ? 'since year ' + old.y : 'for ' + pl(S.year - old.y, 'year') }); mood = 1;
    b.push(c.own ? `The old mark belonged to ${c.L}, too.` : `${old.n} had held it ${c.since}.`); if (p.yr) b.push(`${c.L} is ${['', 'a freshman', 'a sophomore', 'a junior', 'a senior'][p.yr] || 'a senior'} and plays ${{ QB: 'quarterback', RB: 'running back', WR: 'receiver', TE: 'tight end', OL: 'on the offensive line', DL: 'on the defensive line', LB: 'linebacker', DB: 'in the secondary', K: 'as the kicker' }[now.p] || 'football'}.`); if (x.opp !== undefined) b.push(`It came in a ${x.win ? c.s + ' win over' : `${c.v}-${c.u} loss to`} ${c.O}.`); b.push(`${c.T} is ${c.rec}.`); b.push(nextUp(E, S));
    box = ['The book', [c.L, big(now.v)], [old.y > 0 ? `${last(old.n)}, year ${old.y}` : last(old.n), big(old.v)]]; pic = { k: 'star', t: S.me, id: now.id || p.id || hash(now.n) % 9999 }; cap = `${now.p} ${now.n} of ${c.T}.`;
  }
  if (k === 'job') {
    const f = S.hist[0], was = f && T[f.team], n = S.hist.reduce((a, h) => [a[0] + h.w, a[1] + h.l], [0, 0]); c.F = was ? nm(was) : 'elsewhere'; c.lr = `${t.w}-${t.l}`; c.men = S.roster.length; c.tot = n.join('-'); c.good = n[0] > n[1];
    b.push(f && f.fired ? `${c.F} let the coach go after a ${f.w}-${f.l} season.` : `${c.F} went ${f.w}-${f.l} last season and now needs a new coach.`); b.push(`${c.T} plays in the ${c.CF}${E.rankOf(S, t.id) <= 60 ? ` and finished ${nth(E.rankOf(S, t.id))} in the ranking` : ''}.`); if (t.rv >= 0) b.push(`The rival is ${nm(T[t.rv])}. The new coach has been told.`); if (x.with) b.push(`${x.with} comes along from ${c.F}.`);
    box = ['The coach', ['Record', c.tot], ['Seasons', String(S.hist.length)], ['Titles', String(S.tot.titles)], ['Bowls', String(S.hist.reduce((a, h) => a + (h.bw ? h.bw.length : h.bowl ? 1 : 0), 0))]]; pic = { k: 'coach', t: S.me, up: 1 }; cap = c.Co === 'its coach' ? `The new coach at ${c.T}.` : `${c.Cn}, the new coach at ${c.T}.`; mood = 2;
  }
  if (k === 'fired' || k === 'seat') {
    const r = S.hist[0], run = []; for (const h of S.hist) { if (h.team !== S.me) break; run.push(h); } const w = run.reduce((a, h) => a + h.w, 0), l = run.reduce((a, h) => a + h.l, 0), rk = h => (h.title ? 900 : 0) + (h.conf ? 300 : 0) + (h.po ? 150 : 0) + (h.bowl ? 60 : 0) + h.w * 12 - h.l * 4, bs = run.slice().sort((a, h) => rk(h) - rk(a))[0], rw = r.rw === undefined ? r.w : r.rw, ex = S.exp, less = rw < ex; Object.assign(c, { yrs: run.length, tr: `${w}-${l}`, tw: w }); mood = 2;
    const why = r.why ? `The reason given: ${String(r.why).replace(/[.\s]+$/, '')}.` : less ? `The school asked for ${pl(ex, 'win')} in the regular season and got ${num(rw)}.` : run.length > 1 ? `The school had asked for more than it was getting, year after year.` : 'The school had asked for more than it was getting.';
    b.push(why); if (k === 'seat') b.push(E.seatNeed ? `The terms are plain. The school wants about ${pl(E.seatNeed(S), 'win')} next season and will name the number before the first game. Anything less and the job is gone.` : `The terms are plain. Next season ${c.T} has to reach the win goal the school sets. Anything less puts the job at risk.`);
    if (run.length > 1 && run.every(h => h.w <= h.l && !h.title && !h.conf && !h.po && !h.bowl)) b.push(`${c.T} had no winning season in ${pl(run.length, 'year')} under this coach.`); else if (bs !== r) { const how = bs.title ? `a ${bs.lv === 2 ? 'minor' : 'national'} title` : bs.conf ? 'a conference title' : bs.po ? 'a place in the playoff' : bs.bowl ? /^Won /.test(bs.out || '') ? 'a win in the ' + bs.out.slice(4) : 'a bowl win' : ''; b.push(`${k === 'fired' ? 'The best of it' : 'The best season so far'} was year ${bs.y}: ${bs.w}-${bs.l}${how ? ', with ' + how : bs.rank <= 25 ? `, ranked ${nth(bs.rank)}` : ''}.`); }
    if (r.riv !== undefined && S.rival >= 0) b.push(`This season ended with a ${r.riv ? 'win over' : 'loss to'} the rival, ${nm(T[S.rival])}.`); b.push(k === 'fired' ? 'The search for a new coach starts now. No names were offered.' : `The school puts the coach's standing at ${Math.round(S.sec)} out of 100.`);
    box = past(S, run); pic = { k: 'coach', t: S.me }; cap = `${c.Cn}, ${c.tr} at ${c.T}.`;
  }
  if (k === 'open') {
    const h = S.hist[0], i = [...S.sched.keys()].find(i => E.myGame(S, i)), g = E.myGame(S, i), op = T[g.h === S.me ? g.a : g.h], st = S.roster.filter(p => p.pos !== 'K').sort((a, q) => q.ovr - a.ovr)[0], sr = S.roster.filter(p => p.yr === 4).length, y = st && (st.yrs || [])[(st.yrs || []).length - 1], q = y && y.y === S.year - 1 && y.st || {}, d = q.py > 400 || q.ry > 150 || q.cy > 150 || q.sk > 2 || q.ic > 2 || q.tt > 30 || q.fg > 5 ? did(st, q) : '';
    Object.assign(c, { ex: S.exp, lr: `${h.w}-${h.l}`, men: S.roster.length, now: E.rankOf(S, S.me), opn: `${g.h === S.me ? 'at home against' : 'away at'} ${nm(op)}` }); if (S.seat && E.seatNeed) b.push(`${c.Cn} is on the hot seat. Fewer than ${pl(E.seatNeed(S), 'win')} and the job is gone.`); if (st) b.push(`The name to know is ${st.pos} ${st.n}, ${['a freshman', 'a freshman', 'a sophomore', 'a junior', 'a senior'][st.yr] || 'a player'}${d ? ` who ${d} last year` : ''}.`);
    const ri = S.rival >= 0 ? [...S.sched.keys()].find(j => (q => q && (q.h === S.rival || q.a === S.rival))(E.myGame(S, j))) : undefined; if (ri !== undefined) b.push(`The rival, ${nm(T[S.rival])}, is on the schedule for week ${ri + 1}.${ri === E.wkN(S) - 1 && h.riv !== undefined ? ` ${c.T} ${h.riv ? 'won' : 'lost'} the rivalry game last year.` : ''}`); b.push(sr ? `There ${sr === 1 ? 'is one senior' : `are ${num(sr)} seniors`} on the team.` : 'There is not one senior on the team.'); if (c.now < 900) b.push(`${c.T} starts the year ranked ${nth(c.now)}.`);
    box = ['The schedule', ...[...S.sched.keys()].map(i => [i, E.myGame(S, i)]).filter(q => q[1]).slice(0, 6).map(([i, q]) => [`${q.h === S.me ? 'vs' : 'at'} ${nm(T[q.h === S.me ? q.a : q.h])}`, String(i + 1)])]; pic = st ? { k: 'star', t: S.me, id: st.id } : { k: 'win', t: S.me }; cap = st ? `${st.pos} ${st.n} of ${c.T}.` : ''; mood = 2;
  }
  if (k === 'retd') { const r = x.r, l = E.findL(S, r.id), d = l && did(l, l.car); Object.assign(c, { no: r.no, P: r.n, L: last(r.n), pos: r.pos }); if (d) b.push(`In a career at ${c.T}, ${c.L} ${d}.`); if (l && l.rd) b.push(`${c.L} went on to be drafted in round ${l.rd}${l.nfl ? ' by the ' + l.nfl : ''}.`); if (l && l.aw && l.aw.length) b.push(`The honors include ${l.aw.slice(-2).map(a => a[0]).filter((a, i, q) => q.indexOf(a) === i).join(' and ')}.`); b.push(`The number goes on the wall with ${pl(S.retd.filter(q => q.t === undefined || q.t === S.me).length, 'name')} on it.`); box = ['The wall', ...S.retd.filter(q => q.t === undefined || q.t === S.me).slice(-5).map(q => ['No. ' + q.no, last(q.n)])]; pic = { k: 'shirt', t: S.me, no: r.no }; cap = `No. ${r.no}, last worn by ${r.n}.`; mood = 2; }
  if (k === 'chase') { const q = x.q; Object.assign(c, { P: q.n, L: last(q.n), need: q.need, have: q.have, v: q.rec, name: String(q.name || 'yards').toLowerCase() }); b.push(`The mark to beat is ${big(q.rec)}${/\.c$/.test(q.k) ? ' in a career' : ' in a season'}.`, `${c.T} is ${c.rec}.`, nextUp(E, S)); box = ['The chase', ['Record', big(q.rec)], [c.L, big(q.have)], ['Needs', big(q.need)]]; pic = { k: 'star', t: S.me, id: q.id }; cap = `${q.pos || ''} ${q.n} of ${c.T}.`.trim(); mood = 2; }
  const l = H[k], tidy = q => q && q.replace(/\.\.+/g, '.'); const no = LIE[k] ? LIE[k](c) : []; let i = turn(S, k, l.length); for (let n = 1; n < l.length && (no.includes(i) || (z => z.bad || z.z < 3)(fitHead(l[i](c)[0], 592))); n++) { i = (i + 1) % l.length; desk(S).n[k]++; } const [h, d, a, dry] = l[i](c), told = (h + d + a).includes(c.rec), same = z => all(S).slice(0, 6).some(p => p.b.some(q => q.startsWith(z))), text = [a, ...b].map(z => told && z && z.startsWith(`${c.T}, ${c.rec}, goes from`) ? z.replace(`, ${c.rec},`, '') : k === 'rec' && i > 2 && i < 5 && z && / had held it /.test(z) ? `It had belonged to ${c.OP}.` : z).filter(z => z && !(told && (z === `${c.T} is ${c.rec}.` || z === `The final record is ${c.rec}.`) || k === 'weak' && (i === 0 || i === 2) && z.startsWith('Not one recruit') || k === 'open' && i === 4 && / starts the year ranked /.test(z) || k === 'rec' && i === 1 && / had held it /.test(z))); if (!dry && mood * mood === 1 && hash(S.year, S.rt, k, 'dry') % 5 < 3) { const q = DRY[k === 'weak' ? k : !game || k === 'rec' ? 'town' : (mood > 0 ? 'win' : 'loss') + (x.home === true ? 'h' : x.home === false ? 'a' : '')]; let z; for (let n = 0; n < q.length && (!z || same(z)); n++) z = q[turn(S, 'dry', q.length)]; text.push(z); }
  const p = { k, i, y: S.year, r: S.rt || 0, t: S.me, w: when(S, k), h: tidy(h), d: tidy(d), b: text.map(tidy), x: box, p: pic, c: tidy(cap), e: sky(S, x) }, ot = S.phase === 'week' || k === 'conf' && S.week === E.wkN(S) && x.opp === undefined ? others(S, S.week - 1) : ['post', 'review'].includes(S.phase) && k !== 'conf' && k !== 'poty' && k !== 'coty' ? others(S, -1) : []; if (ot.length > 1) p.o = ot; const sb = side(E, S, k, c); if (sb) p.z = sb; return p;
}

// The desk: which of this week's moments, if any, gets the page. At most one an edition, and the more pages a season has had, the bigger the news has to be.
const NEED = [34, 36, 42, 50, 64, 80, 90], ALWAYS = 80;
function pitch(E, S, L, r) {
  L = L.filter(Boolean).sort((a, b) => b[1] - a[1]); const ed = S.year + '.' + (S.rt || 0) + ({ review: 'r', jobs: 'j', portal: 'p', sign: 's' }[S.phase] || '') + (r || ''), Q = S.paper = S.paper || [];
  for (const [k, sc, x] of L) {
    const same = Q.find(p => p.ed === ed), yr = all(S).filter(p => p.y === S.year && p !== same); if (same && same.sc >= sc) return null; const near = yr.some(p => (S.rt || 0) - p.r < 2 && p.k !== 'fired'), need = NEED[Math.min(yr.length, NEED.length - 1)] + (near ? 8 : 0) + yr.filter(p => p.k === k).length * 20;
    if (sc < Math.min(need, yr.length > 5 || yr.filter(p => p.k === k).length > 1 ? 90 : ALWAYS + (yr.length > 4 ? 5 : 0))) continue; const p = write(E, S, k, x); if (!p) continue; p.ed = ed; p.sc = Math.round(sc); if (same) Q.splice(Q.indexOf(same), 1); Q.push(p); if (Q.length > 3) shelve(S, Q.shift()); return p;
  } return null;
}
function shelve(S, p) { if (!p) return; const { ed, sc, ...q } = p; (S.papers = S.papers || []).unshift(q); S.papers.length = Math.min(KEEP, S.papers.length); }
// The school records worth a page: [key in the record book, in words, short, score].
const RECS = [['py.c', 'career passing yards', 'passing', 66], ['ry.c', 'career rushing yards', 'rushing', 66], ['cy.c', 'career receiving yards', 'receiving', 66], ['py.s', 'passing yards in a season', 'passing', 60], ['ry.s', 'rushing yards in a season', 'rushing', 60], ['cy.s', 'receiving yards in a season', 'receiving', 60], ['pt.s', 'touchdown passes in a season', 'touchdown pass', 56], ['sk.s', 'sacks in a season', 'sack', 54], ['py.g', 'passing yards in a game', 'passing', 50], ['ry.g', 'rushing yards in a game', 'rushing', 50], ['cy.g', 'receiving yards in a game', 'receiving', 50]];
const snap = S => { const r = {}; for (const [k] of RECS) if (S.rx && S.rx[k]) { const { v, n, y, t } = S.rx[k]; r[k] = { v, n, y, t }; } desk(S).rx = { y: S.year, r }; };
// A record counts once the book has two seasons in it, and a career mark only when somebody new takes it.
// When the game keeps a book for every school (S.rec with S.rbk, this season's broken marks), only what fell there is a school record.
function broken(S, x) {
  const b = desk(S), book = S.recT === S.me && S.rec, two = S.hist.filter(h => h.team === S.me).length > 1; if (!b.rx || b.rx.y !== S.year) { snap(S); if (!book) return null; } const old = b.rx.r, dn = b.rx.d = b.rx.d || []; let top = null;
  for (const r of RECS) {
    const [k, , , sc] = r; let o = old[k], n = S.rx && S.rx[k]; if (book && !k.endsWith('.g')) { const q = k.replace('.s', ''), z = S.rbk && S.rbk.y === S.year && S.rbk.l.find(z => z.k === q); n = book[q]; if (!z || !n || dn.includes(q + z.id)) continue; dn.push(q + z.id); o = { v: z.o, n: z.on, y: z.oy }; if (!(o.v > 0) || k.endsWith('.c') && o.n === n.n) continue; }
    else { if (!o || !n || o.t !== S.me || o.y >= S.year || !(n.v > o.v)) continue; delete old[k]; if (!two || k.endsWith('.c') && o.n === n.n) continue; }
    const s = sc + Math.min(8, (n.v / o.v - 1) * 20) + Math.min(6, S.year - o.y); if (!top || s > top[1]) top = ['rec', s, { ...x, r, old: o, now: n }];
  } return top;
}
// How big a surprise a result was, from the rankings and ratings before it.
function shockOf(E, S, x, c) {
  const { t, o, mr, or } = c, gap = E.rate(o) - E.rate(t); let s = 0; if (x.win) { if (t.lv === 2 && o.lv < 2) s = 82; else if ((t.lv === 2) === (o.lv === 2)) { if (or <= 25 && mr > or + 8) s = 42 + (26 - or) * 1.5 + Math.min(14, (mr - or) / 6); if (or === 1 && mr > 3) s = Math.max(s, 86); } if (gap >= 9 && mr > or + 5 && (t.lv === 2) === (o.lv === 2)) s = Math.max(s, 40 + gap); return s ? ['upset', s, x] : null; }
  if (t.lv < 2 && o.lv === 2) s = 84; else if ((t.lv === 2) === (o.lv === 2)) { if (mr <= 25 && or > mr + 15) s = 40 + (26 - mr) * 1.5 + Math.min(14, (or - mr) / 6); if (gap <= -10 && or > mr + 5 && t.w >= t.l - 1) s = Math.max(s, 40 - gap); } return s ? ['shock', s, x] : null;
}
// The engine calls this at every moment that could be news. k: new, week, post, field, year, job, sign.
function note(E, S, k, x) {
  if (k === 'new') { snap(S); return S.year > 1 && S.hist[0] && S.hist[0].team === S.me && !(S.paper || []).some(p => p.y === S.year - 1 && /strong|weak/.test(p.k)) ? pitch(E, S, [['open', 45, {}]]) : null; } const t = S.teams[S.me], L = [];
  if (k === 'week' || k === 'post') {
    const l = S.last; if (!l) return; const g = { opp: l.opp, us: l.us, them: l.them, win: l.win, big: l.big, home: x && x.home, wx: x && x.wx, ot: l.ot }, c = about(E, S, k, g); L.push(shockOf(E, S, g, c), broken(S, g));
    if (k === 'week' && x && x.sr) { const men = E.seniors(S).sort((a, z) => z.ovr - a.ovr).map(p => ({ id: p.id, t: `${p.pos} ${p.n}` })); if (men.length) L.push(['sday', all(S).some(p => p.k === 'sday' && p.y === S.year - 1) ? 30 : 42, { ...g, men }]); }
    if (k === 'week' && x && x.gd) L.push([l.win ? 'gdw' : 'gdl', l.win ? S.gdr && S.gdr.d ? 72 : 52 : 40, g]);
    if (k === 'week') { const r1 = E.rankOf(S, S.me) === 1; if (l.win && r1 && t.lr !== 1 && S.week > 3) L.push(['one', 74, g]); if (l.win && !t.l && [7, 10, 12].includes(t.w)) L.push(['run', { 7: 46, 10: 60, 12: 72 }[t.w], g]); if (l.win && S.week === E.wkN(S) && l.opp === S.rival) L.push(['riv', 58, g]); const q = E.chase && S.week > 7 && S.week < E.wkN(S) && !all(S).some(p => p.k === 'chase' && p.y === S.year) && E.chase(S); if (q && q.need > 0 && q.need < q.rec * .12) L.push(['chase', 47, { q }]); }
    else if (l.win && l.big && l.big.k !== 'cc' && l.big.k !== 'nat' && l.big.k !== 'min' && /bowl|classic/i.test(l.big.n)) L.push(['bowl', S.po.n - S.po.r === 1 ? 72 : l.big.k === 'ny' ? 66 : 62, g]);
    if (S.po && S.po.n && S.po.r >= S.po.n) return; // the final is told by 'year'
  }
  if (k === 'field') { const l = S.last, cc = S.po && S.po.cc && S.po.cc.s && l && l.big && l.big.k === 'cc'; if (S.po.champs.includes(S.me)) L.push(['conf', 80, cc ? { ...l } : {}]); if (S.hz && S.hz.win && S.hz.win.mine) L.push(['poty', 95, {}]); if (E.cyWon && E.cyWon(S)) L.push(['coty', 92, {}]); }
  if (k === 'year') { const r = S.hist[0], l = S.last; if (r.fired) L.push(['fired', 100, {}]); else if (r.title && l) L.push(['title', 100, { ...l }]); else if (E.seatNeed || r.seat !== undefined || S.seat !== undefined ? r.seat || S.seat : S.tenure > 0 && S.sec > 0 && S.sec < 25 && r.rw < S.exp) L.push(['seat', 90, {}]); }
  if (k === 'job') L.push(['job', 90, x || {}]);
  if (k === 'sign' && !(S.hist[0] && S.hist[0].team !== S.me)) { const n = S.teams.filter(z => (z.lv === 2) === (t.lv === 2)).length, r = E.classRank(S, 1), any = S.board.some(q => q.st === 'signed'); if (any && r <= Math.max(3, n * .1)) L.push(['strong', r < 4 ? 80 : 62, {}]); else if (!any || r > n * .62) L.push(['weak', any ? 50 : 60, {}]); }
  if (k === 'field') { const aw = L.filter(l => NIGHT.includes(l[0])), a = pitch(E, S, L.filter(l => !aw.includes(l))); return pitch(E, S, aw, 'n') || a; }
  return pitch(E, S, L);
}
const NIGHT = ['poty', 'coty'];
// The page to show now, or null. Pages nobody saw while the moment passed go straight to the archive. The pages about the two awards wait until trophy night is over.
function next(E, S) {
  if (!S) return null; const Q = S.paper = S.paper || [], b = desk(S), rn = (S.retd || []).length; if (b.rt === undefined) b.rt = rn; else if (rn > b.rt) { b.rt = rn; pitch(E, S, [['retd', 82, { r: S.retd[rn - 1] }]]); } else b.rt = rn;
  while (Q.length) { const p = Q[0], sign = p.k === 'strong' || p.k === 'weak'; if (NIGHT.includes(p.k) && S.year === p.y && S.hz && S.hz.y === p.y && !S.hz.seen && S.phase === 'post') { if (Q.length < 2) return null; Q.push(Q.shift()); if (NIGHT.includes(Q[0].k)) return null; continue; } if (S.year === p.y && (S.rt || 0) === p.r || sign && S.year === p.y + 1 && S.week === 0 && S.phase === 'pre') return p; shelve(S, Q.shift()); } return null;
}
const done = (S, p) => { const i = (S.paper || []).indexOf(p); if (i >= 0) { S.paper.splice(i, 1); shelve(S, p); } };

/* ---------- type: three alphabets, all drawn for this paper ---------- */
// Headlines: a heavy old serif, capitals only, 12 dots tall. Rows are divided by /, letters by a space.
const HL = {}; `A ....###..../....###..../...#.###.../...#.###.../...#.###.../..#...###../..#...###../..#######../.#.....###./.#.....###./.#.....###./####..#####
B ########../.###..###./.###...###/.###...###/.###..###./.#######../.###..###./.###...###/.###...###/.###...###/.###..###./########..
C ...####.##/..###..###/.###....##/###......#/###......./###......./###......./###......./###......#/.###....##/..###..##./...####...
D ########.../.###..###../.###...###./.###....###/.###....###/.###....###/.###....###/.###....###/.###....###/.###...###./.###..###../########...
E ##########/.###....##/.###.....#/.###..#..#/.###..#.../.######.../.###..#.../.###..#..#/.###.....#/.###.....#/.###....##/##########
F ##########/.###....##/.###.....#/.###..#..#/.###..#.../.######.../.###..#.../.###..#.../.###....../.###....../.###....../######....
G ...####.##./..###..###./.###....##./###......#./###......../###......../###...#####/###....###./###....###./.###...###./..###..###./...#####.#.
H #####..#####/.###....###./.###....###./.###....###./.###....###./.##########./.###....###./.###....###./.###....###./.###....###./.###....###./#####..#####
I #####/.###./.###./.###./.###./.###./.###./.###./.###./.###./.###./#####
J ...#####/....###./....###./....###./....###./....###./....###./....###./##..###./###.###./###.##../.####...
K #####..####./.###....#.../.###...#..../.###..#...../.###.##...../.###.###..../.####.###.../.###..###.../.###...###../.###...###../.###....###./#####..#####
L ######..../.###....../.###....../.###....../.###....../.###....../.###....../.###.....#/.###.....#/.###....##/.###....##/##########
M ####......####/.###......###./.####....####./.#.##....####./.#.###..#.###./.#..##..#.###./.#..####..###./.#...##...###./.#...##...###./.#........###./.#........###./###......#####
N ####.....###/.####.....#./.#####....#./.#.###....#./.#..###...#./.#...###..#./.#...###..#./.#....###.#./.#.....####./.#.....####./.#......###./###......##.
O ...#####.../..###.###../.###...###./###.....###/###.....###/###.....###/###.....###/###.....###/###.....###/.###...###./..###.###../...#####...
P ########../.###..###./.###...###/.###...###/.###...###/.###..###./.#######../.###....../.###....../.###....../.###....../######....
Q ...#####.../..###.###../.###...###./###.....###/###.....###/###.....###/###.....###/###.....###/###.....###/.###...###./..###.###../...#####.../.....####.#/.......###.
R ########..../.###..###.../.###...###../.###...###../.###..###.../.#######..../.###.###..../.###..###.../.###..###.../.###...###../.###...###../#####...####
S ..#####.#/.###..###/###....##/###.....#/#####..../.######../..######./....#####/#.....###/##....###/###..###./#.#####..
T ###########/##..###..##/#...###...#/#...###...#/....###..../....###..../....###..../....###..../....###..../....###..../....###..../...#####...
U #####...####/.###.....#../.###.....#../.###.....#../.###.....#../.###.....#../.###.....#../.###.....#../.###.....#../.###.....#../..###...#.../...#####....
V #####...####/.###.....#../.###.....#../..###...#.../..###...#.../..###...#.../...###.#..../...###.#..../...###.#..../....###...../....###...../.....#......
W #####.#####..####/.###...###....#../.###...###....#../..###...###..#.../..###...###..#.../..###..####..#.../...###.#.###.#.../...###.#.###.#.../...####..####..../....###...###..../....###...###..../.....#.....#.....
X #####..####./.###....#.../..###..#..../..###..#..../...####...../....###...../....####..../...#.###..../..#...###.../..#...###.../.#.....###../####..#####.
Y #####...####/.###.....#../..###...#.../..###...#.../...###.#..../...###.#..../....###...../....###...../....###...../....###...../....###...../...#####....
Z ##########/##....###./#.....###./#....###../....###.../....###.../...###..../..###...../..###....#/.###.....#/.###....##/##########
0 ..#####../.###.###./###...###/###...###/###...###/###...###/###...###/###...###/###...###/###...###/.###.###./..#####..
1 ...##../..###../#####../..###../..###../..###../..###../..###../..###../..###../..###../#######
2 ..#####../.##..####/###...###/###...###/......###/.....###./....###../...##..../..##...../.##.....#/#########/#########
3 ..#####../.##..###./###...###/###...###/.....###./...####../.....###./......###/###...###/###...###/.##..###./..#####..
4 ....###../...####../...####../..#.###../..#.###../.#..###../.#..###../#...###../#########/....###../....###../...#####.
5 .########/.#######./.##....../.#......./.######../.##..###./......###/......###/###...###/###...###/.##..###./..#####..
6 ....###../..###..../.###...../###....../###.###../####.###./###...###/###...###/###...###/###...###/.###.###./..#####..
7 #########/#########/##.....##/#.....##./.....###./....###../....###../...###.../...###.../..####.../..####.../..####...
8 ..#####../.###.###./###...###/###...###/.###.###./..#####../.###.###./###...###/###...###/###...###/.###.###./..#####..
9 ..#####../.###.###./###...###/###...###/###...###/###...###/.###.####/..###.###/......###/.....###./....###../..###....
. .../.../.../.../.../.../.../.../.../###/###/###
, .../.../.../.../.../.../.../.../.../###/###/.##/##.
- ..../..../..../..../..../..../####/####/..../..../..../....
' ###/###/.##/##./.../.../.../.../.../.../.../...
" ###.###/###.###/.##..##/##..##./......./......./......./......./......./......./......./.......
: .../.../.../###/###/###/.../.../.../###/###/###
; .../.../.../###/###/###/.../.../.../###/###/.##/##.
! ###/###/###/###/###/###/.#./.#./.../###/###/###
? .#####./###.###/###.###/###.###/....###/...###./..###../..##.../......./..###../..###../..###..
& ...####...../..##.###..../..##..##..../..###.##..../...####...../..####..###./.##.###..#../###..####.../###...###.../####..####../.########.##/...####..###
( ..##/.##./.##./##../##../##../##../##../##../.##./.##./..##
) ##../.##./.##./..##/..##/..##/..##/..##/..##/.##./.##./##..
/ .....##/.....##/....##./....##./....##./...##../...##../..##.../..##.../.##..../.##..../##.....`.split('\n').forEach(r => { HL[r[0]] = r.slice(2).split('/'); });
// Text: a small book face, 7 dots to the top of the capitals, 5 for the small letters, 2 below the line.
const TX = {}; `A ...#.../..#.#../..#.#../.#...#./.#####./.#...#./###.###
B #####./.#...#/.#...#/.####./.#...#/.#...#/#####.
C .####/#...#/#..../#..../#..../#...#/.###.
D #####./.#...#/.#...#/.#...#/.#...#/.#...#/#####.
E ######/.#...#/.#.#../.###../.#.#../.#...#/######
F ######/.#...#/.#.#../.###../.#.#../.#..../###...
G .####./#...#./#...../#..###/#...#./#...#./.####.
H ###.###/.#...#./.#...#./.#####./.#...#./.#...#./###.###
I ###/.#./.#./.#./.#./.#./###
J ..###/...#./...#./...#./...#./#..#./.##..
K ###.##/.#..#./.#.#../.##.../.#.#../.#..#./###.##
L ###.../.#..../.#..../.#..../.#..../.#...#/######
M ##...##/.##.##./.#.#.#./.#.#.#./.#...#./.#...#./###.###
N ##..###/.##..#./.##..#./.#.#.#./.#..##./.#..##./###..#.
O .###./#...#/#...#/#...#/#...#/#...#/.###.
P #####./.#...#/.#...#/.####./.#..../.#..../###...
Q .###./#...#/#...#/#...#/#...#/#...#/.###./...##
R #####../.#...#./.#...#./.####../.#.#.../.#..#../###..##
S .####/#...#/#..../.###./....#/#...#/####.
T #######/#..#..#/...#.../...#.../...#.../...#.../..###..
U ###.###/.#...#./.#...#./.#...#./.#...#./.#...#./..###..
V ###.###/.#...#./.#...#./..#.#../..#.#../...#.../...#...
W ##..#..##/.#..#..#./.#.#.#.#./.#.#.#.#./.#.#.#.#./..#...#../..#...#..
X ###.###/.#...#./..#.#../...#.../..#.#../.#...#./###.###
Y ###.###/.#...#./..#.#../...#.../...#.../...#.../..###..
Z ######/#...#./...#../..#.../.#..../#....#/######
a ...../...../.##../...#./.###./#..#./.####
b ##.../.#.../.###./.#..#/.#..#/.#..#/.###.
c ..../..../.##./#..#/#.../#..#/.##.
d ..##./...#./.###./#..#./#..#./#..#./.####
e ..../..../.##./#..#/####/#.../.###
f ..##/.#../###./.#../.#../.#../###.
g ...../...../.####/#..#./#..#./#..#./.###./...#./###..
h ##.../.#.../.###./.#..#/.#..#/.#..#/##.##
i .#./.../##./.#./.#./.#./###
j ..#/.../.##/..#/..#/..#/..#/..#/##.
k ##.../.#.../.#.##/.##../.##../.#.#./##.##
l ##./.#./.#./.#./.#./.#./###
m ......../......../####.##./.#..#..#/.#..#..#/.#..#..#/##.##.##
n ...../...../####./.#..#/.#..#/.#..#/##.##
o ..../..../.##./#..#/#..#/#..#/.##.
p ...../...../####./.#..#/.#..#/.#..#/.###./.#.../###..
q ...../...../.####/#..#./#..#./#..#./.###./...#./..###
r ..../..../##.#/.##./.#../.#../###.
s ..../..../.###/#.../.##./...#/###.
t ..../.#../####/.#../.#../.#.#/..#.
u ...../...../##.##/.#..#/.#..#/.#..#/..###
v ...../...../##.##/.#.#./.#.#./..#../..#..
w ......./......./##.#.##/.#.#.#./.#.#.#./..#.#../..#.#..
x ...../...../##.##/.#.#./..#../.#.#./##.##
y ...../...../##.##/.#.#./.#.#./..#../..#../.#.../#....
z ..../..../####/#.#./.#../#..#/####
0 .###./#...#/#...#/#...#/#...#/#...#/.###.
1 .#./##./.#./.#./.#./.#./###
2 .###./#...#/....#/...#./..#../.#..#/#####
3 .###./#...#/....#/..##./....#/#...#/.###.
4 ...#./..##./.#.#./#..#./#####/...#./..###
5 #####/#..../####./....#/....#/#...#/.###.
6 ..##./.#.../#..../####./#...#/#...#/.###.
7 #####/#...#/...#./...#./..#../..#../..#..
8 .###./#...#/#...#/.###./#...#/#...#/.###.
9 .###./#...#/#...#/.####/....#/...#./.##..
. ./././././././#
, ../../../../../../.#/#.
- .../.../.../###/.../.../...
' #/#/.
" #.#/#.#/...
: ././#/./././#
; ../../.#/../../../.#/#.
! #/#/#/#/#/./#
? .##./#..#/...#/..#./..#./..../..#.
& .##.../#..#../#..#../.##.../#..#.#/#...#./.###.#
% ##..#/##..#/...#./..#../.#.../#..##/#..##
( .#/#./#./#./#./#./.#
) #./.#/.#/.#/.#/.#/#.
/ ...#/...#/..#./..#./.#../.#../#...`.split('\n').forEach(r => { TX[r[0]] = r.slice(2).split('/'); });
const clean = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-');
// How wide a line sets, in dots. Words are 4 dots apart in text and 6 in headlines.
const adv = (F, c) => c === ' ' ? F === HL ? 5 : 3 : (F[c] || F['-'])[0].length, wide = (F, s) => { let w = 0; for (const c of s) w += adv(F, c) + 1; return Math.max(0, w - 1); };
const wrap = (F, s, w) => { const L = []; let l = ''; for (const x of s.split(' ')) { const n = l ? l + ' ' + x : x; if (l && wide(F, n) > w) { L.push(l); l = x; } else l = n; } if (l) L.push(l); return L; };
const crop = (s, w, F = TX) => { s = clean(s); if (wide(F, s) <= w) return s; while (s && wide(F, s + '.') > w) s = s.slice(0, -1); return s.trim() + '.'; };
// A headline is set as large as it goes: one line, or two of about the same length. z counts half-points of the 360 stage, so 4 is twice the dot size.
function fitHead(h, W) { const s = clean(h).toUpperCase(), ws = s.split(' '); let b = null; const one = Math.min(6, Math.floor(W * 2 / wide(HL, s))); if (one > 2) b = { l: [s], z: one, a: one }; for (let i = 1; i < ws.length; i++) { const l = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')], m = Math.max(...l.map(x => wide(HL, x))), z = Math.min(4, Math.floor(W * 2 / m)); if (z > 1 && (!b || z >= b.a + 1 || b.l.length > 1 && z === b.z && m < b.m)) b = { l, z, a: z, m }; } return b || { l: [s], z: Math.max(1, one), a: 1, bad: 1 }; }

/* ---------- the masthead: blackletter written with a broad pen ---------- */
// Each letter is a list of strokes, x,y points with the line at 0, small letters 9 high and capitals 14. A leading ~ is a hairline. The first number is the width.
const BL = {}; `A 11;0,12.2 2,13.6 5,12.6 8.4,13.2 8.4,1.4 10,.2;3.4,12.6 2.2,8 2.8,3 .6,.4;~2.4,6 8.2,6
B 10.6;2.8,13 2.8,1;0,11.6 3,13.6 7,13.4 8.4,11 7,8.4 3.4,7.4;5,7.8 8.4,6.4 9,3 6.6,.4 3,.6 .4,1.6
C 10.2;9,11 7,13.6 3.4,12.8 1.2,9.6 1.2,4.6 3.4,1 6.6,.2 9,2;~5.4,12.6 5.4,1.4
D 11;0,12.6 3,13.8 7.6,12.6 9.4,9 9,4 6.4,.8 2.6,.4 .4,1.4;3.6,12.6 3.6,1.4
E 10;9,11 7,13.6 3.4,12.8 1.2,9.6 1.2,4.6 3.4,1 6.6,.2 9,2;~5.2,12.6 5.2,1.4;5.2,7 8.4,7.6
F 9.6;0,12 2.6,13.8 5.6,12.8 9,13.8;3.8,13 3.8,1.6 1.6,0;3.8,7.2 8,7.6
G 11;9,11 7,13.6 3.4,12.8 1.2,9.6 1.2,4.6 3.4,1 6.6,.2 9,2;9,6.8 9,1;6,6.8 9.8,7.2;~5,12.6 5,1.4
H 10.8;0,12.4 2,13.8 3,12 3,1.6 1.2,.2;3,7 6.4,9 8.6,7.4 8.6,2 7,-1.2
I 6;.4,12 2.4,13.8 5,12.6;3,13 3,1.6 1,.2
J 6.8;.6,12.2 2.8,13.8 5.6,12.6;4,13 4,1 2,-1.8 0,-.8
K 10.8;0,12.4 2,13.8 3,12 3,1.6 1.2,.2;3,6.4 8,13;4.2,7.8 8.4,1.6 10,.2
L 9.6;.6,11.6 3,13.8 4.4,12;3,13 3,2 1,.6;1,.8 4,1.4 7,.2 9,1.8
M 14;0,12 1.8,13.6 3,11.6 3,1.4 1.2,.2;3,10.4 5.4,13.6 7.2,11.6 7.2,1.2;7.2,10.4 9.6,13.6 11.4,11.6 11.4,1.4 13,.2
N 11;0,12 1.8,13.6 3,11.6 3,1.4 1.2,.2;3,10.4 6,13.6 8.4,11.2 8.4,1.4 10,.2
O 10.8;5,13.8 1.8,11.6 1,7 1.8,2.4 5,.2 8.4,2.4 9.2,7 8.4,11.6 5,13.8;~5,12.4 5,1.6
P 9.8;2.8,13 2.8,-1.6;0,11.8 3.2,13.8 7.4,13 8.6,10 7.2,7 3,6.4
Q 10.8;5,13.8 1.8,11.6 1,7 1.8,2.4 5,.2 8.4,2.4 9.2,7 8.4,11.6 5,13.8;5,3.4 10,-1.6
R 10.6;2.8,13 2.8,1.4 1,.2;0,11.8 3.2,13.8 7.4,13 8.6,10 7.2,7 3,6.4;5,6.8 8,1.6 9.8,.2
S 9.8;8.6,11.4 6,13.8 2.4,12.6 1.4,10 3,7.8 7,6.4 8.6,4 7,1 3.6,.2 .8,2;~5,13 5,1
T 10;0,12 2.6,13.8 6,12.6 9.4,13.8;4.8,12.8 1.8,9.8 1.2,5.6 2.6,1.6 5.6,.2 8.8,2;~5.8,12.6 5.8,1
U 10.6;0,12.4 2,13.6 2.6,11 2,3 4.4,.4 8,2.4;6.4,13 8,12 8,1.4 9.6,.2
V 10;0,12.4 2,13.8 2.8,11 2.2,3.4 5,.2 8.4,4 8.6,10 6.6,13.8
W 13.6;0,12.4 1.8,13.8 2.4,11 2,3 4.2,.2 6.6,2.4;5,13.2 6.6,11.8 6.6,3 8.6,.2 11.6,4 11.8,10 10,13.8
X 10;.4,13.2 2.4,12.6 7.4,1.2 9.4,.6;9,13.2 7,12 2.6,1.6 .4,.4;~2.4,7 7.6,7
Y 10;0,12.4 1.8,13.8 2.6,11 2.6,8.6 5,6.6 8,8.6;6.6,13.4 8,12 8,3 5.4,-2.4 2,-1.6
Z 9.6;.6,12 3,13.6 8.6,12.8 1.4,1.2 4,1.6 8.6,.4;~2.6,7 7,7
a 8;1,8 3,9.2 5,7.6 5,1.2 6.6,.2;5,5 2.2,4 1,3 1,1.4 2.6,.2 5,1.8
b 7.8;-.2,14.2 1.2,13 1.2,1.4 3.2,.2 5.6,1.6 5.6,6.6 3.6,8.8 1.2,6.8
c 6.6;5.4,7.4 3.6,9 1,7.4 1,1.4 3,.2 5.4,1.6
d 7.8;5.6,6.8 3.2,9 1,7 1,1.4 3.2,.2 5.6,1.6 5.6,8 1.8,13.8
e 6.8;1,4.2 5,6.2 5,7.6 3.2,9 1,7.2 1,1.4 3,.2 5.2,1.6
f 5.2;5,12.8 3.4,14.2 1.6,12.6 1.6,.2;-.4,8.6 4.4,8.6
g 7.8;5.4,7 3.2,9 1,7 1,2.6 3,1.2 5.4,2.6;4,9.2 5.4,7.8 5.4,-1.8 3.4,-3.6 .4,-2.4
h 8.6;-.2,14.2 1.2,13 1.2,1.4 2.6,.2;1.4,6.6 3.8,9.2 5.6,7.6 5.6,1.8 4.2,-1.8
i 4.4;0,9.2 1.4,7.8 1.4,1.4 2.9,.2;.6,12.8 1.8,11.6
j 4.2;0,9.2 1.5,7.8 1.5,-2 -.6,-3.6;.6,12.8 1.8,11.6
k 7.8;-.2,14.2 1.2,13 1.2,1.4 2.6,.2;1.2,5 3.8,8.8 5.4,7.4 1.8,4.6;2.6,5 5.2,1.2 6.8,.2
l 4.4;-.2,14.2 1.2,13 1.2,1.4 2.8,.2
m 13;0,9.2 1.4,7.8 1.4,1.4 2.9,.2;1.6,6.8 4.2,9.2 5.6,7.8 5.6,1.4 7.1,.2;5.8,6.8 8.4,9.2 9.8,7.8 9.8,1.4 11.4,.2
n 8.8;0,9.2 1.4,7.8 1.4,1.4 2.9,.2;1.6,6.8 4.2,9.2 5.6,7.8 5.6,1.4 7.2,.2
o 7.4;3.2,9 1,7.2 1,1.6 3.2,.2 5.4,1.8 5.4,7.4 3.2,9
p 7.8;-.2,9.4 1.4,7.8 1.4,-3.8;1.4,7 3.6,9 5.6,7.2 5.6,1.6 3.6,.2 1.4,1.6
q 7.8;5.4,7 3.2,9 1,7 1,1.6 3.2,.2 5.4,1.8;4,9.2 5.4,7.8 5.4,-3.8
r 6;0,9.2 1.4,7.8 1.4,1.4 2.9,.2;1.6,6.8 4,9.2 5.4,7.8
s 6.8;5.4,7.8 3.4,9.2 1.2,7.8 1.2,5.8 5.2,3.6 5.2,1.6 3,.2 .8,1.6
t 5.4;1.6,12 1.6,1.4 3.2,.2 4.8,1.4;-.2,8.8 4.4,8.8
u 8.8;0,9.2 1.4,7.8 1.4,1.6 3,.2 5.6,2;4.2,9.2 5.6,7.8 5.6,1.4 7.2,.2
v 7.6;0,9.2 1.4,7.8 1.4,1.8 3.4,.2 5.6,2.4 5.6,7 4,9.2
w 11.4;0,9.2 1.4,7.8 1.4,1.8 3.2,.2 5.4,1.8;4,9.2 5.4,7.8 5.4,1.8 7.2,.2 9.4,2.4 9.4,7 7.8,9.2
x 7;0,9 1.4,8.6 4.8,.8 6.2,.4;5.8,8.8 4.2,8 1.6,1.2 0,.2
y 7.6;0,9.2 1.4,7.8 1.4,1.8 3.4,.2 5.6,2.4;4,9.2 5.6,7.8 5.4,-.6 2.2,-3.8
z 6.6;.4,8.4 2,9 5,8.4 1,.8 3,1.2 5.6,.4
& 10;8.6,1 6,3 2.6,10 3.8,13.4 6,12 5,9 1.4,5 1.6,1.4 4,.2 7,2 8.8,6
' 3;1,14 1.8,12
- 5;.2,5 3.6,5
. 3;.6,1.4 1.8,.4`.split('\n').forEach(r => { const [w, ...s] = r.slice(2).split(';'); BL[r[0]] = { w: +w, s: s.map(q => ({ thin: q[0] === '~', p: q.replace('~', '').split(' ').map(z => z.split(',').map(Number)) })) }; });
const blWide = s => { let w = 0; for (const c of s) w += c === ' ' ? 5.4 : (BL[c] || BL['-']).w; return w; };

/* ---------- the page: where everything goes, in points of the 360-high stage ---------- */
// Pure sums, so a test can check that every page fits. btn is the width kept free at the bottom right for the buttons.
const PH = 348, ROMAN = n => { let r = ''; for (const [v, s] of [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { r += s; n -= v; } return r; };
function plan(S, p, SW, btn = 122) {
  const W = Math.min(SW - 16, 780), M = 15, U = W - 2 * M, name = clean(mast(S.teams[p.t] || S.teams[0])), bad = [], G = 13, q = { W, M, U, name, u: Math.min(2.1, (U - 172) / blWide(name)) };
  q.head = fitHead(p.h, U); if (q.head.bad || q.head.z < 3) bad.push('headline too small: ' + p.h); q.hy = 67; let y = q.hy + q.head.l.length * 6 * q.head.z + (q.head.l.length - 1) * 5 + 7; q.deck = wrap(TX, clean(p.d), Math.floor(U / 1.5)); q.dy = y; if (q.deck.length > 2) bad.push('second line too long: ' + p.d); y += q.deck.length * 14 + 3; q.ry = y; q.y0 = y += 7;
  const pw = q.pw = Math.round(U * .3), bw = q.bw = Math.max(108, Math.round(U * .19)), cw = q.cw = Math.floor((U - pw - bw - 3 * G) / 2), end = PH - 11, low = PH - 52, xs = q.xs = [M, M + pw + G, M + pw + cw + 2 * G, M + pw + 2 * cw + 3 * G], fl = i => xs[i] + (i === 3 ? bw : cw) > W - btn ? low : end;
  q.cap = wrap(TX, clean(p.c || ''), pw); q.oth = (p.o || []).map(s => crop(s, pw)); const under = q.cap.length * 10 + 5 + (q.oth.length ? q.oth.length * 10 + 17 : 0); q.ph = Math.min(Math.round(pw * .78), end - y - under); if (q.ph < 80) q.oth = []; if (!q.oth.length) q.ph = Math.min(Math.round(pw * .96), end - y - q.cap.length * 10 - 5);
  let ps = p.b.slice(1).map(clean), ha, hb; q.cut = 0;
  const set = z => ps.flatMap(s => { const l = wrap(TX, '\u0001\u0001 ' + s, cw); return l.map((t, i) => ({ t: t.replace(/^\u0001\u0001 /, ''), ind: i ? 0 : 8, end: i === l.length - 1 })); });
  // the first sentence is set large with a drop cap, and a size smaller when the page is full. It runs over both columns.
  const top = z => { const s = clean(p.b[0] || ''), lw = (2 * cw + G) * 2 / z, dz = z > 3 ? 5 : 4, d = /^[A-Z][a-z ]/.test(s) && wide(TX, s) > lw * 1.3 ? s[0] : '', dw = d ? (adv(HL, d) * dz / 2 + 5) : 0, a = d ? wrap(TX, s.slice(1).trim(), Math.floor(lw - dw * 2 / z)) : wrap(TX, s, Math.floor(lw)); Object.assign(q, { lz: z, ls: z > 3 ? 19 : 15, dc: d, dz, dw, lede: d ? [...a.slice(0, 2), ...(a.length > 2 ? wrap(TX, a.slice(2).join(' '), Math.floor(lw)) : [])] : a }); q.ty = y + q.lede.length * q.ls + 6; ha = end - q.ty; hb = fl(2) - q.ty; };
  const room = st => Math.floor(ha / st) + Math.floor(hb / st), fits = st => L.length <= room(st) && Math.ceil(L.length / 2) <= Math.floor(ha / st) && L.length - Math.floor(ha / st) <= Math.floor(hb / st); let L = set();
  for (; ;) { q.step = 0; for (const [z, st] of [[4, 12], [4, 11], [3, 12], [3, 11], [3, 10]]) { top(z); if (q.lede.length < 5 && fits(st)) { q.step = st; break; } } if (q.step) break; if (ps.length < 2) { q.step = 10; break; } ps = ps.slice(0, -1); q.cut++; L = set(); }
  const ca = Math.floor(ha / q.step), cb = Math.floor(hb / q.step); let n = Math.max(Math.ceil(L.length / 2), L.length - cb); if (n > 1 && n < ca && L[n] && L[n].end && !L[n].ind) n++; if (L[n - 1] && L[n - 1].ind && !L[n - 1].end && n > 1 && L.length - n + 1 <= cb) n--; q.a = L.slice(0, n); q.b = L.slice(n); if (n > ca || q.b.length > cb) bad.push('text runs over'); if (q.cut > 2) bad.push('too much text');
  q.lw = Math.min(2 * cw + G, W - btn - xs[1] - 4); if (q.oth.length && q.lw >= Math.max(...q.oth.map(s => wide(TX, s))) && q.ty + Math.max(q.a.length, q.b.length) * q.step + 62 <= end) { q.low = end - 44; q.ph = Math.min(Math.round(pw * .96), end - y - q.cap.length * 10 - 5); } // room under the columns: the other scores go there and the picture grows
  q.box = p.x ? [clean(p.x[0]).toUpperCase(), ...p.x.slice(1).map(([a, b]) => { b = clean(b); return [crop(a, bw - 17 - wide(TX, b)), b]; })] : null; const by = y + 20 + (q.box ? q.box.length - 1 : 0) * 12; if (q.box && by + 1 > low) bad.push('box too tall'); const zr = Math.min((p.z || []).length - 1, Math.floor((low - by - 30) / 12)); q.z = q.box && zr > 1 ? [clean(p.z[0]).toUpperCase(), ...(p.z[0] === 'Results' ? p.z.slice(1).slice(-zr) : p.z.slice(1, 1 + zr)).map(([a, b]) => { b = clean(b); return [crop(a, bw - 17 - wide(TX, b)), b]; })] : null; q.zy = by + 9; q.bad = bad; return q;
}

/* ---------- drawing ---------- */
const INK = '#2a2018', cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function dots(g, F, s, x, y, z, col = INK, gap = 0) { g.fillStyle = col; for (const c of s) { if (c !== ' ') { const m = F[c] || F['-']; for (let j = 0; j < m.length; j++) { const r = m[j]; for (let i = 0; i < r.length; i++) if (r[i] === '#') { let e = i; while (r[e + 1] === '#') e++; g.fillRect(x + i * z, y + j * z, (e - i + 1) * z, z); i = e; } } } x += (adv(F, c) + 1 + (c === ' ' ? gap : 0)) * z; } return x; }
// One line of a column: words pushed out to both edges, unless that would leave holes.
function justify(g, l, x, y, w) { const t = l.t, n = (t.match(/ /g) || []).length, left = w - l.ind - wide(TX, t); dots(g, TX, t, (x + l.ind) * 2, y * 2, 2, INK, !l.end && n && left / n <= 4 ? left / n : 0); }
function black(name, u) { // the pen: a flat nib held at 42 degrees, pulled along every stroke, then cut to whole dots
  const w = Math.ceil(blWide(name) * u) + 8, c = cv(w, 20 * u + 6), g = c.getContext('2d'), base = 15 * u + 2; g.fillStyle = g.strokeStyle = '#000'; let x = 4; for (const ch of name) { if (ch === ' ') { x += 5.4 * u; continue; } const L = BL[ch] || BL['-']; for (const s of L.s) { const nib = (s.thin ? .75 : 2.75) * u / 2, dx = Math.cos(.73) * nib, dy = -Math.sin(.73) * nib, P = s.p.map(([a, b]) => [x + a * u, base - b * u]); g.lineWidth = s.thin ? 1 : Math.max(.8, u * .42); for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [d, e] = P[i]; g.beginPath(); g.moveTo(a - dx, b - dy); g.lineTo(a + dx, b + dy); g.lineTo(d + dx, e + dy); g.lineTo(d - dx, e - dy); g.closePath(); g.fill(); g.stroke(); } } x += L.w * u; }
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const on = a[i + 3] > 118; a[i] = 42; a[i + 1] = 32; a[i + 2] = 24; a[i + 3] = on ? 255 : 0; } g.putImageData(d, 0, 0); return { c, base };
}
const lcg = s => { s = s % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
function sheet(W, H, seed) { // yellowed paper with worn edges, drawn at one dot per point
  const c = cv(W, H), g = c.getContext('2d'), d = g.createImageData(W, H), a = d.data, r = lcg(seed), rag = n => { const o = []; let v = 1, k = 0; for (let i = 0; i < n; i++) { if (r() < .22) v = Math.max(0, Math.min(3, v + (r() < .5 ? -1 : 1))); if (!k && r() < .006) k = 6; o.push(v + (k ? Math.min(k, 7 - k) : 0)); if (k) k--; } return o; }, eT = rag(W), eB = rag(W), eL = rag(H), eR = rag(H), st = Array.from({ length: 6 }, () => [r() * W, r() * H, 40 + r() * 90, 5 + r() * 9]);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const e = Math.min(x - eL[y], W - 1 - x - eR[y], y - eT[x], H - 1 - y - eB[x]); if (e < 0) continue; let k = (r() - .5) * 11 - (e < 2 ? 46 : 0) - Math.max(0, 20 - e) * 1.7; for (const [sx, sy, sr, sv] of st) { const q = ((x - sx) ** 2 + (y - sy) ** 2) / (sr * sr); if (q < 1) k -= sv * (1 - q); } if (r() < .004) k -= 24; a[i] = 232 + k; a[i + 1] = 216 + k * 1.08; a[i + 2] = 176 + k * 1.3; a[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
}
const KIT = t => { const A = root.Art; return A.kitOf(t, true); };
// The picture, painted in colour first and then turned into newsprint.
function scene(g, w, h, S, p, im, r) {
  const A = root.Art, T = S.teams, t = T[p.t] || T[S.me], o = T[p.o] || T.find(z => z !== t), home = KIT(t), away = A.kitOf(o, false), R = (k, x, y, a, b) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }, man = (fr, x, y, z, k, flip) => { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(z, z); A.man(g, fr, 0, 0, k, flip, '#f2f2f2'); g.restore(); }, gy = Math.round(h * .56), u = h / 200;
  home.s = p.t % 4; away.s = (p.o || 1) % 4; g.imageSmoothingEnabled = false;
  const stand = (to, dim) => { R('#4a4a4a', 0, 0, w, to); const n = 13 * u; for (let y = -4, j = 0; y < to; y += n * 1.15, j++) for (let x = j % 2 ? -n * .6 : 0; x < w; x += n * 1.06) { const v = 70 + r() * 90 - dim, s = 120 + r() * 70 - dim; if (r() < .07) continue; R(`rgb(${v},${v},${v})`, x, y + n * .5, n * .95, n * .62); R(`rgb(${s},${s},${s})`, x + n * .24, y + n * .06, n * .5, n * .5); if (r() < .18) R(`rgb(${s},${s},${s})`, x + n * .9, y - n * .1, n * .16, n * .6); } R('#d8d8d8', 0, to, w, 3 * u); R('#5c5c5c', 0, to + 3 * u, w, 9 * u); };
  const grass = y => { R('#9d9d9d', 0, y, w, h - y); for (let i = 0; i < w * .8; i++) R(r() < .5 ? '#8c8c8c' : '#adadad', r() * w, y + r() * (h - y), 3 * u, 1.5 * u); }, line = y => R('#ececec', 0, y, w, 3 * u), side = (x, z) => { for (const [i, q] of ['st', 'cheer', 'st'].entries()) man(q, x + i * 26 * u, gy + 22 * u, z, home, i % 2); }, face = (m, x, y, z) => { if (!m) return; x = Math.round(x); y = Math.round(y); const a = Math.round(28 * z), b = Math.round(33 * z), e = Math.max(2, Math.round(z * .55)), c = cv(a, b), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(m, 0, 0, a, b); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ededed'; q.fillRect(0, 0, a, b); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]]) g.drawImage(c, x + i * e, y + j * e); g.drawImage(m, x, y, a, b); }; // with a pale edge, to stand out from what is behind
  const cup = (x, y, H) => { if (im.cup) { const k = H / im.cup.height; g.drawImage(im.cup, x - im.cup.width * k / 2, y - H, im.cup.width * k, H); return; } const z = H / 60; g.strokeStyle = '#d2d2d2'; g.lineWidth = 2.6 * z; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(x + e * 16 * z, y - 47 * z, 7 * z, 9 * z, 0, 0, 7); g.stroke(); }
    // a turned silver cup, light from the left
    for (let j = 0; j < 47; j++) { const q = j < 25 ? 17 - 11 * (j / 25) ** 2.6 + (j < 2 ? 1.5 : 0) : j < 29 ? 3 : j < 32 ? 5 : j < 39 ? 2.6 : 2.6 + (j - 38) * 1.1; for (let i = -Math.round(q); i <= q; i++) { const a = i / (q + .5), l = 176 + 78 * Math.cos((a + .42) * 2.1) - (a > .72 ? 46 : 0) + (a > -.5 && a < -.34 ? 40 : 0) - (j === 2 ? 60 : 0), v = Math.max(50, Math.min(255, l)); R(`rgb(${v},${v},${v})`, x + (i - .5) * z, y - H + j * z, z + 1, z + 1); } } R('#1f1f1f', x - 15 * z, y - 13 * z, 30 * z, 13 * z); R('#4a4a4a', x - 15 * z, y - 13 * z, 30 * z, 1.5 * z); R('#dcdcdc', x - 9 * z, y - 9 * z, 18 * z, 5 * z); if (p.n && A.BL[p.n]) A.bowlDraw(g, p.n, x - 10.5 * z * .9, y - H + z * 4, z * .9); };
  if (p.k === 'coach' || p.k === 'star') {
    if (p.up) { R('#b9b9b9', 0, 0, w, h); for (let x = 0; x < w; x += 34 * u) R('#a9a9a9', x, 0, 16 * u, h); R('#6b6b6b', 0, h * .86, w, h * .14); } else { stand(h * .7, 18); R('#8a8a8a', 0, h * .7 + 12 * u, w, h); }
    const z = h * .92 / 33; face(im.f0, (w - 28 * z) / 2 - (p.cup ? w * .17 : 0), h - 33 * z, z); if (p.k === 'coach' && p.cup) cup(w * .78, h * .95, h * .56); if (p.k === 'star') { if (p.cup) cup(w * .77, h * .95, h * .62); else if (w > h * 1.1) man('cheer', w * .86, h * .95, 5 * u, home); } if (p.up) { R('#3a3a3a', w * .5 - 58 * u, h * .84, 116 * u, h * .2); R('#d9d9d9', w * .5 - 58 * u, h * .84, 116 * u, 3 * u); for (const q of [-16, 0, 16]) { R('#f0f0f0', w * .5 + q * u - 2.5 * u, h * .74, 5 * u, h * .11); R('#f0f0f0', w * .5 + q * u - 6 * u, h * .67, 12 * u, 15 * u); R('#4a4a4a', w * .5 + q * u - 4 * u, h * .68, 8 * u, 11 * u); R('#8c8c8c', w * .5 + q * u - 3 * u, h * .69, 2 * u, 7 * u); } }
  } else if (p.k === 'faces') { R('#6e6e6e', 0, 0, w, h); for (let x = 0; x < w; x += 22 * u) R('#5e5e5e', x, 0, 10 * u, h); const n = (p.ids || []).length, z = Math.min(h * .82 / 33, w / n / 25), s = crop(nm(t).toUpperCase(), 130, HL), hz = Math.min(3 * u, w * .8 / wide(HL, s)), hw = wide(HL, s) * hz; R('#efefef', (w - hw) / 2 - 9 * u, h * .06, hw + 18 * u, 12 * hz + 14 * u); R('#cfcfcf', (w - hw) / 2 - 9 * u, h * .06 + 12 * hz + 11 * u, hw + 18 * u, 3 * u); dots(g, HL, s, (w - hw) / 2, h * .06 + 7 * u, hz, '#262626'); for (let i = 0; i < n; i++) face(im['f' + i], w * (i + .5) / n - 14 * z, h - 33 * z + 4 * z, z); R('#4a4a4a', 0, h * .88, w, h * .12); R('#e6e6e6', 0, h * .88, w, 3 * u); for (let i = 0; i < n; i++) R('#f6f6f6', w * (i + .5) / n - 13 * u, h * .92, 26 * u, 7 * u); }
  else if (p.k === 'shirt') { R('#8f8f8f', 0, 0, w, h); for (let x = 0; x < w; x += 40 * u) R('#7f7f7f', x, 0, 2 * u, h); const c = w / 2, dk = '#2f2f2f', q = u * 1.12; R('#f4f4f4', c - 78 * q, 14 * u, 156 * q, h - 28 * u); R('#c9c9c9', c - 72 * q, 20 * u, 144 * q, h - 40 * u); R(dk, c - 40 * q, 34 * u, 80 * q, 136 * u); R(dk, c - 62 * q, 36 * u, 124 * q, 24 * u); R(dk, c - 66 * q, 46 * u, 132 * q, 24 * u); for (const e of [-1, 1]) R('#ececec', c + (e < 0 ? -66 : 46) * q, 66 * u, 20 * q, 4 * u); R('#c9c9c9', c - 12 * q, 34 * u, 24 * q, 8 * u); const s = String(p.no), z = 5.4 * u; dots(g, HL, s, c - wide(HL, s) * z / 2, 82 * u, z, '#f4f4f4'); }
  else if (p.k === 'cup') { stand(gy, 26); grass(gy + 12 * u); line(h * .93); const z = 5.6 * u; man('cheer', w * .1, h * .8, z * .8, home, 1); man('cheer', w * .9, h * .8, z * .8, home); man('hop', w * .25, h * .93, z, home); man('cheer', w * .75, h * .93, z, home, 1); cup(w / 2, h * .9, h * .72); }
  else if (p.k === 'low') { stand(gy, 50); grass(gy + 12 * u); line(h * .72); man('st', w * .84, h * .7, 3.6 * u, away, 1); man('cheer', w * .72, h * .68, 3.4 * u, away); man('kneel', w * .4, h * .92, 8 * u, home); }
  else if (p.k === 'win') { stand(gy, 26); grass(gy + 12 * u); line(h * .94); man('st', w * .92, h * .74, 3.6 * u, home, 1); man('cheer', w * .08, h * .76, 3.8 * u, home); man('cheer', w * .26, h * .88, 5.6 * u, home, 1); man('cheer', w * .77, h * .88, 5.6 * u, home); man('hop', w * .51, h * .92, 8 * u, home); }
  else { // a play: the player in front, a man from the other side behind
    stand(gy, 26); grass(gy + 12 * u); line(h * .8); const z = 8.2 * u, y = h * .94; if (p.k === 'throw') { man('blk', w * .8, y - 14 * u, 6.2 * u, home); man('blk', w * .97, y - 16 * u, 6 * u, away, 1); man('thr', w * .38, y, z, home); g.save(); g.translate(w * .67, h * .2); g.rotate(-.35); R('#3a3a3a', -11 * u, -5 * u, 22 * u, 10 * u); R('#3a3a3a', -15 * u, -2.5 * u, 30 * u, 5 * u); R('#f2f2f2', -5 * u, -1 * u, 10 * u, 2 * u); g.restore(); }
    else if (p.k === 'catch') { man('r1', w * .24, y - 12 * u, 6.4 * u, away); man('b1', w * .6, y, z, home); } else if (p.k === 'kick') { man('kneel', w * .62, y - 6 * u, 5.8 * u, home, 1); man('k3', w * .4, y, z, home); } else if (p.k === 'hit') { man('tkl', w * .42, y, 7 * u, home); man('b2', w * .66, y - 2 * u, z * .92, away); } else { man('dv', w * .22, y, 6.2 * u, away); man('b0', w * .6, y, z, home); man('blk', w * .9, y - 16 * u, 5.4 * u, home); }
  }
}
// Newsprint: grey values become ink dots on a slanted screen, with grain.
function halftone(c, r) {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, f = 6.283 / 5.2, S1 = [], S2 = []; for (let i = 0; i < w + h; i++) { S1[i] = Math.cos(i * f * .7071); S2[i] = Math.cos((i - h) * f * .7071); }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { let l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255; const vx = x / w - .5, vy = y / h - .5; l = (l - .5) * 1.18 + .53 - (vx * vx + vy * vy) * .34 + (r() - .5) * .13; const q = .5 + (S1[x + y] + S2[x - y + h]) * .23, k = Math.max(0, Math.min(1, (l - q) * 2.3 + .5)) * .62 + Math.max(0, Math.min(1, l)) * .38; a[i] = 38 + 190 * k; a[i + 1] = 30 + 181 * k; a[i + 2] = 24 + 146 * k; a[i + 3] = 255; }
  g.putImageData(d, 0, 0);
}
const load = u => new Promise(ok => { if (!u) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
// Draws a page and calls ready(canvas) when the picture is in it, too. The canvas has two dots per point.
function draw(S, p, SW, btn, ready) {
  const q = plan(S, p, SW, btn), { W, M, U } = q, c = cv(W * 2, PH * 2), g = c.getContext('2d'), sd = hash(p.y, p.r, p.k, p.t), r = lcg(sd), R = (x, y, w, h, k = INK) => { g.fillStyle = k; g.fillRect(Math.round(x * 2), Math.round(y * 2), Math.round(w * 2), Math.round(h * 2)); }, tx = (s, x, y, z = 2, k = INK) => dots(g, TX, s, Math.round(x * 2), Math.round(y * 2), z, k), mid = (s, x, y, z = 2) => tx(s, x - wide(TX, s) * z / 4, y, z), t = S.teams[p.t] || S.teams[0];
  g.imageSmoothingEnabled = false; g.drawImage(sheet(W, PH, sd), 0, 0, W * 2, PH * 2);
  // the folds: a soft shadow on one side of a pale crease
  const fx = Math.round(W * .5), fy = Math.round(PH * .53), fold = () => { for (let i = 0; i < 9; i++) { R(fx - 1 - i, 2, 1, PH - 4, `rgba(80,52,18,${.012 * (9 - i)})`); R(fx + 1 + i, 2, 1, PH - 4, `rgba(255,246,214,${.016 * (9 - i)})`); R(2, fy - 1 - i, W - 4, 1, `rgba(80,52,18,${.012 * (9 - i)})`); R(2, fy + 1 + i, W - 4, 1, `rgba(255,246,214,${.016 * (9 - i)})`); } R(fx, 2, 1, PH - 4, '#8a6c3c40'); R(2, fy, W - 4, 1, '#8a6c3c40'); }; fold();
  // the masthead, with an ear on each side
  const b = black(q.name, q.u), bx = Math.round((W - b.c.width) / 2); g.drawImage(b.c, bx * 2, Math.round((39 - 3 * Math.min(1, q.u / 2) - b.base) * 2), b.c.width * 2, b.c.height * 2);
  for (const [x, a, z] of [[M, 'WEATHER', p.e || 'Fair'], [W - M - 74, 'FINAL', 'Five cents']]) { R(x, 13, 74, .5); R(x, 38, 74, .5); R(x, 13, .5, 25); R(x + 73.5, 13, .5, 25); mid(a, x + 37, 17); mid(z, x + 37, 27); }
  R(M, 45, U, 1.5); R(M, 48, U, .5); tx(`VOL. ${ROMAN(p.y)}, NO. ${p.r + 1}`, M + 2, 52); mid(clean(`Year ${p.y} - ${p.w}`).toUpperCase(), W / 2, 52); const ed = 'SPORTS EDITION'; tx(ed, W - M - 2 - wide(TX, ed), 52); R(M, 62, U, .5);
  // headline and the line under it
  q.head.l.forEach((l, i) => dots(g, HL, l, Math.round(W - wide(HL, l) * q.head.z / 2), (q.hy + i * (6 * q.head.z + 5)) * 2, q.head.z)); q.deck.forEach((l, i) => mid(l, W / 2, q.dy + i * 14, 3));
  R(M, q.ry, U / 2 - 9, .5); R(W / 2 + 9, q.ry, U / 2 - 9, .5); for (const [i, k] of [[-5, 1], [0, 2], [5, 1]]) for (let j = -k; j <= k; j++) R(W / 2 + i - (k - Math.abs(j)) / 2 - .5, q.ry + j / 2 - .25, k - Math.abs(j) + 1, .5);
  // columns
  const [x0, x1, x2, x3] = q.xs, y0 = q.y0; q.lede.forEach((l, i) => tx(l, x1 + (i < 2 ? q.dw : 0), y0 + i * q.ls, q.lz)); if (q.dc) dots(g, HL, q.dc, x1 * 2, y0 * 2, q.dz); q.a.forEach((l, i) => justify(g, l, x1, q.ty + i * q.step, q.cw)); q.b.forEach((l, i) => justify(g, l, x2, q.ty + i * q.step, q.cw)); for (const x of [x1 - 7, x3 - 7]) R(x, y0, .5, (x === x1 - 7 ? PH - 11 : PH - 56) - y0, '#2a201890'); if (q.b.length) R(x2 - 7, q.ty, .5, Math.max(q.a.length, q.b.length) * q.step - 2, '#2a201890');
  const ty = q.ty + Math.max(q.a.length, q.b.length) * q.step + 4; if (PH - 58 - ty > 6) { R(x1 + 2 * q.cw / 2 - 20, ty, 24, .5); R(x1 + q.cw + 9, ty, 24, .5); for (let j = -2; j <= 2; j++) R(x1 + q.cw + 6.5 - (2 - Math.abs(j)) / 2 - .25, ty + j / 2, 2 - Math.abs(j) + .5, .5); }
  for (const [B, y] of [[q.box, y0], [q.z, q.zy]]) if (B) { const h = 20 + (B.length - 1) * 12; R(x3, y, q.bw, 1); R(x3, y + h, q.bw, 1); R(x3, y, .5, h); R(x3 + q.bw - .5, y, .5, h); mid(B[0], x3 + q.bw / 2, y + 5); R(x3 + 5, y + 15, q.bw - 10, .5); B.slice(1).forEach(([l, v], i) => { tx(l, x3 + 6, y + 19 + i * 12); tx(v, x3 + q.bw - 6 - wide(TX, v), y + 19 + i * 12); }); }
  // picture, caption, other scores
  R(x0, y0, q.pw, q.ph, '#6f624c'); q.cap.forEach((l, i) => tx(l, x0, y0 + q.ph + 4 + i * 10)); if (q.low) { const m = x1 + q.lw / 2; R(x1, q.low, q.lw, .5); mid('OTHER SCORES', m, q.low + 5); q.oth.forEach((s, i) => mid(s, m, q.low + 16 + i * 10)); } else if (q.oth.length) { const y = y0 + q.ph + 6 + q.cap.length * 10; R(x0, y, q.pw, .5); tx('OTHER SCORES', x0, y + 4); q.oth.forEach((s, i) => tx(s, x0, y + 14 + i * 10)); }
  // where the folds cross the ink a little of it has flaked off
  g.fillStyle = '#e2d1a4'; for (let i = 0; i < 260; i++) { const v = r() < .4; g.fillRect((v ? fx + (r() - .5) * 3 : r() * W) * 2, (v ? r() * PH : fy + (r() - .5) * 3) * 2, 1 + r() * 2, 1); }
  const A = root.Art, P = p.p || {}, ids = P.k === 'faces' ? P.ids : P.k === 'star' ? [P.id] : []; Promise.all([P.cup && A.cup ? load((() => { try { return A.cup(P.cup, 'gold', 96); } catch { return ''; } })()) : null, ...(P.k === 'coach' ? [load(A.hc(S.look, '#1a1a1a', t.a, P.up ? 1 : undefined, t.a, t.b))] : ids.map(i => load(A.face(i, t.a, t.b))))]).then(([cup, ...f]) => { const im = { cup }; f.forEach((x, i) => im['f' + i] = x); const s = cv(q.pw * 2 - 2, q.ph * 2 - 2); scene(s.getContext('2d', { willReadFrequently: true }), s.width, s.height, S, P, im, lcg(sd + 7)); halftone(s, r); R(x0, y0, q.pw, q.ph); g.drawImage(s, Math.round(x0 * 2) + 1, Math.round(y0 * 2) + 1); g.save(); g.beginPath(); g.rect(x0 * 2, y0 * 2, q.pw * 2, q.ph * 2); g.clip(); fold(); fold(); g.restore(); }).catch(e => { api.err = e; }).then(() => ready && ready(c)); return c;
}
const words = (S, p) => [mast(S.teams[p.t] || S.teams[0]), `Year ${p.y}, ${p.w}`, p.h, p.d, ...p.b, p.c].filter(Boolean).join('. ').replace(/\.\./g, '.');
const api = { note, next, done, plan, draw, words, mast, all, fitHead, KIND, H, KEEP, PH, TX, HL, BL, err: null };
if (typeof module !== 'undefined') module.exports = api; else root.Paper = api;
})(typeof self !== 'undefined' ? self : this);
