import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 잠만보의 합법적인 코칭과 열매·배북의 실제 더블배틀 동작을 검증한다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,snorlaxPlan,snorlaxThreats,snorlaxItemPref,hpBerryReadyAt,hpBerryHealAmount,hpBerryCheck,itemSweep,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

function setup(ids = [143, 25, 4, 7, 6, 1], level = 50, seedValue = 7) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === 1);
  club.counsel = 0;
  const players = ids.map(id => {
    const p = E.makePlayer(E.toSpec(E.DEX.get(id), club.generation), club, level);
    club.players.push(p);
    E.ensureAbility(p);
    return p;
  });
  club.counsel = 1;
  return { save, club, players };
}
function chooseAbility(p, ability) {
  p.ability = ability;
  p.abPick = { dex: +p.dex, to: ability };
  p._ad = p.dex;
  p._abv = 41;
}
function setUserExample(p) {
  p.nature = { n: '차분', up: 'spd', dn: 'atk' };
  p.stats = E.levelStats(p.baseStats, p.level, p.nature);
  p.moves = ['방어', '지진', '자폭', '아이언헤드'];
  p.learned = [...new Set([...(p.learned || []), ...p.moves])];
  p.item = '먹다남은음식';
  chooseAbility(p, '두꺼운지방');
}
function lock(p, names) {
  p.learned = [...new Set([...(p.learned || []), ...names])];
  p.moves = [...names];
  p.lockedMoves = [...names];
}
function player(id, dex, name, moves, stats, types, ability, item = null) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], learned: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41, hpNow: stats[0], inj: 0,
    ...(item ? { item } : {}),
  };
}
function addOpponents(save, moves, types = ['노말'], count = 4) {
  const opponent = save.clubs.find(c => c.generation === 2);
  opponent.players = Array.from({ length: count }, (_, i) => player(
    'known-foe-' + i, 143, '상대' + i, moves,
    [350, 120, 110, 120, 110, 70], types, '면역',
  ));
  return opponent;
}

const blockedItems = new Set(['구애머리띠', '구애안경', '구애스카프', '돌격조끼']);
const assertUniqueItems = club => {
  const items = club.players.map(p => p.item).filter(Boolean);
  assert.equal(new Set(items).size, items.length, items.join('/'));
};
const setNature = (p, nature) => {
  p.nature = nature;
  p.stats = E.levelStats(p.baseStats, p.level, p.nature);
};

test('먹고자의 저주 유전기는 잠만보까지 이어지고 배북은 레벨 제한을 지킨다', () => {
  for (const dex of [143, 446]) {
    assert.ok(E.EGG.get(dex).includes('저주'));
    assert.ok(E.EGG.get(dex).includes('이판사판태클'));
    const { players: [p] } = setup([dex], 20);
    p.moves = []; p.learned = [];
    assert.equal(E.moveAccessFor(p, '저주').ok, true);
    assert.equal(E.moveAccessFor(p, '배북').ok, false);
    p.level = 48;
    assert.equal(E.moveAccessFor(p, '배북').ok, true);
    p.level = 50;
    assert.equal(E.moveAccessFor(p, '배북').ok, true);
  }
  const { players: [munchlax] } = setup([446], 50);
  munchlax.moves = []; munchlax.learned = [];
  assert.equal(E.moveAccessFor(munchlax, '하품').ok, false, '먹고자에게 잠만보 Lv.12 기술을 가짜로 부여하지 않음');
  assert.equal(E.MV['은혜갚기'], undefined, '없는 기술을 배치하지 않음');
  assert.ok(!(E.EGG.get(25) || []).includes('저주'));
});

test('지원이 없는 차분 잠만보는 하품·저주형을 사용하고 성격을 보존한다', () => {
  const { save, club, players: [p] } = setup([143]);
  setUserExample(p);
  const nature = { ...p.nature }, stats = { ...p.stats };
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], ['하품', '저주', '누르기', '방어']);
  assert.equal(p.item, '먹다남은음식');
  assert.equal(p.ability, '두꺼운지방');
  assert.deepEqual({ ...p.nature }, nature);
  assert.deepEqual({ ...p.stats }, stats);
  assert.ok(club.counselReport.lines.some(s => s.includes('유전기술로 배운 기술: 저주')));
  assert.ok(club.counselReport.advice.some(s => s.includes('하품') && s.includes('즉시')));
  assert.ok(!p.moves.some(n => ['자폭', '대폭발'].includes(n)));
});

test('실제 트릭룸 담당이 있으면 차분 잠만보는 두꺼운지방·자뭉 배북형을 고려한다', () => {
  for (let s = 1; s <= 8; s++) {
    const { save, club, players: [p, tr] } = setup([143, 122, 25, 4, 7, 6], 50, s);
    setUserExample(p);
    lock(tr, ['트릭룸', '사이코키네시스', '방어', '도우미']);
    const nature = { ...p.nature }, stats = { ...p.stats };
    E.coachBrief(club, save.season);
    assert.deepEqual([...p.moves], ['배북', '누르기', '10만마력', '방어']);
    assert.equal(p.item, '자뭉열매');
    assert.equal(p.ability, '두꺼운지방', '차분은 무화열매에 혼란');
    assert.ok(!blockedItems.has(tr.item), '지원 기술을 실제로 쓸 수 있는 아이템');
    assert.deepEqual({ ...p.nature }, nature);
    assert.deepEqual({ ...p.stats }, stats);
    assert.ok(club.counselReport.advice.some(x => x.includes('함께 출전') && x.includes('실제로 사용')));
    assertUniqueItems(club);
  }
});

test('상담에서 바꿀 수 있는 지원 선수의 구애 도구는 배북 연계의 장애가 되지 않는다', () => {
  const { save, club, players: [p, tr] } = setup([143, 122, 25, 4]);
  setUserExample(p);
  lock(tr, ['트릭룸', '사이코키네시스', '방어', '도우미']);
  tr.item = '구애안경';
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('배북'), p.moves.join('/'));
  assert.ok(!blockedItems.has(tr.item), `지원 기술을 사용하지 못하는 ${tr.item}`);
  assert.ok(tr.moves.includes('트릭룸'));
  assertUniqueItems(club);

  const fixed = setup([143, 122]);
  setUserExample(fixed.players[0]);
  lock(fixed.players[1], ['트릭룸', '사이코키네시스', '방어', '도우미']);
  fixed.players[1].item = '구애안경';
  fixed.players[0].item = '자뭉열매';
  E.coachClub(fixed.club, true, false);
  assert.ok(!fixed.players[0].moves.includes('배북'), '아이템을 재배정할 수 없으면 막힌 지원을 가정하지 않음');
  assert.equal(fixed.players[1].item, '구애안경');
});

test('공격 하락이 아닌 잠만보는 실제 배북 세트에서 먹보와 무화열매를 연계한다', () => {
  const { save, club, players: [p, tr] } = setup([143, 122, 25, 4, 7, 6]);
  setUserExample(p);
  setNature(p, { n: '고집', up: 'atk', dn: 'spa' });
  lock(tr, ['트릭룸', '사이코키네시스', '방어', '도우미']);
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('배북'));
  assert.equal(p.ability, '먹보');
  assert.equal(p.item, '무화열매');
  assert.equal(E.snorlaxItemPref(p).primary, '무화열매');
  assertUniqueItems(club);
});

test('특수 공격이 많은 상대에게는 변화기 없는 돌격조끼형과 맞춤 펀치를 고른다', () => {
  const { save, club, players: [p, tr] } = setup([143, 122, 25, 4, 7, 6]);
  setUserExample(p);
  lock(tr, ['트릭룸', '사이코키네시스', '방어', '도우미']);
  addOpponents(save, ['하이드로펌프'], ['물']);
  E.coachBrief(club, save.season);
  assert.equal(p.item, '돌격조끼');
  assert.equal(p.ability, '두꺼운지방');
  assert.ok(p.moves.includes('누르기') && p.moves.includes('10만마력'));
  assert.ok(p.moves.includes('번개펀치'), p.moves.join('/'));
  assert.equal(p.moves.length, 4);
  assert.ok(p.moves.every(n => E.MV[n].c === 'p' && !['자폭', '대폭발'].includes(n)));
  assertUniqueItems(club);
});

test('고스트·비행 상대가 많으면 노말과 땅 공격의 면역을 피해 악 기술을 보완한다', () => {
  const { save, club, players: [p] } = setup([143]);
  setUserExample(p);
  addOpponents(save, ['몸통박치기'], ['고스트', '비행']);
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('깨물어부수기'), p.moves.join('/'));
  assert.ok(!p.moves.includes('지진') && !p.moves.includes('10만마력'));
});

test('실제 아군이 전원 지진 면역일 때만 10만마력 대신 지진을 우선한다', () => {
  const { save, club, players: [p, redir] } = setup([143, 468, 6, 130]);
  setUserExample(p);
  lock(redir, ['날따름', '에어슬래시', '방어', '도우미']);
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('배북'));
  assert.ok(p.moves.includes('지진'), p.moves.join('/'));
  assert.ok(!p.moves.includes('10만마력'));
  assert.ok(club.counselReport.advice.some(x => x.includes('지진') && x.includes('아군')));
});

test('격투 공격 또는 긴장감 상대가 많으면 지원이 있어도 배북을 고집하지 않는다', () => {
  for (const ability of ['면역', '긴장감']) {
    const { save, club, players: [p, tr] } = setup([143, 122, 25, 4]);
    setUserExample(p);
    lock(tr, ['트릭룸', '사이코키네시스', '방어', '도우미']);
    const opponent = addOpponents(save, [ability === '면역' ? '인파이트' : '몸통박치기']);
    opponent.players.forEach(q => { q.ability = ability; q.abPick.to = ability; });
    E.coachBrief(club, save.season);
    assert.ok(!p.moves.includes('배북'), `${ability}: ${p.moves.join('/')}`);
    assert.ok(p.moves.includes('하품'));
  }
});

test('자동 코칭에서 아이템을 못 바꾸면 회복 열매 없는 배북 및 돌격조끼와 변화기의 충돌을 피한다', () => {
  for (const [item, wantsDrum] of [['먹다남은음식', false], ['자뭉열매', true], ['무화열매', false]]) {
    const { club, players: [p, tr] } = setup([143, 122]);
    setUserExample(p); p.item = item;
    lock(tr, ['트릭룸', '사이코키네시스', '방어', '도우미']);
    E.coachClub(club, true, false);
    assert.equal(p.item, item);
    assert.equal(p.moves.includes('배북'), wantsDrum, item + ': ' + p.moves.join('/'));
  }
  for (const item of ['돌격조끼', '구애머리띠']) {
    const { club, players: [p] } = setup([143]);
    setUserExample(p); p.item = item;
    E.coachClub(club, true, false);
    assert.equal(p.item, item);
    assert.ok(p.moves.every(n => E.MV[n].c !== 'x'));
  }
});

test('기술 고정은 배치 전체를 보존하고 불필요한 저주를 가르치지 않는다', () => {
  const { save, club, players: [p] } = setup([143, 25, 4, 7]);
  setUserExample(p);
  const fixed = [...p.moves];
  lock(p, fixed);
  assert.ok(!p.learned.includes('저주'));
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], fixed);
  assert.deepEqual([...p.lockedMoves], fixed);
  assert.ok(!p.learned.includes('저주'));
  assert.ok(!blockedItems.has(p.item));
  assert.ok(club.counselReport.advice.some(x => x.includes('수동 고정')));
});

test('미습득 기술이 고정 목록에 있으면 새로 가르치지 않는다', () => {
  const { save, club, players: [p] } = setup([143]);
  setUserExample(p); E.learnByLevel(p, true);
  p.learned = p.learned.filter(n => n !== '저주');
  p.moves = ['방어', '누르기'];
  p.lockedMoves = ['방어', '누르기', '저주'];
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], ['방어', '누르기']);
  assert.deepEqual([...p.lockedMoves], ['방어', '누르기']);
  assert.ok(!p.learned.includes('저주'));
});

test('저레벨·신규 교육 없음은 미래 레벨 기술과 유전기·TM을 주입하지 않는다', () => {
  const { club, players: [p] } = setup([143], 20);
  p.moves = []; p.learned = [];
  E.learnByLevel(p, true);
  E.coachClub(club, false, false);
  for (const n of ['배북', '저주', '10만마력', '누르기', '지진']) {
    assert.ok(!p.learned.includes(n), n);
    assert.ok(!p.moves.includes(n), n);
  }
  assert.ok(p.moves.length > 0 && p.moves.every(n => p.learned.includes(n)));
});

test('같은 구단에 배북 잠만보가 둘이어도 열매는 중복되지 않는다', () => {
  const { save, club, players: [a, b, tr] } = setup([143, 143, 122, 25, 4, 6]);
  setUserExample(a); setUserExample(b);
  lock(tr, ['트릭룸', '사이코키네시스', '방어', '도우미']);
  E.coachBrief(club, save.season);
  assert.ok(a.moves.includes('배북') && b.moves.includes('배북'));
  assert.ok(['자뭉열매', '오랭열매'].includes(a.item), a.item);
  assert.ok(['자뭉열매', '오랭열매'].includes(b.item), b.item);
  assertUniqueItems(club);
});

const SNORLAX = player('s', 143, '잠만보', ['배북', '누르기'], [400, 130, 100, 60, 110, 100], ['노말'], '두꺼운지방');
const ALLY = player('a', 6, '아군', ['몸통박치기'], [500, 100, 120, 100, 120, 90], ['불꽃', '비행'], '맹화');
const BENCH = player('b', 3, '후보', ['몸통박치기'], [500, 100, 120, 100, 120, 80], ['풀'], '심록');
const FOE = player('f', 68, '상대', ['몸통박치기'], [400, 130, 120, 60, 120, 50], ['노말'], '노가드');
function scripted({
  move = '배북', item = null, ability = '두꺼운지방', maxHp = 400, hp = maxHp,
  nature = { n: '노력', up: null, dn: null }, stages = {}, status = null, foeAbility = '노가드',
  allyAbility = ALLY.ability, allyType = ALLY.type,
  foeMoves = ['몸통박치기'], userMoves = [move], userStats, foeStats,
  foeAction = null, script, auto = false, reserve = false, global = {}, maxTurn = 1, seedValue = 7,
} = {}) {
  seed = seedValue;
  const save = E.starterState(); E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [{ ...SNORLAX, nature }, ALLY, ...(reserve ? [BENCH] : [])]; away.players = [FOE];
  const stats = userStats || { ...SNORLAX.stats, hp: maxHp };
  context.__PPX_TEST = {
    maxTurn, global,
    specs: {
      s: { name: SNORLAX.name, stats, types: ['노말'], ability, item, hp, stages, status, moves: userMoves },
      a: { name: ALLY.name, stats: ALLY.stats, types: allyType, ability: allyAbility, moves: ALLY.moves },
      b: { name: BENCH.name, stats: BENCH.stats, types: BENCH.type, ability: BENCH.ability, moves: BENCH.moves },
      f: { name: FOE.name, stats: foeStats || FOE.stats, types: FOE.type, ability: foeAbility, moves: foeMoves },
    },
    script: auto ? undefined : (Array.isArray(script) ? script : [script || { '잠만보': 'move:' + move, ...(foeAction ? { '상대': foeAction } : {}) }]),
  };
  try {
    E.battle(home, away);
    const snap = context.__PPX_TEST.snap;
    assert.ok(snap);
    return { snap, log: [...snap.log] };
  } finally { delete context.__PPX_TEST; E.setBattleEnv(null); }
}
function statusEnv(user, foes, ally = null) {
  const mk = (p, s) => ({ ...p, s, stats: { ...p.stats }, type: [...p.type], moves: [...p.moves],
    hpNow: p.stats.hp, pp: {}, st: {}, fresh: true, ail: null, ailT: 0, entered: true, prot: false, prot2: false });
  const u = mk(user, 0), ds = foes.map(p => mk(p, 1)), a = ally ? mk(ally, 0) : null;
  const env = { turn: 2, teams: [[u, ...(a ? [a] : [])], ds],
    side: [{ tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }, { tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }],
    hazards: [{ rock: false, spikes: 0, toxic: 0, web: false }, { rock: false, spikes: 0, toxic: 0, web: false }],
    tr: 0, terrain: null, terrainTurns: 0, weatherTurns: 0, tacticHistory: [], future: [], _aiMemory: new Map() };
  E.setWeather('clear'); E.setBattleEnv(env); E.PPX.battleStart(env);
  return { u, ds, a, env };
}

test('배북이 성공하면 다음 상대 행동 전에 자뭉열매가 발동한다', () => {
  const { snap, log } = scripted({ item: '자뭉열매', foeAction: { move: '몸통박치기', target: '잠만보' } });
  const u = snap.units['잠만보'];
  assert.equal(u.stages.atk, 6);
  assert.equal(u.item, null);
  assert.equal(u.usedItem, '자뭉열매');
  const berry = log.findIndex(x => x.includes('자뭉열매') && x.includes('회복'));
  const hit = log.findIndex(x => x.includes('상대') && x.includes('몸통박치기'));
  assert.ok(berry >= 0 && hit > berry, log.join('\n'));
  assert.ok(u.hp > 200, log.join('\n'));
});

test('HP가 홀수면 배북 직후 열매가 절반 이하 조건을 못 채울 수 있다', () => {
  const { snap } = scripted({ item: '자뭉열매', maxHp: 401 });
  assert.equal(snap.units['잠만보'].hp, 201);
  assert.equal(snap.units['잠만보'].item, '자뭉열매');
  assert.equal(snap.units['잠만보'].stages.atk, 6);
});

test('무화열매는 먹보일 때 절반 이하, 아니면 1/4 이하에서 HP 1/3을 회복한다', () => {
  let r = scripted({ item: '무화열매', ability: '먹보' });
  assert.equal(r.snap.units['잠만보'].hp, 333);
  assert.equal(r.snap.units['잠만보'].item, null);
  r = scripted({ item: '무화열매', ability: '두꺼운지방' });
  assert.equal(r.snap.units['잠만보'].hp, 200);
  assert.equal(r.snap.units['잠만보'].item, '무화열매');
  r = scripted({ item: '무화열매', ability: '두꺼운지방', hp: 300 });
  assert.equal(r.snap.units['잠만보'].hp, 233);
  assert.equal(r.snap.units['잠만보'].item, null);
});

test('공격 하락 성격이 무화열매를 먹으면 혼란하고 마이페이스는 막는다', () => {
  const nature = { n: '차분', up: 'spd', dn: 'atk' };
  let r = scripted({ item: '무화열매', ability: '먹보', nature });
  assert.ok(r.snap.units['잠만보'].volatiles.confusion, r.log.join('\n'));
  r = scripted({ item: '무화열매', ability: '마이페이스', nature, hp: 300 });
  assert.equal(r.snap.units['잠만보'].item, null);
  assert.ok(!r.snap.units['잠만보'].volatiles.confusion);
});

test('긴장감은 배북 이후 회복 열매를 막고, 숙성은 회복량을 배로 한다', () => {
  for (const item of ['자뭉열매', '무화열매']) {
    const r = scripted({ item, ability: '먹보', foeAbility: '긴장감' });
    assert.equal(r.snap.units['잠만보'].hp, 200);
    assert.equal(r.snap.units['잠만보'].item, item);
    assert.ok(r.log.some(x => x.includes('긴장감')));
  }
  const r = scripted({ item: '자뭉열매', ability: '숙성' });
  assert.equal(r.snap.units['잠만보'].hp, 400);
  assert.equal(r.snap.units['잠만보'].item, null);
});

test('오랭열매는 비율이 아니라 HP 10을 회복한다', () => {
  const { snap } = scripted({ item: '오랭열매' });
  assert.equal(snap.units['잠만보'].hp, 210);
  assert.equal(snap.units['잠만보'].usedItem, '오랭열매');
});

test('배북은 HP 절반 이하나 공격 +6에서 실패하며 HP를 소모하지 않는다', () => {
  let r = scripted({ hp: 200 });
  assert.equal(r.snap.units['잠만보'].hp, 200);
  assert.equal(r.snap.units['잠만보'].stages.atk, 0);
  r = scripted({ stages: { atk: 6 } });
  assert.equal(r.snap.units['잠만보'].hp, 400);
  assert.equal(r.snap.units['잠만보'].stages.atk, 6);
});

test('배북 AI는 선공·열매 회복·트릭룸의 행동 순서와 긴장감을 반영한다', () => {
  const user = player('ai-sn', 143, '잠만보', ['배북', '누르기'], [400, 130, 100, 60, 110, 100], ['노말'], '두꺼운지방', '자뭉열매');
  const foe = player('ai-foe', 68, '상대', ['몸통박치기'], [400, 800, 120, 60, 120, 40], ['노말'], '노가드');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    const inc = E.calcDmg(ds[0], E.MV['몸통박치기'], u, 1, env).v;
    assert.ok(inc > 200 && inc < 285, `예상 공격 ${inc}`);
    assert.equal(E.statusPick(u, ds, null, env)?.n, '배북', '자뭉으로 회복한 뒤 느린 상대의 공격을 버팀');
    u.item = null;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '회복 없으면 위험');
    u.item = '무화열매';
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '먹보가 없으면 반피에 무화열매가 발동하지 않음');
    u.ability = '먹보'; u.nature = { n: '고집', up: 'atk', dn: 'spa' };
    assert.equal(E.statusPick(u, ds, null, env)?.n, '배북');
    u.nature = { n: '차분', up: 'spd', dn: 'atk' };
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '싫어하는 무화열매의 혼란을 피함');
    u.nature = { n: '고집', up: 'atk', dn: 'spa' }; u.item = '자뭉열매';
    ds[0].ability = '긴장감';
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북');
    ds[0].ability = '노가드'; ds[0].stats.spe = 150;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '먼저 발동한 열매를 중복 계산하지 않아 전개 후 저체력을 피함');
    env.tr = 5;
    assert.equal(E.statusPick(u, ds, null, env)?.n, '배북', '트릭룸에서는 느린 쪽이 먼저 사용');
    ds[0].stats.spe = 40;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '트릭룸에서 더 느린 상대가 먼저 공격');
  } finally { E.setBattleEnv(null); }
});

test('배북 AI는 선공기·천진·사용 불가능한 공격기를 확인한다', () => {
  const user = player('ai-sn', 143, '잠만보', ['배북', '누르기'], [400, 130, 100, 60, 110, 100], ['노말'], '두꺼운지방', '자뭉열매');
  const foe = player('ai-foe', 68, '상대', ['마하펀치'], [400, 800, 120, 60, 120, 40], ['격투'], '노가드');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '느려도 우선도 공격은 먼저 온다');
    ds[0].moves = ['몸통박치기']; ds[0].stats.atk = 80; ds[0].ability = '천진';
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '천진은 공격 랭크를 무시');
    ds[0].ability = '노가드'; u.pp['누르기'] = 0;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '쓸 물리 공격기가 없음');
  } finally { E.setBattleEnv(null); }
});

test('배북 AI는 단일 공격기 없이 유효한 광역기만 있어도 전개를 고려한다', () => {
  const user = player('ai-spread', 143, '잠만보', ['배북', '지진'], [400, 150, 100, 60, 110, 100], ['노말'], '두꺼운지방', '자뭉열매');
  const foe = player('ai-fire', 38, '상대', ['몸통박치기'], [600, 80, 120, 60, 120, 40], ['불꽃'], '노가드');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    assert.equal(E.chooseMove(u, ds, env).m.n, '지진');
    assert.equal(E.statusPick(u, ds, null, env)?.n, '배북');
    ds[0].type = ['비행'];
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '면역이면 전개한 뒤 공격할 수 없음');
  } finally { E.setBattleEnv(null); }
});

test('정상 AI 더블 턴에서도 배북을 선택하고 자뭉열매를 소비한다', () => {
  const userStats = { hp: 400, atk: 130, def: 100, spa: 60, spd: 110, spe: 100 };
  const foeStats = { hp: 400, atk: 800, def: 120, spa: 60, spd: 120, spe: 40 };
  const { snap, log } = scripted({ item: '자뭉열매', auto: true, userMoves: ['배북', '누르기'], userStats, foeStats });
  assert.equal(snap.units['잠만보'].lastMove, '배북', log.join('\n'));
  assert.equal(snap.units['잠만보'].stages.atk, 6);
  assert.equal(snap.units['잠만보'].usedItem, '자뭉열매');
});

test('매직룸 동안 열매가 막히고 종료되면 체력 조건에 따라 즉시 발동한다', () => {
  const blocked = scripted({ item: '자뭉열매', global: { pseudo: { magicRoom: 2 } } });
  assert.equal(blocked.snap.units['잠만보'].hp, 200);
  assert.equal(blocked.snap.units['잠만보'].usedItem, null);
  assert.ok(!blocked.log.some(x => x.includes('잠만보') && x.includes('자뭉열매') && x.includes('회복')));

  const ended = scripted({ item: '자뭉열매', global: { pseudo: { magicRoom: 1 } } });
  assert.equal(ended.snap.units['잠만보'].hp, 300, ended.log.join('\n'));
  assert.equal(ended.snap.units['잠만보'].usedItem, '자뭉열매');
  const end = ended.log.findIndex(x => x.includes('매직룸') && x.includes('사라졌다'));
  const berry = ended.log.findIndex(x => x.includes('잠만보') && x.includes('자뭉열매') && x.includes('회복'));
  assert.ok(end >= 0 && berry > end, ended.log.join('\n'));
});

test('쾌청의 수확은 되찾은 열매가 조건을 만족하면 턴 종료 중 즉시 다시 먹는다', () => {
  const { snap, log } = scripted({ item: '자뭉열매', ability: '수확', hp: 300, global: { weather: 'sun' } });
  assert.equal(snap.units['잠만보'].hp, 300, log.join('\n'));
  assert.equal(snap.units['잠만보'].item, null);
  assert.equal(log.filter(x => x.includes('잠만보') && x.includes('자뭉열매') && x.includes('회복')).length, 2);
  assert.ok(log.some(x => x.includes('잠만보의 수확')));
});

test('되새김질은 열매를 먹은 다음 턴 끝에 효과를 한 번 더 적용한다', () => {
  const { snap, log } = scripted({
    item: '자뭉열매', ability: '되새김질', maxTurn: 2,
    script: [{ '잠만보': 'move:배북' }, {}],
  });
  assert.equal(snap.units['잠만보'].hp, 400, log.join('\n'));
  assert.equal(snap.units['잠만보'].item, null);
  assert.equal(log.filter(x => x.includes('잠만보의 되새김질')).length, 1);
  assert.equal(log.filter(x => x.includes('잠만보') && x.includes('자뭉열매') && x.includes('회복')).length, 2);
});

test('홀수 HP에서 모래바람에 반피 이하가 되면 화상 피해 전에 자뭉열매를 먹는다', () => {
  const { snap, log } = scripted({
    item: '자뭉열매', maxHp: 401, status: 'brn', global: { weather: 'sand' },
  });
  assert.equal(snap.units['잠만보'].hp, 251, log.join('\n'));
  const sand = log.findIndex(x => x.includes('잠만보') && x.includes('모래바람'));
  const berry = log.findIndex(x => x.includes('잠만보') && x.includes('자뭉열매') && x.includes('회복'));
  const burn = log.findIndex(x => x.includes('잠만보') && x.includes('화상 데미지'));
  assert.ok(sand >= 0 && berry > sand && burn > berry, log.join('\n'));
});

test('연속 공격은 각 타격 사이에 회복 열매를 확인한다', () => {
  const options = {
    hp: 201, foeMoves: ['더블어택'],
    foeStats: { hp: 400, atk: 620, def: 120, spa: 60, spd: 120, spe: 50 },
    script: { '상대': { move: '더블어택', target: '잠만보' } },
  };
  const noBerry = scripted(options);
  const berry = scripted({ ...options, item: '자뭉열매' });
  assert.equal(noBerry.snap.units['잠만보'].hp, 0, noBerry.log.join('\n'));
  assert.ok(berry.snap.units['잠만보'].hp > 0, berry.log.join('\n'));
  assert.equal(berry.snap.units['잠만보'].usedItem, '자뭉열매');
  assert.ok(berry.log.some(x => x.includes('2회 연속 공격')));
});

test('배북 AI는 독 피해, 매직룸, 다단히트 위협을 고려한다', () => {
  const user = player('ai-sn', 143, '잠만보', ['배북', '누르기'], [400, 130, 100, 60, 110, 100], ['노말'], '두꺼운지방', '자뭉열매');
  const foe = player('ai-foe', 68, '상대', ['몸통박치기'], [400, 1000, 120, 60, 120, 40], ['노말'], '노가드');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    const damage = E.calcDmg(ds[0], E.MV['몸통박치기'], u, 1, env).v;
    assert.ok(damage < 285 && damage + 50 >= 285, String(damage));
    assert.equal(E.statusPick(u, ds, null, env)?.n, '배북');
    u.ail = 'psn';
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '독 피해까지 감안하면 위험');
    u.ail = null; env.mroom = 3;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '매직룸에서 열매가 발동하지 않음');
    env.mroom = 0;
    ds[0].moves = ['더블어택']; ds[0].stats.atk = 1000;
    const hit = E.calcDmg(ds[0], E.MV['더블어택'], u, 1, env).v;
    assert.ok(hit < 285 && hit * 2 >= 285, String(hit));
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북', '두 타격을 합치면 전개 후 생존 불가');
  } finally { E.setBattleEnv(null); }
});

test('배북 AI는 지금 확실하게 끝낼 수 있는 상대보다 강화를 우선하지 않는다', () => {
  const user = player('ai-sn', 143, '잠만보', ['배북', '누르기'], [400, 150, 100, 60, 110, 100], ['노말'], '두꺼운지방', '자뭉열매');
  const foe = player('ai-foe', 68, '상대', ['몸통박치기'], [400, 80, 120, 60, 120, 40], ['노말'], '노가드');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    assert.equal(E.statusPick(u, ds, null, env)?.n, '배북');
    ds[0].hpNow = 30;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북');
    assert.equal(E.chooseMove(u, ds, env).m.n, '누르기');
  } finally { E.setBattleEnv(null); }
});

test('배북 AI는 강화된 지진의 아군 피해를 감점하고 텔레파시 면역을 인정한다', () => {
  const user = player('ai-sn', 143, '잠만보', ['배북', '지진'], [400, 150, 100, 60, 110, 100], ['노말'], '두꺼운지방', '자뭉열매');
  const foe = player('ai-foe', 68, '상대', ['몸통박치기'], [300, 80, 120, 60, 120, 40], ['노말'], '노가드');
  const ally = player('ai-ally', 25, '아군', ['몸통박치기'], [200, 80, 40, 60, 100, 80], ['전기'], '정전기');
  const { u, ds, a, env } = statusEnv(user, [foe], ally);
  try {
    assert.notEqual(E.statusPick(u, ds, a, env)?.n, '배북', '강화 지진이 아군에게 더 위험');
    a.ability = '텔레파시';
    assert.equal(E.statusPick(u, ds, a, env)?.n, '배북', '텔레파시는 아군 지진을 무효화');
    a.ability = '정전기'; a.type = ['비행'];
    assert.equal(E.statusPick(u, ds, a, env)?.n, '배북', '비행 타입도 지진에 면역');
  } finally { E.setBattleEnv(null); }
});

test('실전에서 저주는 잠만보의 공격·방어를 높이고 스피드를 낮춘다', () => {
  const { snap, log } = scripted({ move: '저주' });
  const stages = snap.units['잠만보'].stages;
  assert.equal(stages.atk, 1, log.join('\n'));
  assert.equal(stages.def, 1);
  assert.equal(stages.spe, -1);
});

test('하품은 즉시 잠재우지 않고 다음 턴 끝에 잠들게 하며 불면에 막힌다', () => {
  const actions = [{ '잠만보': { move: '하품', target: '상대' } }, {}];
  let r = scripted({ move: '하품', maxTurn: 1, script: actions });
  assert.equal(r.snap.units['상대'].status, null, r.log.join('\n'));
  assert.ok(r.log.some(x => x.includes('상대') && x.includes('졸음')));
  r = scripted({ move: '하품', maxTurn: 2, script: actions });
  assert.equal(r.snap.units['상대'].status, 'slp', r.log.join('\n'));
  r = scripted({ move: '하품', maxTurn: 2, script: actions, foeAbility: '불면' });
  assert.equal(r.snap.units['상대'].status, null, r.log.join('\n'));
});

test('돌격조끼를 장착한 잠만보는 실제 특수 공격 피해가 줄어든다', () => {
  const options = {
    foeMoves: ['__물_spec_80'],
    foeStats: { hp: 400, atk: 60, def: 120, spa: 200, spd: 120, spe: 50 },
    script: { '상대': { move: '__물_spec_80', target: '잠만보' } },
  };
  const noVest = scripted(options);
  const vest = scripted({ ...options, item: '돌격조끼' });
  assert.ok(vest.snap.units['잠만보'].hp > noVest.snap.units['잠만보'].hp,
    `${noVest.snap.units['잠만보'].hp} vs ${vest.snap.units['잠만보'].hp}`);
});

test('실전 지진은 땅에 닿은 아군에게도 피해를 주지만 텔레파시는 보호한다', () => {
  const options = { move: '지진', allyType: ['전기'] };
  const ordinary = scripted({ ...options, allyAbility: '정전기' });
  const telepathy = scripted({ ...options, allyAbility: '텔레파시' });
  assert.ok(ordinary.snap.units['아군'].hp < 500, ordinary.log.join('\n'));
  assert.equal(telepathy.snap.units['아군'].hp, 500, telepathy.log.join('\n'));
  assert.ok(telepathy.snap.units['상대'].hp < ordinary.snap.units['상대'].hp,
    '텔레파시 아군이 공격 대상에서 빠지면 1인 대상 지진이 된다');
});

test('배북 AI는 모래바람·씨뿌리기·소금절이의 턴 종료 피해도 고려한다', () => {
  const user = player('ai-sn', 143, '잠만보', ['배북', '누르기'], [400, 130, 100, 60, 110, 100], ['노말'], '두꺼운지방', '자뭉열매');
  const foe = player('ai-foe', 68, '상대', ['몸통박치기'], [400, 1000, 120, 60, 120, 40], ['노말'], '노가드');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    assert.equal(E.statusPick(u, ds, null, env)?.n, '배북');
    E.setWeather('sand');
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북');
    E.setWeather('clear'); u.seedSource = ds[0];
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북');
    u.seedSource = null; u.saltCure = true;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '배북');
    u.ability = '매직가드';
    assert.equal(E.statusPick(u, ds, null, env)?.n, '배북', '매직가드는 잔여 피해를 막는다');
  } finally { E.setWeather('clear'); E.setBattleEnv(null); }
});

test('매직룸 종료로 돌아온 열매는 대기 중 발동하지 않고 재등장 후 발동한다', () => {
  const actions = [
    { '잠만보': 'move:배북' },
    { '잠만보': 'switch:0' },
    { '후보': 'switch:0' },
  ];
  const options = { item: '자뭉열매', hp: 300, reserve: true, global: { pseudo: { magicRoom: 2 } }, script: actions };
  const waiting = scripted({ ...options, maxTurn: 2 });
  assert.equal(waiting.snap.units['잠만보'].active, false, waiting.log.join('\n'));
  assert.equal(waiting.snap.units['잠만보'].hp, 100);
  assert.equal(waiting.snap.units['잠만보'].item, '자뭉열매');
  assert.equal(waiting.snap.units['잠만보'].usedItem, null);
  const returned = scripted({ ...options, maxTurn: 3 });
  assert.equal(returned.snap.units['잠만보'].active, true, returned.log.join('\n'));
  assert.equal(returned.snap.units['잠만보'].hp, 200);
  assert.equal(returned.snap.units['잠만보'].item, null);
  assert.equal(returned.snap.units['잠만보'].usedItem, '자뭉열매');
});
