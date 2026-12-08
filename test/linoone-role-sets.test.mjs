import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.179: 직구리(264) 더블 조정.
 * 종전 코치는 공격 70짜리 직구리에게 도우미/하이퍼보이스/더스트슈트/지옥찌르기(특수형)를 줬고, 유전기 신속·심플빔은 배울 수도 없었다.
 * 이제 ① 먹보 배북·신속 스위퍼(배북/신속/섀도클로/분함의발구르기 등, 무화열매·자뭉열매) ② 심플빔 서포트형(심플빔/신속/배북/방어, 속보+맹독구슬)
 * 중 하나를 고른다. 심플빔은 로그를 남기고 아군에게 단순을 걸며, AI는 랭크업 아군에게 첫 턴에 건다.
 * 배북은 날따름·분노가루 동료가 단일 대상기를 끌어 주는 턴에 쓰고, 신속 보유자는 약점 공격이 있어도 HP가 넉넉하면 배북을 먼저 고려한다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,simpleBeamValue,simpleSetupGain,ITM,DEX,MV,LEARN,EGG,battle};'),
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


const lines = r => r.log.filter(l => !l.startsWith('🎙') && !l.startsWith('📊'));
const sq = (r, nm) => lines(r).map(l => (l.match(new RegExp('^' + nm + '의 (.+?)!$')) || [])[1]).filter(n => n && E.MV[n]);
const turn1 = r => { const L = lines(r), a = L.indexOf('— 1턴 —'), b = L.indexOf('— 2턴 —'); return L.slice(a, b < 0 ? undefined : b); };
const LST = [153, 122, 81, 70, 81, 120];
const LIN = (moves, item, ab) => player('ln', 264, '직구리', moves, LST, ['노말'], ab, item);
const GY = player('gy', 130, '갸라도스', ['폭포오르기', '용의춤', '방어', '지진'], [170, 145, 99, 80, 120, 101], ['물', '비행'], '위협');
const CLEF = player('cf', 36, '픽시', ['날따름', '문포스', '방어', '도우미'], [200, 90, 93, 115, 110, 80], ['페어리'], '매직가드');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const SNORF = player('f9', 143, '잠만보', ['누르기', '깨물어부수기', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const KANGA = player('f3', 115, '캥카', ['이판사판태클', '깨물어부수기', '방어', '지진'], [165, 120, 100, 60, 100, 110], ['노말'], '배짱');
const GENG = player('g3', 94, '팬텀', ['섀도볼', '오물폭탄', '방어', '10만볼트'], [135, 85, 80, 135, 95, 130], ['고스트', '독'], '저주받은바디');
const SCIZ = player('r3', 212, '핫삼', ['불릿펀치', '시저크로스', '방어', '칼춤'], [145, 150, 120, 75, 100, 85], ['벌레', '강철'], '테크니션');
const DRUM = ['배북', '신속', '섀도클로', '분함의발구르기'], SIMPLE = ['심플빔', '신속', '배북', '방어'];

test('직구리·지그제구리는 유전기 신속·심플빔과 섀도클로·분함의발구르기·배북을 배울 수 있다', () => {
  const { players: [z] } = setup([264]);
  for (const n of ['신속', '심플빔', '섀도클로', '분함의발구르기', '배북', '방어']) assert.equal(E.moveAccessFor(z, n).ok, true, n);
  const { players: [g] } = setup([263]);
  for (const n of ['신속', '심플빔']) assert.equal(E.moveAccessFor(g, n).ok, true, '지그제구리 ' + n);
});

test('코치: 특수형 대신 두 실전 세트 중 하나 — 배북형은 먹보+무화·자뭉열매, 심플빔형은 속보+맹독구슬', () => {
  const teams = [[264, 445, 149, 376, 130, 94], [264, 36, 445, 376, 130, 248], [264, 376, 94, 65, 135, 254]];
  const c = { drum_espeed: 0, simple_support: 0 };
  for (const t of teams) for (let gen = 1; gen <= 3; gen++) for (let s = 1; s <= 4; s++) {
    const e = setup(t, s, 50, gen); E.coachBrief(e.club, e.save.season);
    const z = e.players[0], id = z.coachSet?.id, tag = `${t[1]} ${gen}세대 시드 ${s}: ${mv(z)} ${z.item} ${z.ability}`;
    c[id] = (c[id] || 0) + 1;
    assert.ok(!z.moves.some(n => ['하이퍼보이스', '더스트슈트', '도우미'].includes(n)), tag);
    if (id === 'drum_espeed') {
      for (const n of ['배북', '신속', '섀도클로']) assert.ok(z.moves.includes(n), tag);
      assert.ok(['무화열매', '자뭉열매'].includes(z.item), tag);
      assert.equal(z.ability, '먹보', tag);
    } else {
      assert.equal(id, 'simple_support', tag);
      for (const n of ['심플빔', '신속', '방어']) assert.ok(z.moves.includes(n), tag);
      assert.equal(z.item, '맹독구슬', tag); assert.equal(z.ability, '속보', tag);
      assert.ok(e.players.slice(1).some(q => E.simpleSetupGain(q) >= 1.2), '심플빔을 걸 랭크업 동료가 있어야 함 ' + tag);
    }
  }
  assert.ok(c.drum_espeed >= 10 && c.simple_support >= 6, JSON.stringify(c));
});

test('날따름 동료가 있으면 배북형은 날따름 턴에 배북을 쓰고, 이후 신속·약점기로 공격한다', () => {
  let drum1 = 0, prio = 0;
  /* 0.67.215: 상대 AI가 HP가 깎인 날따름 동료(픽시)의 방어를 예측해 배북 직후의 직구리를 먼저 노리게 되었다.
   * 배북 이후 공격 흐름을 보려고, 이 시나리오의 팬텀은 배북한 직구리보다 느린 개체로 둔다. */
  const SLOW_GENG = player('g3', 94, '팬텀', ['섀도볼', '오물폭탄', '방어', '10만볼트'], [135, 85, 80, 135, 95, 60], ['고스트', '독'], '저주받은바디');
  for (let s = 1; s <= 8; s++) {
    const r = battle(s, [LIN(DRUM, '무화열매', '먹보'), CLEF, META], [SLOW_GENG, SCIZ, SNORF]);
    const t1 = turn1(r);
    if (t1.includes('직구리의 배북!') && t1.includes('픽시의 날따름!')) drum1++;
    const q = sq(r, '직구리');
    if (q[0] === '배북' && q.slice(1).includes('신속')) prio++;
    assert.ok(q.filter(n => n === '배북').length <= 1, `시드 ${s}: ${q.join(',')}`);
  }
  assert.ok(drum1 >= 6, `첫 턴 날따름+배북 ${drum1}/8`);
  assert.ok(prio >= 5, `배북 후 신속 ${prio}/8`);
});

test('심플빔형: 첫 턴에 랭크업 아군(갸라도스)에게 심플빔을 걸고, 같은 턴 용의춤이 2배로 오른다 — 이미 단순이면 다시 걸지 않는다', () => {
  let first = 0, doubled = 0;
  for (let s = 1; s <= 8; s++) {
    const r = battle(s, [LIN(SIMPLE, '맹독구슬', '속보'), GY, META], [KANGA, SCIZ, SNORF]);
    const t1 = turn1(r), L = lines(r);
    if (t1.includes('직구리의 심플빔!') && t1.includes('갸라도스의 특성이 단순으로 바뀌었다!')) first++;
    if (t1.includes('갸라도스의 공격·스피드가 크게 올랐다!')) doubled++;
    assert.ok(L.filter(l => l === '갸라도스의 특성이 단순으로 바뀌었다!').length <= 1, `시드 ${s}`);
    assert.ok(!L.some(l => /^(캥카|핫삼|잠만보)의 특성이 단순/.test(l)), `칼춤 상대에게 걸면 안 됨 시드 ${s}`);
  }
  assert.ok(first >= 7, `첫 턴 심플빔 ${first}/8`);
  assert.ok(doubled >= 5, `같은 턴 용의춤 2배 ${doubled}/8`);
});

test('심플빔 가치: 랭크업 기술이 없는 아군·이미 단순인 아군에게는 걸지 않는다', () => {
  const env = { turn: 1, side: [{}, {}], teams: [[], []] };
  const u = { ...LIN(SIMPLE, '맹독구슬', '속보'), st: {}, s: 0 };
  const plain = { ...META, st: {}, s: 0 }, gy = { ...GY, st: {}, s: 0 }, simple = { ...GY, ability: '단순', st: {}, s: 0 };
  const foes = [{ ...KANGA, st: {}, s: 1 }];
  assert.equal(E.simpleBeamValue(u, plain, foes, env), null);
  assert.equal(E.simpleBeamValue(u, simple, foes, env), null);
  assert.equal(E.simpleBeamValue(u, gy, foes, env)?.target?.id, 'gy');
});
