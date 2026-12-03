import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.177: 꿀꺽몬(317) 더블 조정.
 * 종전 코치는 도우미/앵콜/섀도볼/오물웨이브 같은 밋밋한 구성만 줘 비축하기·맹독·바디프레스가 한 번도 나오지 않았다.
 * 이제 ① 방어·맹독·비축하기(녹기)·바디프레스 내구형(기본) ② 하품·아픔나누기 견제형(랭크업 리그) ③ 볼가득넣기·트림형(공격적 코치)
 * 중 하나를 고르고, 유전기 녹기·클리어스모그·저주·길동무·볼가득넣기와 아픔나누기를 배울 수 있다.
 * 전투 AI: 비축하기는 바디프레스 가치를 더해 2번까지 쌓고, 볼가득넣기는 열매가 있을 때 쓰며, 아픔나누기는 이득이 가장 큰 상대를 고른다. */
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


const SST = [175, 93, 103, 93, 103, 75];
const SWA = (moves, item = '먹다남은음식', ab = '해감액') => player('sw', 317, '꿀꺽몬', moves, SST, ['독'], ab, item);
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const SNORF = player('f9', 143, '잠만보', ['누르기', '깨물어부수기', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const GYAR = player('f2', 130, '갸라도스', ['폭포오르기', '용의춤', '방어', '깨물어부수기'], [170, 145, 99, 80, 120, 101], ['물', '비행'], '위협');
const KANGA = player('f3', 115, '캥카', ['이판사판태클', '인파이트', '방어', '깨물어부수기'], [180, 145, 100, 60, 100, 110], ['노말'], '배짱');
const lines = r => r.log.filter(l => !l.startsWith('🎙') && !l.startsWith('📊'));
const seq = r => lines(r).map(l => (l.match(/^꿀꺽몬의 (.+?)!$/) || [])[1]).filter(n => n && E.MV[n]);
const S1 = ['방어', '맹독', '비축하기', '바디프레스'], S2 = ['하품', '아픔나누기', '방어', '냉동빔'], S3 = ['볼가득넣기', '트림', '바디프레스', '방어'];
const BASE = [317, 376, 143, 130, 445, 94];
const SETUPL = [[445, ['드래곤', '땅'], ['드래곤클로', '지진', '칼춤', '방어']], [149, ['드래곤', '비행'], ['신속', '용의춤', '지진', '방어']], [663, ['불꽃', '비행'], ['브레이브버드', '플레어드라이브', '순풍', '방어']], [282, ['에스퍼', '페어리'], ['문포스', '사이코키네시스', '명상', '방어']]];
const PHYSL = [[445, ['드래곤', '땅'], ['드래곤클로', '지진', '스톤에지', '방어']], [248, ['바위', '악'], ['스톤에지', '깨물어부수기', '방어', '지진']], [115, ['노말'], ['이판사판태클', '인파이트', '방어', '깨물어부수기']], [68, ['격투'], ['인파이트', '스톤에지', '방어', '지진']]];
function coachSwalot(s, gen = 1, specs = null) {
  const e = setup(BASE, s, 50, gen);
  if (specs) setLeague(e.save, e.club, specs);
  E.coachBrief(e.club, e.save.season);
  return e.players[0];
}

test('꿀꺽몬 더블 기술은 모두 배울 수 있고(유전기 녹기·볼가득넣기 등), 표준 특성은 해감액', () => {
  const { players: [w] } = setup([317]);
  for (const n of ['방어', '맹독', '비축하기', '녹기', '바디프레스', '하품', '아픔나누기', '불꽃펀치', '냉동빔', '볼가득넣기', '트림', '클리어스모그', '길동무'])
    assert.ok(E.moveAccessFor(w, n).ok, n);
  assert.equal(E.roleSetAbility(w)?.ab, '해감액');
});

test('기본은 방어·맹독·비축하기·바디프레스 내구형 + 먹다남은음식, 물리 리그에서는 비축하기 대신 녹기', () => {
  for (let s = 1; s <= 6; s++) {
    const w = coachSwalot(s);
    assert.equal(w.coachSet?.id, 'stockpile_press', `시드 ${s}: ${mv(w)}`);
    assert.equal(mv(w), S1.join('/'), `시드 ${s}`);
    assert.equal(w.ability, '해감액');
    assert.ok(['먹다남은음식', '자뭉열매'].includes(w.item), `시드 ${s}: ${w.item}`);
    const p = coachSwalot(s, 1, PHYSL);
    assert.equal(p.coachSet?.id, 'stockpile_press', `물리 시드 ${s}: ${mv(p)}`);
    assert.ok(p.moves.includes('녹기') && !p.moves.includes('비축하기') && p.moves.includes('바디프레스'), `물리 시드 ${s}: ${mv(p)}`);
  }
});

test('랭크업·순풍이 많은 리그에서는 하품·아픔나누기 견제형 — 드래곤·땅·비행이 많으면 냉동빔', () => {
  let n = 0;
  for (let s = 1; s <= 6; s++) {
    const w = coachSwalot(s, 1, SETUPL);
    if (w.coachSet?.id !== 'yawn_painsplit') continue;
    n++;
    for (const k of ['하품', '아픔나누기', '방어', '냉동빔']) assert.ok(w.moves.includes(k), `시드 ${s}: ${mv(w)}`);
  }
  assert.ok(n >= 5, `견제형 ${n}/6`);
});

test('공격적인 코치 구단에서는 볼가득넣기·트림형도 나오며, 이때 반드시 자뭉열매를 든다 — 전체로는 내구형이 가장 많다', () => {
  const c = { stockpile_press: 0, cheeks_belch: 0, yawn_painsplit: 0 };
  for (let gen = 1; gen <= 9; gen++) for (let s = 1; s <= 3; s++) {
    const w = coachSwalot(s, gen);
    c[w.coachSet?.id] = (c[w.coachSet?.id] || 0) + 1;
    if (w.coachSet?.id === 'cheeks_belch') {
      assert.equal(mv(w), S3.join('/'), `${gen}세대 시드 ${s}`);
      assert.equal(w.item, '자뭉열매', `${gen}세대 시드 ${s}`);
    }
  }
  assert.ok(c.cheeks_belch >= 3, JSON.stringify(c));
  assert.ok(c.stockpile_press > c.cheeks_belch, JSON.stringify(c));
});

test('내구형 실전: 초반에 비축하기를 쌓고(최대 2번 연속) 바디프레스로 공격한다', () => {
  let early = 0, press = 0;
  for (let s = 1; s <= 8; s++) {
    const q = seq(battle(s, [SWA(S1), META, SNORF], [KANGA, GYAR, SNORF]));
    if (q.slice(0, 2).includes('비축하기')) early++;
    if (q.includes('바디프레스')) press++;
    assert.ok(q.filter(n => n === '비축하기').length <= 3, `시드 ${s}: ${q.join(',')}`);
  }
  assert.ok(early >= 6, `초반 비축하기 ${early}/8`);
  assert.ok(press >= 6, `바디프레스 ${press}/8`);
});

test('볼가득넣기·트림형 실전: 볼가득넣기로 자뭉열매를 먹은 뒤에만 트림을 쓰고, 열매가 없으면 볼가득넣기를 고르지 않는다', () => {
  let belch = 0;
  for (let s = 1; s <= 8; s++) {
    const q = seq(battle(s, [SWA(S3, '자뭉열매'), META, SNORF], [KANGA, GYAR, SNORF]));
    const ci = q.indexOf('볼가득넣기'), bi = q.indexOf('트림');
    if (bi >= 0) { belch++; assert.ok(ci >= 0 && ci < bi, `시드 ${s}: ${q.join(',')}`); }
    const n = seq(battle(s, [SWA(S3, '먹다남은음식'), META, SNORF], [KANGA, GYAR, SNORF]));
    assert.ok(!n.includes('볼가득넣기') && !n.includes('트림'), `열매 없음 시드 ${s}: ${n.join(',')}`);
  }
  assert.ok(belch >= 5, `트림 ${belch}/8`);
});

test('견제형 실전: 하품을 걸고, 체력이 깎이면 아픔나누기로 HP를 맞바꾼다', () => {
  let yawn = 0, split = 0;
  for (let s = 1; s <= 10; s++) {
    const r = battle(s, [SWA(S2), META, SNORF], [GYAR, KANGA, SNORF]);
    const q = seq(r);
    if (q.includes('하품')) yawn++;
    if (q.includes('아픔나누기')) { split++; assert.ok(lines(r).some(l => /^꿀꺽몬[과와] \S+의 HP가 서로 나뉘었다!$/.test(l))); }
  }
  assert.ok(yawn >= 8, `하품 ${yawn}/10`);
  assert.ok(split >= 1, `아픔나누기 ${split}/10`);
});
