import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.169: 태깅구르(945) 더블 조정.
 * 종전 코치는 베껴그리기/안다리걸기/유턴/더스트슈트 같은 어중간한 공격 세트를 줬고, 유전기 막말내뱉기는 배울 수도 없었다.
 * 베껴그리기는 로그도 없이 특성만 바꿨고(PPX 모듈), AI는 동료 게을킹이 있든 없든 아무 대상에게나 썼다.
 * 이제 ① 베껴그리기 서포트형(게을킹·레지기가스 동료) ② 짓궂은마음 도발·앵콜 유틸형 중 하나를 고르고,
 * 막말내뱉기는 하락 후 실제로 교체되며, 짓궂은마음 변화기는 악 타입에게 통하지 않는다(본가 규칙). */
const root = process.cwd();
let seed = 7;
const seededMath = Object.create(Math);
seededMath.random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const element = () => ({
  innerHTML: '', textContent: '', hidden: false, style: {}, value: {}, dataset: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, appendChild() {}, remove() {}, select() {}, click() {},
});
const document = {
  getElementById: element, querySelectorAll: () => [], querySelector: () => null,
  addEventListener() {}, createElement: element,
  body: { appendChild() {}, removeChild() {} },
};
const context = vm.createContext({
  console, Math: seededMath, Date, setTimeout() {}, clearTimeout() {},
  performance: { now: () => 0 },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  alert() {}, confirm: () => true, navigator: {}, Blob, URL, structuredClone,
  document, window: { scrollY: 0, scrollTo() {}, addEventListener() {}, matchMedia: () => ({ matches: false }) },
});
for (const file of [
  'effect-db.js', 'pokemon-weights.js', 'ppx.js', 'security-helpers.js',
  'move-info.js', 'battle-log.js', 'battle-ai.js', 'official-env-learnsets.js',
  'battle-damage.js', 'official-meta.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/js', file), 'utf8'), context, { filename: file });
}
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), 'test harness must intercept browser bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,resetVolatile,doodleValue,isSheerForceBoostedMove,ITM,DEX,MV,LEARN,EGG,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;


function setup(ids, seedValue = 7, level = 50, gen = 1) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === gen);
  club.counsel = 0;
  club.players = [];
  const players = ids.map(id => {
    const p = E.makePlayer(E.toSpec(E.DEX.get(id), club.generation), club, level);
    club.players.push(p);
    E.ensureAbility(p);
    return p;
  });
  club.counsel = 1;
  return { save, club, players };
}
function lock(p, names) {
  p.learned = [...new Set([...(p.learned || []), ...names])];
  p.moves = [...names];
  p.lockedMoves = [...names];
}
function player(id, dex, name, moves, stats, types, ability, item) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], learned: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41, hpNow: stats[0], inj: 0, items: [],
    ...(item ? { item } : {}),
  };
}
/* 리그의 다른 구단 선수를 지정한 종·타입·기술로 채운다(상대 분석 입력 고정). */
function setLeague(save, club, specs) {
  save.clubs.filter(c => c !== club).forEach((c, ci) => {
    c.players = specs.map(([dex, types, moves], i) => player(`foe-${ci}-${i}`, dex, '상대' + i, moves, [150, 120, 100, 120, 110, 90], types, '트레이스'));
  });
}
function coach(ids, seedValue, specs) {
  const env = setup(ids, seedValue);
  if (specs) setLeague(env.save, env.club, specs);
  E.coachClub(env.club, true, true);
  return env;
}


const mv = p => p.moves.join('/');

function battle(seedValue, homePlayers, awayPlayers) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = homePlayers.map((p, i) => ({ ...p, idx: i }));
  away.players = awayPlayers.map((p, i) => ({ ...p, idx: i }));
  return E.battle(home, away);
}

const LEAGUE_BASE = [945, 376, 143, 130, 445, 94];
const GST = [138, 115, 85, 100, 92, 130];
const GRAF = (moves, item = '기합의띠', ab = '짓궂은마음') => player('gf', 945, '태깅구르', moves, GST, ['독'], ab, item);
const SLAK = player('sk', 289, '게을킹', ['기가임팩트', '지진', '방어', '깨물어부수기'], [225, 180, 120, 115, 85, 120], ['노말'], '게으름');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const SNORF = player('f9', 143, '잠만보', ['누르기', '깨물어부수기', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const GYAR = player('f2', 130, '갸라도스', ['폭포오르기', '용의춤', '방어', '깨물어부수기'], [170, 145, 99, 80, 120, 101], ['물', '비행'], '위협');
const KANGA = player('f3', 115, '캥카', ['이판사판태클', '인파이트', '방어', '깨물어부수기'], [180, 145, 100, 60, 100, 110], ['노말'], '배짱');
const AZUM = player('f4', 184, '마릴리', ['아쿠아제트', '치근거리기', '방어', '배북'], [175, 70, 100, 80, 100, 70], ['물', '페어리'], '순수한힘');
const TTAR = player('f5', 248, '마기라스', ['스톤에지', '깨물어부수기', '방어', '용의춤'], [175, 154, 130, 115, 120, 81], ['바위', '악'], '모래날림');
const S1 = ['베껴그리기', '막말내뱉기', '도발', '탁쳐서떨구기'], S2 = ['도발', '앵콜', '막말내뱉기', '탁쳐서떨구기'];
const lines = r => r.log.filter(l => !l.startsWith('🎙') && !l.startsWith('📊'));
const turn = (r, n) => { const L = lines(r), a = L.indexOf(`— ${n}턴 —`), b = L.indexOf(`— ${n + 1}턴 —`); return a < 0 ? [] : L.slice(a + 1, b < 0 ? undefined : b); };

test('태깅구르 더블 기술은 모두 배울 수 있고(막말내뱉기·크로스포이즌 유전기), 표준 특성은 짓궂은마음', () => {
  const { players: [g] } = setup([945]);
  for (const n of ['베껴그리기', '막말내뱉기', '크로스포이즌', '도발', '앵콜', '탁쳐서떨구기', '독찌르기', '분노의앞니'])
    assert.ok(E.moveAccessFor(g, n).ok, n);
  assert.equal(E.roleSetAbility(g)?.ab, '짓궂은마음');
});

test('게을킹·레지기가스 동료가 있으면 베껴그리기 서포트형 — 베껴그리기·막말내뱉기·도발·공격기, 짓궂은마음 + 기합의띠', () => {
  for (const mate of [289, 486]) for (let s = 1; s <= 6; s++) {
    const e = setup([945, mate, 376, 143, 130, 445], s);
    E.coachBrief(e.club, e.save.season);
    const g = e.players[0];
    assert.equal(g.coachSet?.id, 'doodle_support', `${mate} 시드 ${s}: ${mv(g)}`);
    for (const n of ['베껴그리기', '막말내뱉기', '도발']) assert.ok(g.moves.includes(n), `${mate} 시드 ${s}: ${mv(g)}`);
    assert.ok(g.moves.some(n => E.MV[n].c !== 'x'), `공격기 한 칸 — ${mate} 시드 ${s}: ${mv(g)}`);
    assert.equal(g.ability, '짓궂은마음');
    assert.equal(g.item, '기합의띠', `${mate} 시드 ${s}`);
  }
});

test('족쇄 특성 동료가 없으면 짓궂은마음 도발·앵콜 유틸형 — 도발·앵콜·막말내뱉기 + 공격기', () => {
  for (let s = 1; s <= 6; s++) {
    const e = setup(LEAGUE_BASE, s);
    E.coachBrief(e.club, e.save.season);
    const g = e.players[0];
    assert.equal(g.coachSet?.id, 'prankster_util', `시드 ${s}: ${mv(g)}`);
    for (const n of ['도발', '앵콜', '막말내뱉기']) assert.ok(g.moves.includes(n), `시드 ${s}: ${mv(g)}`);
    assert.ok(!g.moves.includes('유턴') && !g.moves.includes('더스트슈트'), `시드 ${s}: ${mv(g)}`);
    assert.equal(g.ability, '짓궂은마음');
    assert.ok(['기합의띠', '은밀망토'].includes(g.item), `시드 ${s}: ${g.item}`);
  }
});

test('베껴그리기: 게을킹 동료와 함께 상대 특성을 얻고 로그가 남으며, 게을킹은 다음 턴 게으름을 피우지 않는다', () => {
  for (const [foe, ab] of [[AZUM, '순수한힘'], [GYAR, '위협']]) for (let s = 1; s <= 4; s++) {
    const r = battle(s, [GRAF(S1), SLAK, META, SNORF], [foe, KANGA, SNORF]);
    const t1 = turn(r, 1).join('\n');
    assert.ok(t1.includes('태깅구르의 베껴그리기!'), `시드 ${s}: ${t1}`);
    assert.ok(t1.includes(`태깅구르와 게을킹의 특성이 ${ab}(으)로 바뀌었다!`), `시드 ${s}: ${t1}`);
    assert.ok(!t1.includes('게을킹 교체!'), `베껴그리기 예정 턴에 게을킹이 빠지면 안 된다 — 시드 ${s}`);
    const t2 = turn(r, 2).join('\n');
    assert.ok(!t2.includes('게을킹은(는) 게으름을 피우고 있다'), `시드 ${s}: ${t2}`);
  }
});

test('베껴그리기 AI: 족쇄 동료가 있으면 높은 가치, 이득이 없으면 쓰지 않는다 / 교체하면 원래 특성으로 돌아온다', () => {
  const env = { turn: 1, side: [{}, {}], teams: [[], []] };
  const g = { ...GRAF(S1), s: 0, st: {} }, sk = { ...SLAK, s: 0, st: {} }, mt = { ...META, s: 0, st: {} };
  const az = { ...AZUM, s: 1, st: {} }, sn = { ...SNORF, s: 1, st: {} };
  const withSlak = E.doodleValue(g, sk, [az, sn], env);
  assert.ok(withSlak && withSlak.target === az && withSlak.score >= 100, JSON.stringify(withSlak && withSlak.score));
  assert.equal(E.doodleValue(g, mt, [sn, { ...KANGA, s: 1, st: {} }], env), null, '두꺼운지방·배짱은 베낄 이유가 없다');
  const u = { ...g, ability: '위협', _abBase: '짓궂은마음' };
  E.resetVolatile(u);
  assert.equal(u.ability, '짓궂은마음');
  assert.equal(u._abBase, null);
});

test('짓궂은마음 유틸: 랭크업 상대를 선공 도발로 묶고, 살아남으면 다음 턴 막말내뱉기로 공격·특공을 내리며 실제로 교체된다', () => {
  let taunted = 0, survived = 0, parted = 0;
  /* 0.67.215: 동료(메타그로스)의 헛방어가 줄어 상대 둘이 태깅구르를 함께 노리는 판이 늘었다 — 살아남는 판을 확보하려고 시드를 24개로 늘린다. */
  for (let s = 1; s <= 24; s++) {
    const r = battle(s, [GRAF(S2), META, SNORF, SLAK], [GYAR, KANGA, SNORF]);
    const t1 = turn(r, 1).join('\n'), t2 = turn(r, 2).join('\n');
    if (/태깅구르의 도발!\n갸라도스는 도발을 받았다/.test(t1)) taunted++;
    if (t1.includes('태깅구르 전투불능')) continue;
    survived++;
    /* 짓궂은마음 막말내뱉기는 +1 선공: 그 턴 상대 공격보다 먼저 하락 후 교체 */
    if (/(^|\n)태깅구르의 막말내뱉기!\n갸라도스의 공격이 떨어졌다!\n갸라도스의 특공이 떨어졌다!\n태깅구르는 막말내뱉기 후 물러났다! \S+ 전장에 나왔다\./.test(t2)) parted++;
  }
  assert.ok(taunted >= 21, `도발 ${taunted}/24`);
  assert.ok(survived >= 2 && parted === survived, `막말내뱉기 교체 ${parted}/${survived}`);
});

test('짓궂은마음 변화기는 악 타입에게 통하지 않는다 — AI는 악 타입이 아닌 상대를 노리고, 억지로 쓰면 실패한다', () => {
  for (let s = 1; s <= 4; s++) {
    const r = battle(s, [GRAF(S2), META, SNORF], [TTAR, GYAR, SNORF]);
    const L = lines(r).slice(0, 40).join('\n');
    assert.ok(!/마기라스는 도발을 받았다|마기라스에게는 효과가 없는 것 같다/.test(L), `시드 ${s}: ${L}`);
  }
  /* 상대가 모두 악 타입이면 짓궂은마음 도발은 후보에서 빠지고, 강제로 쓰게 되어도 실패한다. */
  for (let s = 1; s <= 3; s++) {
    const dark = { ...TTAR, id: 'd2', name: '마기라스2' };
    const r = battle(s, [GRAF(['도발', '탁쳐서떨구기']), META], [TTAR, dark]);
    const L = lines(r).join('\n');
    assert.ok(!/마기라스2?는 도발을 받았다/.test(L), `시드 ${s}: ${L.slice(0, 600)}`);
  }
});
