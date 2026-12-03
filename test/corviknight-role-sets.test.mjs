import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.167: 역할 세트(ROLE_SETS) — 아머까오(823) 더블 실전 세트.
 * 종전 코치는 리플렉터·도발·아이언헤드·유턴, 순풍·방어·아이언헤드·회전부리처럼 회복기도 랭크업도 없는 구성만 줬다
 * (본가 유전기 날개쉬기가 기술표에 없었다). 이제 팀·리그에 맞춰
 *   ① 벌크업·순풍 하이브리드형  ② 철벽·바디프레스 요새형  ③ 유턴·탈출버튼 쿠션형 중 하나를 고르고 특성은 미러아머.
 * 함께 고친 전투 규칙: 능력 상승기의 랭크당 가치(setupStatWeight), 순풍 세터의 유턴(에이스 교체), 미러아머 반사 로그,
 * 팀 순풍 담당 선정에서 순풍 서포터 종 우대(TW_SETTER_PREF). */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,setupStatWeight,TW_SETTER_PREF,DEX,MV,LEARN,EGG,battle};'),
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
const DEFAULT = [823, 445, 149, 376, 130, 94];
const GARCH = [445, ['드래곤', '땅'], ['드래곤클로', '지진', '칼춤', '방어']];
const TTAR = [248, ['바위', '악'], ['스톤에지', '깨물어부수기', '방어', '지진']];
const GENG = [94, ['고스트', '독'], ['섀도볼', '오물폭탄', '방어', '명상']];
const HATT = [858, ['에스퍼', '페어리'], ['매지컬샤인', '사이코키네시스', '트릭룸', '방어']];
const four = x => [x, x, x, x];
const SETS = ['bulk_tailwind', 'press_fortress', 'eject_pivot'];
const SET_MOVES = {
  bulk_tailwind: ['벌크업', '날개쉬기'],
  press_fortress: ['철벽', '바디프레스', '날개쉬기'],
  eject_pivot: ['유턴', '순풍'],
};
function brief(team, s, specs, mod) {
  const env = setup(team, s);
  if (specs) setLeague(env.save, env.club, specs);
  if (mod) mod(env.players);
  E.coachBrief(env.club, env.save.season);
  return env;
}

test('아머까오는 세 세트의 기술을 모두 합법적으로 배운다(날개쉬기는 파라꼬 계열 유전기)', () => {
  const { players: [c] } = setup([823, 445], 1);
  for (const n of ['벌크업', '순풍', '날개쉬기', '브레이브버드', '아이언헤드', '철벽', '바디프레스', '방어', '도발', '유턴']) {
    assert.ok(E.moveAccessFor(c, n).ok, `아머까오가 ${n}를 배우지 못한다`);
  }
  assert.ok((E.EGG.get(823) || []).includes('날개쉬기'));
  assert.ok((E.EGG.get(821) || []).includes('날개쉬기'));
  assert.equal(E.ROLE_SETS[823].map(s => s.id).join(','), SETS.join(','));
});

test('기본 리그에서 아머까오는 항상 세 세트 중 하나를 통째로 받고, 특성은 미러아머다', () => {
  const seen = new Set();
  for (let s = 1; s <= 12; s++) {
    const { players: [c] } = brief(DEFAULT, s);
    const id = c.coachSet?.id;
    assert.ok(SETS.includes(id), `시드 ${s}: ${mv(c)}`);
    seen.add(id);
    for (const n of SET_MOVES[id]) assert.ok(c.moves.includes(n), `시드 ${s} ${id}: ${mv(c)}`);
    for (const n of ['리플렉터', '회전부리']) assert.ok(!c.moves.includes(n), `시드 ${s}: ${mv(c)}`);
    assert.equal(c.moves.length, 4);
    assert.equal(c.ability, '미러아머', `시드 ${s}`);
    assert.ok(c.coachSet.why.length > 10);
  }
  assert.ok(seen.has('bulk_tailwind'), [...seen].join(','));
});

test('팀 순풍 담당은 빠른 어태커(망나뇽)보다 순풍 서포터 아머까오가 맡는다', () => {
  assert.equal(E.TW_SETTER_PREF[823] > 0, true);
  let corv = 0;
  for (let s = 1; s <= 12; s++) {
    const { players } = brief(DEFAULT, s);
    if (players[0].moves.includes('순풍')) corv++;
    assert.ok(!players[2].moves.includes('순풍') || !players[0].moves.includes('순풍'), '순풍은 한 명만');
  }
  assert.ok(corv >= 10, `아머까오 순풍 ${corv}/12`);
});

test('세트별 도구: 벌크업형은 먹다남은음식 계열, 쿠션형은 탈출버튼', () => {
  let bulk = 0, eject = 0;
  for (let s = 1; s <= 12; s++) {
    const { players: [c] } = brief(DEFAULT, s);
    if (c.coachSet.id === 'bulk_tailwind') { bulk++; assert.ok(['먹다남은음식', '자뭉열매', '오랭열매'].includes(c.item), `시드 ${s}: ${c.item}`); }
    if (c.coachSet.id === 'eject_pivot') { eject++; assert.ok(['탈출버튼', '자뭉열매', '레드카드'].includes(c.item), `시드 ${s}: ${c.item}`); }
  }
  assert.ok(bulk + eject >= 10);
  const pref = E.ROLE_SETS[823].find(s => s.id === 'eject_pivot').items({});
  assert.equal(pref.primary, '탈출버튼');
});

test('동료가 트릭룸을 쓰면 철벽·바디프레스 요새형을 고르고 순풍을 넣지 않는다', () => {
  for (let s = 1; s <= 8; s++) {
    const { players: [c] } = brief(DEFAULT, s, null, ps => lock(ps[1], ['트릭룸', '지진', '드래곤클로', '방어']));
    assert.equal(c.coachSet?.id, 'press_fortress', `시드 ${s}: ${mv(c)}`);
    assert.ok(!c.moves.includes('순풍'), mv(c));
    assert.match(c.coachSet.why, /트릭룸/);
  }
});

test('동료가 이미 순풍을 들고 있으면 아머까오는 순풍을 겹치지 않는다', () => {
  for (let s = 1; s <= 8; s++) {
    const { players: [c] } = brief(DEFAULT, s, null, ps => lock(ps[2], ['순풍', '역린', '신속', '방어']));
    assert.ok(!c.moves.includes('순풍'), `시드 ${s}: ${mv(c)}`);
    assert.notEqual(c.coachSet?.id, 'eject_pivot');
  }
});

test('물리 위주 리그에서는 요새형, 리그에 페어리·랭크업이 많으면 벌크업형의 자속기는 아이언헤드·도발 견제', () => {
  for (let s = 1; s <= 6; s++) {
    const { players: [c] } = brief(DEFAULT, s, [GARCH, TTAR, GARCH, TTAR]);
    assert.equal(c.coachSet?.id, 'press_fortress', `시드 ${s}: ${mv(c)}`);
  }
  for (let s = 1; s <= 6; s++) {
    const { players: [c] } = brief(DEFAULT, s, [HATT, GARCH, HATT, GARCH]);
    if (c.coachSet.id === 'bulk_tailwind') assert.ok(c.moves.includes('아이언헤드'), `시드 ${s}: ${mv(c)}`);
    if (c.coachSet.id === 'press_fortress') assert.ok(c.moves.includes('도발'), `시드 ${s}: ${mv(c)}`);
  }
});

test('특수 위주 리그에서는 철벽·바디프레스 요새형을 고르지 않는다(바디프레스는 특수 공격을 막지 못함)', () => {
  for (let s = 1; s <= 6; s++) {
    const { players: [c] } = brief(DEFAULT, s, four(GENG));
    assert.notEqual(c.coachSet?.id, 'press_fortress', `시드 ${s}: ${mv(c)}`);
  }
});

/* ---------- 전투 ---------- */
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
const CST = [205, 132, 157, 73, 120, 87];
const CORV = (moves, item) => player('cv', 823, '아머까오', moves, CST, ['비행', '강철'], '미러아머', item);
const BULK = CORV(['벌크업', '순풍', '날개쉬기', '브레이브버드'], '먹다남은음식');
const EJECT = CORV(['유턴', '순풍', '브레이브버드', '방어'], '자뭉열매');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const TTARP = player('al2', 248, '마기라스', ['스톤에지', '깨물어부수기', '방어', '지진'], [175, 154, 130, 115, 120, 81], ['바위', '악'], '모래날림');
const SNOR = player('sn', 143, '잠만보', ['누르기', '깨물어부수기', '하품', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const RHYP = player('ace', 464, '거대코뿌리', ['지진', '스톤에지', '메가혼', '방어'], [190, 182, 150, 75, 75, 60], ['땅', '바위'], '하드록');
const GYAR = player('f2', 130, '갸라도스', ['폭포오르기', '용의춤', '방어', '깨물어부수기'], [170, 145, 99, 80, 120, 101], ['물', '비행'], '위협');
const CHOMP = player('f1', 445, '한카리아스', ['드래곤클로', '지진', '칼춤', '방어'], [183, 150, 115, 100, 105, 122], ['드래곤', '땅'], '까칠한피부');
const KANGA = player('f3', 115, '캥카', ['이판사판태클', '인파이트', '방어', '깨물어부수기'], [180, 145, 100, 60, 100, 110], ['노말'], '배짱');
const TAUR = player('f7', 128, '켄타로스', ['이판사판태클', '깨물어부수기', '방어'], [150, 120, 115, 60, 90, 130], ['노말'], '이판사판');
const TAUR2 = player('f8', 128, '켄타로스', ['이판사판태클', '깨물어부수기', '방어'], [150, 120, 115, 60, 90, 128], ['노말'], '이판사판');
const SNORF = player('f9', 143, '잠만보', ['누르기', '깨물어부수기', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const t1 = log => log.slice(0, log.findIndex(l => l.includes('— 2턴 —')));

test('미러아머는 위협을 되돌려 보내고 그 사실을 로그에 남긴다', () => {
  const log = battle(1, [BULK, META, TTARP], [GYAR, CHOMP, KANGA]).log;
  const first = t1(log);
  assert.ok(first.some(l => l === '아머까오의 미러아머! 갸라도스에게 능력 하락을 되돌려 보냈다.'), first.join('\n'));
  const status = first.find(l => l.startsWith('📊'));
  assert.match(status, /갸라도스 · [^|]*공격↓1/);
  assert.doesNotMatch(status, /아머까오 · [^|]*공격↓/);
});

test('벌크업형은 첫 턴 순풍, 물리 상대 앞에서 벌크업을 쌓되 끝없이 쌓지 않는다', () => {
  let tw1 = 0, bulk = 0;
  for (let s = 1; s <= 12; s++) {
    const log = battle(s, [BULK, META, TTARP], [GYAR, CHOMP, KANGA]).log;
    if (t1(log).some(l => l.startsWith('아머까오의 순풍!'))) tw1++;
    const n = log.filter(l => l.startsWith('아머까오의 벌크업!')).length;
    assert.ok(n <= 2, `시드 ${s}: 벌크업 ${n}회`);
    bulk += n;
  }
  assert.ok(tw1 >= 11, `첫 턴 순풍 ${tw1}/12`);
  assert.ok(bulk >= 10, `벌크업 ${bulk}회 (종전 0회)`);
});

test('능력 상승 가치: 공격 상승은 물리 공격기가 있을 때만, 방어 상승은 상대가 물리로 때릴수록 높고 랭크가 쌓이면 체감', () => {
  const W = E.setupStatWeight;
  const phys = { m: E.MV['지진'], v: 80 }, spec = { m: E.MV['섀도볼'], v: 80 };
  assert.equal(W({ moves: ['브레이브버드', '벌크업'] }, 'atk', []), 15);
  assert.equal(W({ moves: ['바디프레스', '벌크업'] }, 'atk', []), 0, '바디프레스는 공격 수치를 쓰지 않는다');
  assert.equal(W({ moves: ['섀도볼', '칼춤'] }, 'atk', []), 0);
  const u = { moves: ['브레이브버드'] };
  assert.equal(W(u, 'def', [phys, phys]), 17);
  assert.equal(W(u, 'def', [spec, spec]), 9);
  assert.equal(W(u, 'spd', [spec]), 17);
  assert.ok(W(u, 'def', [phys], 1) < 17 && W(u, 'def', [phys], 1) > 9);
  assert.equal(W(u, 'def', [phys], 2), 9);
});

test('순풍 세터는 순풍 아래에서 상대 공격을 잘 받는 에이스가 후보에 있으면 유턴으로 교체한다', () => {
  let piv = 0;
  for (let s = 1; s <= 12; s++) {
    const log = battle(s, [EJECT, SNOR, RHYP, META], [TAUR, TAUR2, SNORF]).log;
    const i = log.findIndex(l => l.startsWith('아머까오는 유턴 후 물러났다!'));
    if (i < 0) continue;
    piv++;
    const tw = log.findIndex(l => l.startsWith('아머까오의 순풍!'));
    assert.ok(tw >= 0 && tw < i, `시드 ${s}: 순풍 전에 유턴`);
    assert.match(log[i], /(메타그로스|거대코뿌리)이\(가\) 전장에 나왔다|(메타그로스|거대코뿌리)가 전장에 나왔다/);
  }
  assert.ok(piv >= 8, `유턴 교체 ${piv}/12`);
});

test('순풍이 없으면 유턴 교체 규칙은 발동하지 않는다', () => {
  const noTw = CORV(['유턴', '브레이브버드', '방어', '아이언헤드'], '자뭉열매');
  let piv = 0;
  for (let s = 1; s <= 8; s++) piv += battle(s, [noTw, SNOR, RHYP, META], [TAUR, TAUR2, SNORF]).log.filter(l => l.startsWith('아머까오는 유턴 후')).length;
  assert.ok(piv <= 2, `순풍 없는 유턴 교체 ${piv}회`);
});
