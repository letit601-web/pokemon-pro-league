import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 백솜모카의 학습·코칭·아이템과 실제 더블배틀 지원을 함께 검증한다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,eldegossPlan,eldegossItemPref,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},ITM,DEX,MV,LEARN,EGG,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

function setup(ids = [829, 25, 4, 7, 6, 1], level = 50, seedValue = 7) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === 8);
  club.counsel = 0;
  const players = ids.map(id => {
    const p = E.makePlayer(E.toSpec(E.DEX.get(id), club.generation), club, level);
    club.players.push(p);
    if (id === 829) assert.equal(E.evolvePlayer(p, save.season), true);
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
  p.nature = { n: '노력', up: null, dn: null };
  p.stats = E.levelStats(p.baseStats, p.level, p.nature);
  p.moves = ['방어', '노래하기', '하이퍼보이스', '리프스톰'];
  p.learned = [...new Set([...(p.learned || []), ...p.moves])];
  p.item = '오카열매';
  chooseAbility(p, '재생력');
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
  const opponent = save.clubs[0];
  opponent.players = Array.from({ length: count }, (_, i) => player(
    'known-foe-' + i, 143, '상대' + i, moves,
    [350, 120, 110, 120, 110, 70], types, '면역',
  ));
  return opponent;
}

test('꼬모카 유전기 두 종류와 애교부리기 TM이 백솜모카까지 이어진다', () => {
  for (const dex of [829, 830]) {
    for (const name of ['수면가루', '씨뿌리기']) {
      assert.ok(E.EGG.get(dex).includes(name), `${dex}의 ${name} 유전기 누락`);
    }
    assert.ok(E.LEARN.get(dex).tm.includes('애교부리기'));
  }
  assert.ok(E.LEARN.get(830).lv.some(([n, lv]) => n === '코튼가드' && lv === 52));
  assert.equal(E.MV['수면가루'].q, 75);
  assert.equal(E.MV['씨뿌리기'].q, 90);
  assert.ok(!(E.EGG.get(25) || []).includes('씨뿌리기'), '다른 종족에게 유전기가 새지 않는다');
});

test('별도의 수면 담당이 없는 Lv.50 팀에서는 지원 3칸과 회복 도구를 선택한다', () => {
  const { save, club, players: [p] } = setup([829, 25, 4, 7, 6]);
  setUserExample(p);
  const stats = { ...p.stats }, nature = { ...p.nature };
  assert.ok(!p.lockedMoves, '표시 기호는 수동 고정이 아니다');
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], ['수면가루', '씨뿌리기', '기가드레인', '방어']);
  assert.equal(p.item, '먹다남은음식');
  assert.equal(p.ability, '재생력');
  assert.deepEqual({ ...p.stats }, stats);
  assert.deepEqual({ ...p.nature }, nature);
  assert.ok(['수면가루', '씨뿌리기', '기가드레인', '방어'].every(n => p.learned.includes(n)));
  const report = club.counselReport.lines.find(s => s.startsWith(p.name));
  assert.match(report, /유전기술로 배운 기술:.*수면가루.*씨뿌리기/);
  assert.match(report, /기술머신으로 배운 기술:.*기가드레인/);
  assert.ok(club.counselReport.advice.some(s => s.includes('수면가루') && s.includes('방진')));
  assert.ok(club.counselReport.advice.some(s => s.includes('씨뿌리기') && s.includes('풀 타입')));
});

test('여러 시드에서 지원형이 유지되고 기술 네 칸과 팀 아이템 중복 제한을 지킨다', () => {
  for (let s = 1; s <= 12; s++) {
    const { save, club, players: [p] } = setup([829, 25, 4, 7, 6], 50, s);
    setUserExample(p);
    E.coachBrief(club, save.season);
    assert.equal(p.moves.length, 4);
    assert.equal(new Set(p.moves).size, 4);
    assert.ok(p.moves.includes('수면가루') && p.moves.includes('씨뿌리기'));
    assert.ok(p.moves.includes('기가드레인'));
    assert.equal(p.moves.filter(n => E.MV[n].c !== 'x').length, 1);
    const items = club.players.map(q => q.item).filter(Boolean);
    assert.equal(new Set(items).size, items.length);
  }
});

test('기술 수동 고정은 건드리지 않고 불필요한 유전기를 가르치지 않는다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  const fixed = ['방어', '노래하기', '하이퍼보이스', '리프스톰'];
  lock(p, fixed);
  assert.ok(!p.learned.includes('수면가루') && !p.learned.includes('씨뿌리기'));
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], fixed);
  assert.deepEqual([...p.lockedMoves], fixed);
  assert.ok(!p.learned.includes('수면가루') && !p.learned.includes('씨뿌리기'));
  assert.ok(!['구애머리띠', '구애안경', '구애머플러', '돌격조끼'].includes(p.item));
  assert.ok(club.counselReport.advice.some(s => s.includes('수동 고정')));
});

test('신규 기술 교육을 끈 저레벨 코칭은 TM·유전기·미래 레벨 기술을 주입하지 않는다', () => {
  const { club, players: [p] } = setup([829], 38);
  assert.equal(p.dex, 830);
  assert.ok(!p.learned.includes('코튼가드'));
  for (const n of ['기가드레인', '애교부리기', '수면가루', '씨뿌리기']) assert.ok(!p.learned.includes(n));
  E.coachClub(club, false);
  for (const n of ['코튼가드', '기가드레인', '애교부리기', '수면가루', '씨뿌리기']) {
    assert.ok(!p.learned.includes(n), `${n}을(를) 공짜로 습득하면 안 된다`);
    assert.ok(!p.moves.includes(n));
  }
  assert.ok(p.moves.some(n => E.MV[n].c !== 'x'));
  assert.equal(E.moveAccessFor(p, '코튼가드').ok, false);
  p.level = 50;
  E.learnByLevel(p, true);
  assert.ok(p.learned.includes('코튼가드'), '게임의 Lv.50 상위 레벨 기술 규칙');
  assert.equal(E.moveAccessFor(p, '코튼가드').ok, true);
  assert.equal(E.moveAccessFor(p, '씨뿌리기').ok, true, '정식 유전기 후보');
  assert.equal(E.moveAccessFor(p, '애교부리기').ok, true, '정식 TM 후보');
});

test('이미 배운 유전기는 신규 교육을 끄더라도 선택 후보로 유지한다', () => {
  const { club, players: [p] } = setup([829], 38);
  p.learned.push('수면가루', '씨뿌리기');
  E.coachClub(club, false);
  assert.ok(p.moves.includes('수면가루') && p.moves.includes('씨뿌리기'));
  assert.ok(!p.moves.includes('기가드레인'));
});

test('확인된 상대가 물리 위주면 코튼가드형과 울퉁불퉁멧을 고려한다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  addOpponents(save, ['몸통박치기', '누르기']);
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('코튼가드'), p.moves.join('/'));
  assert.ok(p.moves.includes('기가드레인') && p.moves.includes('씨뿌리기'));
  assert.equal(p.item, '울퉁불퉁멧');
  assert.ok(club.counselReport.advice.some(s => s.includes('코튼가드') && s.includes('특수 피해')));
});

test('풀 상대가 대부분이면 풀 면역 상태기 대신 보조와 벌레 공격을 보완한다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  addOpponents(save, ['에너지볼'], ['풀']);
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('애교부리기'), p.moves.join('/'));
  assert.ok(p.moves.includes('꽃가루경단'));
  assert.ok(!p.moves.includes('씨뿌리기') && !p.moves.includes('수면가루'));
});

test('탈출팩·재생력·교체 후보가 있으면 리프스톰 피벗형을 유지한다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  p.item = '탈출팩';
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], ['리프스톰', '수면가루', '광합성', '씨뿌리기']);
  assert.equal(p.item, '탈출팩');
  assert.equal(p.ability, '재생력');
  assert.ok(club.counselReport.advice.some(s => s.includes('탈출팩') && s.includes('후보') && s.includes('재생력')));
});

test('수동 리프스톰 지원형도 아이템 평가 시 실제 피벗 시너지를 반영한다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  lock(p, ['리프스톰', '수면가루', '광합성', '애교부리기']);
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], ['리프스톰', '수면가루', '광합성', '애교부리기']);
  assert.equal(p.item, '탈출팩');
  const list = E.ITM.rankPlayer(p, E.ITM.planClub(club).team).list;
  for (const id of ['구애머리띠', '구애안경', '구애머플러', '돌격조끼']) {
    assert.ok(list.find(x => x.id === id).na, id + '은 지원형 배치에 추천하지 않음');
  }
});

test('교체 후보가 부족하면 탈출팩 피벗을 강요하지 않는다', () => {
  const { save, club, players: [p] } = setup([829, 25]);
  setUserExample(p);
  p.item = '탈출팩';
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('기가드레인') && p.moves.includes('씨뿌리기'));
  assert.notEqual(p.item, '탈출팩');
  assert.notEqual(E.eldegossItemPref(p, club.players).primary, '탈출팩');
});

test('코칭은 솜털과 성격을 임의로 재설정하지 않고 맡은 도우미를 반영한다', () => {
  const { club, players: [p] } = setup();
  chooseAbility(p, '솜털');
  const nature = { ...p.nature }, before = { ...p.stats };
  E.coachClub(club, true);
  assert.equal(p.ability, '솜털');
  assert.deepEqual({ ...p.nature }, nature);
  assert.deepEqual({ ...p.stats }, before);
  const legal = new Set(['수면가루', '씨뿌리기', '기가드레인', '도우미', '방어']);
  assert.ok(E.eldegossPlan(p, club.players, legal, '도우미').moves.includes('도우미'));
});

test('두 백솜모카도 구단 내 아이템을 중복하지 않는다', () => {
  const { save, club, players: [a, b] } = setup([829, 829, 25, 4, 7, 6]);
  setUserExample(a); setUserExample(b);
  E.coachBrief(club, save.season);
  const items = club.players.map(p => p.item).filter(Boolean);
  assert.equal(new Set(items).size, items.length);
  assert.notEqual(a.item, b.item);
  assert.ok([a.item, b.item].includes('먹다남은음식'));
  for (const p of [a, b]) assert.ok(!['구애머리띠', '구애안경', '구애머플러', '돌격조끼'].includes(p.item));
});

const ELD = player('e', 830, '백솜모카', ['코튼가드'], [240, 80, 120, 100, 140, 110], ['풀'], '재생력');
const ALLY = player('a', 6, '아군', ['몸통박치기'], [500, 100, 120, 100, 120, 90], ['불꽃'], '맹화');
const BENCH = player('b', 3, '후보', ['몸통박치기'], [500, 100, 120, 100, 120, 80], ['풀'], '심록');
const FOE = player('f', 143, '상대', ['몸통박치기'], [500, 100, 120, 100, 120, 70], ['물'], '노가드');
const FOE2 = player('g', 68, '상대2', ['몸통박치기'], [500, 100, 120, 100, 120, 65], ['격투'], '노가드');

function scripted({
  move = '코튼가드', item = null, ability = '재생력', hp = 180, stages = {},
  reserve = true, foeType = ['물'], foeAbility = '노가드', foeItem = null,
  foeVolatiles = {}, foeStages = {}, foe2 = false, script, auto = false,
  userStats = ELD.stats, userMoves = [move], foeStats = FOE.stats, foeMoves = FOE.moves,
  allyAbility = ALLY.ability, allyHp = ALLY.stats.hp, seedValue = 7,
} = {}) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = [ELD, ALLY, ...(reserve ? [BENCH] : [])];
  away.players = [FOE, ...(foe2 ? [FOE2] : [])];
  context.__PPX_TEST = {
    maxTurn: 1,
    specs: {
      e: { name: ELD.name, stats: userStats, types: ['풀'], ability, item, hp, stages, moves: userMoves },
      a: { name: ALLY.name, stats: ALLY.stats, types: ALLY.type, ability: allyAbility, hp: allyHp, moves: ALLY.moves },
      b: { name: BENCH.name, stats: BENCH.stats, types: BENCH.type, ability: BENCH.ability, moves: BENCH.moves },
      f: { name: FOE.name, stats: foeStats, types: foeType, ability: foeAbility, item: foeItem, stages: foeStages, volatiles: foeVolatiles, moves: foeMoves },
      g: { name: FOE2.name, stats: FOE2.stats, types: FOE2.type, ability: FOE2.ability, moves: FOE2.moves },
    },
    script: auto ? undefined : [script || { [ELD.name]: 'move:' + move }],
  };
  try {
    const result = E.battle(home, away);
    const snap = context.__PPX_TEST.snap;
    assert.ok(snap, '실전 턴 스냅샷이 필요하다');
    return { result, snap, log: [...snap.log] };
  } finally {
    delete context.__PPX_TEST;
  }
}

test('실전 코튼가드는 방어 +3이고 +6에서 더 올라가지 않는다', () => {
  let { snap } = scripted();
  assert.equal(snap.units['백솜모카'].stages.def, 3);
  assert.equal(snap.units['백솜모카'].stages.spd, 0);
  ({ snap } = scripted({ stages: { def: 4 } }));
  assert.equal(snap.units['백솜모카'].stages.def, 6);
  const max = scripted({ stages: { def: 6 } });
  assert.equal(max.snap.units['백솜모카'].stages.def, 6);
  assert.ok(max.log.some(s => s.includes('실패')));
});

test('실전 리프스톰 → 탈출팩 → 재생력은 능력 저하 후 실제 교체할 때 발동한다', () => {
  const { snap, log } = scripted({ move: '리프스톰', item: '탈출팩', hp: 120 });
  const u = snap.units['백솜모카'];
  assert.equal(u.hp, 200, '최대 HP 240의 1/3인 80 회복');
  assert.equal(u.active, false);
  assert.equal(u.item, null);
  assert.equal(u.stages.spa, 0, '교체로 능력 저하 초기화');
  assert.equal(snap.units['후보'].active, true);
  assert.ok(log.some(s => s.includes('리프스톰')));
  assert.ok(log.some(s => s.includes('탈출팩')));
  assert.ok(log.some(s => s.includes('재생력')));
});

test('후보가 없으면 탈출팩을 소모하지 않고 재생력도 발동하지 않는다', () => {
  const { snap, log } = scripted({ move: '리프스톰', item: '탈출팩', hp: 120, reserve: false });
  const u = snap.units['백솜모카'];
  assert.equal(u.active, true);
  assert.equal(u.item, '탈출팩');
  assert.equal(u.hp, 120);
  assert.equal(u.stages.spa, -2);
  assert.ok(!log.some(s => s.includes('재생력') || s.includes('탈출팩!')));
});

test('초식 면역·방어·특공 최저치에서는 리프스톰으로 탈출팩이 발동하지 않는다', () => {
  for (const options of [
    { foeAbility: '초식' },
    { foeVolatiles: { protect: {} } },
    { stages: { spa: -6 } },
  ]) {
    const { snap, log } = scripted({ move: '리프스톰', item: '탈출팩', hp: 120, ...options });
    const u = snap.units['백솜모카'];
    assert.equal(u.active, true, JSON.stringify(options));
    assert.equal(u.item, '탈출팩');
    assert.equal(u.hp, 120);
    assert.ok(!log.some(s => s.includes('탈출팩!') || s.includes('재생력')));
  }
});

test('수면가루는 풀·방진고글·방진 특성에 막히고 일반 대상은 잠든다', () => {
  const normal = scripted({ move: '수면가루', stages: { acc: 6 }, foeAbility: '면역' });
  assert.equal(normal.snap.units['상대'].status, 'slp');
  for (const options of [
    { foeType: ['풀'], foeAbility: '면역' },
    { foeItem: '방진고글', foeAbility: '면역' },
    { foeAbility: '방진' },
  ]) {
    const { snap } = scripted({ move: '수면가루', stages: { acc: 6 }, ...options });
    assert.equal(snap.units['상대'].status, null, JSON.stringify(options));
  }
});

test('씨뿌리기는 풀 타입 상대에 실패하고, 일반 대상의 HP를 흡수한다', () => {
  const normal = scripted({ move: '씨뿌리기', hp: 120, foeAbility: '노가드' });
  assert.equal(normal.snap.units['상대'].hp, 438, '최대 HP 500의 1/8 피해');
  assert.equal(normal.snap.units['백솜모카'].hp, 182, '흡수한 양만큼 회복');
  const grass = scripted({ move: '씨뿌리기', hp: 120, foeType: ['풀'] });
  assert.equal(grass.snap.units['상대'].hp, 500);
  assert.equal(grass.snap.units['백솜모카'].hp, 120);
});

test('씨뿌리기는 명중률과 회피 랭크를 실제로 반영한다', () => {
  let missed;
  for (let s = 1; s <= 20 && !missed; s++) {
    const r = scripted({ move: '씨뿌리기', hp: 120, foeAbility: '면역', stages: { acc: -6 }, seedValue: s });
    if (r.log.some(x => x.includes('씨뿌리기가 빗나갔다'))) missed = r;
  }
  assert.ok(missed, '명중 랭크가 낮으면 씨뿌리기는 빗나갈 수 있어야 한다');
  assert.equal(missed.snap.units['상대'].hp, 500);
  assert.equal(missed.snap.units['백솜모카'].hp, 120);
});

test('솜털은 맞은 포켓몬 외 상대 둘과 아군의 스피드도 낮춘다', () => {
  const { snap, log } = scripted({
    ability: '솜털', foe2: true,
    script: { '상대': { move: '몸통박치기', target: '백솜모카' } },
  });
  assert.equal(snap.units['백솜모카'].stages.spe, 0);
  for (const n of ['아군', '상대', '상대2']) assert.equal(snap.units[n].stages.spe, -1, n);
  assert.ok(log.some(s => s.includes('솜털') && s.includes('아군')));
});

function statusEnv(user, foes) {
  const mk = (p, s) => ({ ...p, s, stats: { ...p.stats }, type: [...p.type], moves: [...p.moves],
    hpNow: p.stats.hp, pp: {}, st: {}, fresh: true, ail: null, ailT: 0, entered: true, prot: false, prot2: false });
  const u = mk(user, 0), ds = foes.map(p => mk(p, 1));
  const env = { turn: 2, teams: [[u], ds],
    side: [{ tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }, { tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }],
    hazards: [{ rock: false, spikes: 0, toxic: 0, web: false }, { rock: false, spikes: 0, toxic: 0, web: false }],
    tr: 0, terrain: null, terrainTurns: 0, weatherTurns: 0, tacticHistory: [], future: [], _aiMemory: new Map() };
  E.setBattleEnv(env);
  E.PPX.battleStart(env);
  return { u, ds, env };
}

test('코튼가드 AI는 물리 위협에 전개하지만 특수 공격이나 방어 +6에서는 쓰지 않는다', () => {
  const user = player('ai-e', 830, '백솜모카', ['코튼가드', '기가드레인'], [400, 60, 100, 70, 150, 90], ['풀'], '재생력');
  const physical = player('ai-p', 68, '물리 상대', ['인파이트'], [900, 250, 200, 80, 250, 50], ['격투'], '노가드');
  const { u, ds, env } = statusEnv(user, [physical]);
  try {
    assert.equal(E.statusPick(u, ds, null, env)?.n, '코튼가드');
    u.st.def = 6;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '코튼가드');
    u.st.def = 0;
    ds[0].moves = ['화염방사'];
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '코튼가드');
    ds[0].moves = ['인파이트'];
    u.hpNow = 50;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '코튼가드');
  } finally { E.setBattleEnv(null); }
});

test('수면가루 AI는 면역 상대를 피하고 유효한 다른 상대를 고른다', () => {
  const user = player('ai-s', 830, '백솜모카', ['수면가루', '나뭇잎'], [400, 40, 140, 70, 140, 100], ['풀'], '재생력');
  const grass = player('ai-grass', 3, '풀 상대', ['몸통박치기'], [900, 260, 200, 80, 200, 80], ['풀'], '심록');
  const valid = player('ai-valid', 68, '유효 상대', ['몸통박치기'], [900, 220, 200, 80, 200, 70], ['격투'], '노가드');
  const { u, ds, env } = statusEnv(user, [grass, valid]);
  try {
    const pick = E.statusPick(u, ds, null, env);
    assert.equal(pick?.n, '수면가루');
    assert.equal(pick?._target?.id, 'ai-valid');
    ds[1].item = '방진고글';
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '수면가루');
    ds[1].item = null; ds[1].ability = '방진';
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '수면가루');
  } finally { E.setBattleEnv(null); }
});

test('다른 종의 기존 유전기 자동 배정 관행은 바꾸지 않는다', () => {
  const { club, players: [p] } = setup([7], 20);
  assert.ok(E.EGG.get(7).includes('아쿠아제트'));
  assert.ok(!p.learned.includes('아쿠아제트'));
  E.coachClub(club, false);
  assert.ok(p.learned.includes('아쿠아제트'));
  assert.ok(p.moves.includes('아쿠아제트'));
});

test('기술을 네 개 미만으로 수동 고정한 경우에도 강제로 채우지 않는다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  lock(p, ['방어', '노래하기']);
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], ['방어', '노래하기']);
  assert.deepEqual([...p.lockedMoves], ['방어', '노래하기']);
});

test('리프스톰이 빗나가면 능력 저하·탈출팩·재생력이 발생하지 않는다', () => {
  let missed;
  for (let s = 1; s <= 20 && !missed; s++) {
    const r = scripted({ move: '리프스톰', item: '탈출팩', hp: 120, stages: { acc: -6 }, foeAbility: '면역', seedValue: s });
    if (r.log.some(x => x.includes('맞지 않았다'))) missed = r;
  }
  assert.ok(missed, '명중이 낮아진 리프스톰이 빗나가는 사례');
  const u = missed.snap.units['백솜모카'];
  assert.equal(u.active, true);
  assert.equal(u.item, '탈출팩');
  assert.equal(u.hp, 120);
  assert.equal(u.stages.spa, 0);
  assert.equal(missed.snap.units['상대'].hp, 500);
  assert.ok(!missed.log.some(s => s.includes('탈출팩!') || s.includes('재생력')));
});

test('대타를 맞힌 리프스톰도 사용자의 특공 하락과 탈출팩을 일으킨다', () => {
  const { snap, log } = scripted({
    move: '리프스톰', item: '탈출팩', hp: 120,
    foeVolatiles: { substitute: { data: { hp: 500 } } },
  });
  assert.equal(snap.units['상대'].hp, 500);
  assert.ok(snap.units['상대'].volatiles.substitute.hp < 500);
  assert.equal(snap.units['백솜모카'].active, false);
  assert.equal(snap.units['백솜모카'].hp, 200);
  assert.ok(log.some(s => s.includes('탈출팩')));
});

test('초식은 수면가루와 씨뿌리기를 막고 공격을 1단계 올린다', () => {
  for (const move of ['수면가루', '씨뿌리기']) {
    const { snap, log } = scripted({ move, hp: 120, stages: { acc: 6 }, foeAbility: '초식' });
    assert.equal(snap.units['상대'].status, null, move);
    assert.equal(snap.units['상대'].hp, 500, move);
    assert.equal(snap.units['상대'].stages.atk, 1, move);
    assert.equal(snap.units['백솜모카'].hp, 120, move);
    assert.ok(log.some(s => s.includes('초식')), move);
  }
});

test('가루 면역 도구·방진은 씨뿌리기 자체를 막지 않는다', () => {
  for (const options of [{ foeItem: '방진고글', foeAbility: '면역' }, { foeAbility: '방진' }]) {
    const { snap } = scripted({ move: '씨뿌리기', hp: 120, stages: { acc: 6 }, ...options });
    assert.equal(snap.units['상대'].hp, 438, JSON.stringify(options));
    assert.equal(snap.units['백솜모카'].hp, 182);
  }
});

test('틀깨기로 얻은 가루 면역 관통은 실제 기술 실행에도 적용된다', () => {
  for (const [move, foeAbility] of [['수면가루', '방진'], ['수면가루', '초식'], ['씨뿌리기', '초식']]) {
    const { snap } = scripted({ move, ability: '틀깨기', hp: 120, stages: { acc: 6 }, foeAbility });
    assert.equal(snap.units['상대'].stages.atk, 0, move + foeAbility);
    if (move === '수면가루') assert.equal(snap.units['상대'].status, 'slp', foeAbility);
    else assert.equal(snap.units['상대'].hp, 438, foeAbility);
  }
});

test('씨뿌리기 AI는 풀·초식·이미 씨가 심긴 상대를 피하고 유효 대상을 지정한다', () => {
  const user = player('ai-seed', 830, '백솜모카', ['씨뿌리기', '나뭇잎'], [400, 40, 140, 70, 140, 100], ['풀'], '재생력');
  const grass = player('ai-grass', 3, '풀 상대', ['몸통박치기'], [900, 260, 200, 80, 200, 80], ['풀'], '심록');
  const valid = player('ai-valid', 68, '유효 상대', ['몸통박치기'], [900, 220, 200, 80, 200, 70], ['격투'], '초식');
  const { u, ds, env } = statusEnv(user, [grass, valid]);
  try {
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '씨뿌리기');
    ds[1].ability = '면역';
    let pick = E.statusPick(u, ds, null, env);
    assert.equal(pick?.n, '씨뿌리기');
    assert.equal(pick?._target?.id, 'ai-valid');
    ds[0].type = ['물']; ds[0].ability = '초식'; ds[0].stats.hp = ds[0].hpNow = 1500;
    pick = E.statusPick(u, ds, null, env);
    assert.equal(pick?._target?.id, 'ai-valid', 'HP가 더 높아도 초식 상대를 골라서는 안 된다');
    ds[1].seedSource = u;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '씨뿌리기');
    ds[1].seedSource = null; ds[1].subHP = 100;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '씨뿌리기');
  } finally { E.setBattleEnv(null); }
});

test('가루 AI는 초식을 피하고 틀깨기 사용자는 초식·방진을 관통한다', () => {
  const user = player('ai-sap', 830, '백솜모카', ['수면가루', '나뭇잎'], [400, 40, 140, 70, 140, 100], ['풀'], '재생력');
  const foe = player('ai-sap-foe', 68, '상대', ['몸통박치기'], [900, 220, 200, 80, 200, 70], ['격투'], '초식');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '수면가루');
    u.ability = '틀깨기';
    assert.equal(E.statusPick(u, ds, null, env)?.n, '수면가루');
    ds[0].ability = '방진';
    assert.equal(E.statusPick(u, ds, null, env)?.n, '수면가루');
    ds[0].item = '방진고글';
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '수면가루', '틀깨기는 도구를 무시하지 못함');
  } finally { E.setBattleEnv(null); }
});

test('정상 AI 턴에서도 코튼가드를 선택해 방어 +3을 적용한다', () => {
  const { snap, log } = scripted({
    auto: true, hp: 400,
    userStats: { hp: 400, atk: 60, def: 100, spa: 70, spd: 150, spe: 90 },
    userMoves: ['코튼가드', '기가드레인'],
    foeStats: { hp: 900, atk: 250, def: 200, spa: 80, spd: 250, spe: 50 },
    foeMoves: ['인파이트'], foeType: ['격투'],
  });
  assert.equal(snap.units['백솜모카'].lastMove, '코튼가드', log.join('\n'));
  assert.equal(snap.units['백솜모카'].stages.def, 3);
});

test('아이템을 바꾸지 않는 자동 코칭은 구애 AI의 선택 방침·돌격조끼와 맞지 않는 변화기를 피한다', () => {
  for (const item of ['구애안경', '돌격조끼']) {
    const { club, players: [p] } = setup();
    setUserExample(p); p.item = item;
    E.coachClub(club, true);
    assert.equal(p.item, item);
    assert.ok(p.moves.length > 0);
    assert.ok(p.moves.every(n => E.MV[n].c !== 'x'), `${item}: ${p.moves.join('/')}`);
  }
});

test('명시적 코치 상담에서는 아이템도 재배정하므로 지원형과 적합한 도구로 함께 전환한다', () => {
  const { save, club, players: [p] } = setup([829, 25, 4, 7, 6]);
  setUserExample(p); p.item = '돌격조끼';
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('수면가루') && p.moves.includes('씨뿌리기'));
  assert.ok(!['구애머리띠', '구애안경', '구애머플러', '돌격조끼'].includes(p.item));
});

test('초식은 명중 판정보다 먼저 발동하지만 방어에는 발동하지 않는다', () => {
  for (const move of ['수면가루', '씨뿌리기']) {
    for (const options of [
      { stages: { acc: -6 }, seedValue: 1 },
      { stages: { acc: -6 }, foeType: ['풀'] },
      { stages: { acc: -6 }, foeVolatiles: { substitute: { data: { hp: 100 } } } },
    ]) {
      const { snap } = scripted({ move, hp: 120, foeAbility: '초식', ...options });
      assert.equal(snap.units['상대'].stages.atk, 1, move + ' ' + JSON.stringify(options));
      assert.equal(snap.units['상대'].status, null);
      assert.equal(snap.units['상대'].hp, 500);
    }
    const guarded = scripted({ move, hp: 120, foeAbility: '초식', foeVolatiles: { protect: {} } });
    assert.equal(guarded.snap.units['상대'].stages.atk, 0, move);
  }
});

test('수면가루 AI는 낮은 명중 랭크를 감안해 기술을 비교한다', () => {
  const user = player('ai-accuracy', 830, '백솜모카', ['수면가루', '나뭇잎'], [400, 40, 140, 70, 140, 100], ['풀'], '재생력');
  const foe = player('ai-accuracy-foe', 68, '상대', ['몸통박치기'], [900, 220, 200, 80, 200, 70], ['격투'], '면역');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    assert.equal(E.statusPick(u, ds, null, env)?.n, '수면가루');
    u.st.acc = -6;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '수면가루');
  } finally { E.setBattleEnv(null); }
});

test('물리 위협과 팀의 기존 수면 담당을 함께 보면 코튼가드형에 광합성을 선택한다', () => {
  const { save, club, players: [p, sleeper] } = setup([829, 285, 25, 4, 7, 6]);
  setUserExample(p);
  assert.equal(E.moveAccessFor(sleeper, '버섯포자').ok, true);
  lock(sleeper, ['버섯포자', '씨기관총', '방어', '도우미']);
  addOpponents(save, ['몸통박치기', '누르기']);
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], ['코튼가드', '기가드레인', '씨뿌리기', '광합성']);
  assert.ok(sleeper.moves.includes('버섯포자'));
});

test('실제 팀 전술로 도우미를 맡으면 방어 대신 네 번째 칸을 내준다', () => {
  const { save, club, players: [p] } = setup([829, 10, 13, 16]);
  setUserExample(p);
  E.coachBrief(club, save.season);
  assert.equal(club.coachPlan.doubleRoles.helping_hand, p.id);
  assert.deepEqual([...p.moves], ['수면가루', '씨뿌리기', '기가드레인', '도우미']);
});

test('함께 싸울 아군이 없으면 도우미를 배정하지 않는다', () => {
  const { save, club, players: [p] } = setup([829]);
  setUserExample(p);
  addOpponents(save, ['에너지볼'], ['풀']);
  E.coachBrief(club, save.season);
  assert.ok(!p.moves.includes('도우미'));
  assert.notEqual(club.coachPlan.doubleRoles.helping_hand, p.id);
});

test('수면가루 AI는 대타 뒤의 상대를 피한다', () => {
  const user = player('ai-sub', 830, '백솜모카', ['수면가루', '나뭇잎'], [400, 40, 140, 70, 140, 100], ['풀'], '재생력');
  const foe = player('ai-sub-foe', 68, '상대', ['몸통박치기'], [900, 220, 200, 80, 200, 70], ['격투'], '면역');
  const { u, ds, env } = statusEnv(user, [foe]);
  try {
    assert.equal(E.statusPick(u, ds, null, env)?.n, '수면가루');
    ds[0].subHP = 100;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '수면가루');
    u.ability = '틈새포착';
    assert.equal(E.statusPick(u, ds, null, env)?.n, '수면가루');
  } finally { E.setBattleEnv(null); }
});

test('화학변화가스로 억제된 초식은 수면가루·씨뿌리기를 막지 못한다', () => {
  for (const move of ['수면가루', '씨뿌리기']) {
    const { snap } = scripted({ move, hp: 120, stages: { acc: 6 }, foeAbility: '초식', allyAbility: '화학변화가스' });
    assert.equal(snap.units['상대'].stages.atk, 0, move);
    if (move === '수면가루') assert.equal(snap.units['상대'].status, 'slp');
    else assert.equal(snap.units['상대'].hp, 438);
  }
});

test('고정한 도우미는 유지하면서 팀의 실제 전술 담당에도 반영한다', () => {
  const { save, club, players: [p] } = setup([829, 10, 13, 16]);
  setUserExample(p);
  const fixed = ['기가드레인', '수면가루', '씨뿌리기', '도우미'];
  lock(p, fixed);
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], fixed);
  assert.equal(club.coachPlan.doubleRoles.helping_hand, p.id);
  assert.ok(club.counselReport.advice.some(s => s.includes('수동 고정')));
});

test('확인된 상대의 초식이 많으면 풀 공격·수면가루·씨뿌리기 일변도를 피한다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p); p.item = '탈출팩';
  const opponent = addOpponents(save, ['에너지볼'], ['물']);
  for (const q of opponent.players) q.ability = '초식';
  E.coachBrief(club, save.season);
  assert.ok(p.moves.includes('꽃가루경단') && p.moves.includes('애교부리기'), p.moves.join('/'));
  assert.ok(!p.moves.includes('리프스톰') && !p.moves.includes('수면가루') && !p.moves.includes('씨뿌리기'));
  assert.notEqual(p.item, '탈출팩');
});

test('방진고글이 많은 상대에게는 수면가루를 덜어도 씨뿌리기는 유지할 수 있다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  const opponent = addOpponents(save, ['에너지볼'], ['물']);
  for (const q of opponent.players) q.item = '방진고글';
  E.coachBrief(club, save.season);
  assert.ok(!p.moves.includes('수면가루'), p.moves.join('/'));
  assert.ok(p.moves.includes('씨뿌리기') && p.moves.includes('기가드레인'));
});

test('리프스톰의 자기 능력 변화도 단순·심술꾸러기를 반영한다', () => {
  const contrary = scripted({ move: '리프스톰', item: '탈출팩', ability: '심술꾸러기', hp: 120 });
  assert.equal(contrary.snap.units['백솜모카'].stages.spa, 2);
  assert.equal(contrary.snap.units['백솜모카'].active, true);
  assert.equal(contrary.snap.units['백솜모카'].item, '탈출팩');
  const simple = scripted({ move: '리프스톰', ability: '단순', hp: 120 });
  assert.equal(simple.snap.units['백솜모카'].stages.spa, -4);
});

test('코튼가드의 3단계 상승은 단순·심술꾸러기에도 올바르게 적용된다', () => {
  const simple = scripted({ move: '코튼가드', ability: '단순', hp: 120 });
  assert.equal(simple.snap.units['백솜모카'].stages.def, 6);
  const contrary = scripted({ move: '코튼가드', ability: '심술꾸러기', hp: 120, item: '탈출팩' });
  assert.equal(contrary.snap.units['백솜모카'].active, false);
  assert.equal(contrary.snap.units['백솜모카'].item, null);
});

test('미습득 기술이 수동 고정 목록에 섞여 있어도 전술 담당으로 배정하거나 새로 가르치지 않는다', () => {
  const { save, club, players: [p] } = setup([829, 10, 13, 16]);
  setUserExample(p);
  E.learnByLevel(p, true);
  p.learned = p.learned.filter(n => n !== '도우미');
  p.moves = ['방어', '노래하기'];
  p.lockedMoves = ['방어', '노래하기', '도우미'];
  const before = [...p.learned];
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], ['방어', '노래하기']);
  assert.deepEqual([...p.lockedMoves], ['방어', '노래하기']);
  assert.deepEqual([...p.learned], before);
  assert.notEqual(club.coachPlan.doubleRoles.helping_hand, p.id);
});

test('코튼가드 AI는 선공 피해와 우선도·스피드·트릭룸을 함께 고려한다', () => {
  const user = player('ai-timing', 830, '백솜모카', ['코튼가드', '기가드레인'], [400, 60, 100, 70, 150, 90], ['풀'], '재생력');
  const physical = player('ai-timing-foe', 68, '상대', ['인파이트'], [900, 250, 200, 80, 250, 50], ['격투'], '노가드');
  const { u, ds, env } = statusEnv(user, [physical]);
  try {
    u.hpNow = 150;
    assert.equal(E.statusPick(u, ds, null, env)?.n, '코튼가드', '느린 상대보다 먼저 전개');
    ds[0].stats.spe = 120;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '코튼가드', '빠른 상대에게 쓰러질 위험');
    env.tr = 5;
    assert.equal(E.statusPick(u, ds, null, env)?.n, '코튼가드', '트릭룸에서는 행동 순서 역전');
    env.tr = 0; ds[0].stats.spe = 50; ds[0].stats.atk = 500;
    ds[0].moves = ['마하펀치'];
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '코튼가드', '느려도 선공 기술은 먼저 온다');
    u.ability = '짓궂은마음';
    assert.equal(E.statusPick(u, ds, null, env)?.n, '코튼가드', '같은 우선도일 때 빠른 변화기가 먼저 온다');
    ds[0].stats.spe = 120;
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '코튼가드');
    ds[0].stats.spe = 50; u.ability = '심술꾸러기';
    assert.notEqual(E.statusPick(u, ds, null, env)?.n, '코튼가드', '방어가 내려가는 특성에서는 전개하지 않는다');
  } finally { E.setBattleEnv(null); }
});

test('풀 타입·방진·방진고글의 가루 면역은 명중 판정보다 먼저 처리한다', () => {
  for (const [options, message] of [
    [{ foeType: ['풀'], foeAbility: '면역' }, '효과가 없다'],
    [{ foeAbility: '방진' }, '방진!'],
    [{ foeItem: '방진고글', foeAbility: '면역' }, '방진고글!'],
    [{ foeItem: '방진고글', foeAbility: '면역', foeVolatiles: { substitute: { data: { hp: 100 } } } }, '방진고글!'],
  ]) {
    for (const seedValue of [1, 2, 3]) {
      const { snap, log } = scripted({ move: '수면가루', stages: { acc: -6 }, seedValue, ...options });
      assert.equal(snap.units['상대'].status, null, JSON.stringify(options));
      assert.ok(log.some(s => s.includes(message)), log.join('\n'));
      assert.ok(!log.some(s => s.includes('빗나갔다')), log.join('\n'));
    }
  }
  for (const options of [{ foeAbility: '방진' }, { foeItem: '방진고글', foeAbility: '면역' }]) {
    const { log } = scripted({ move: '수면가루', foeVolatiles: { protect: {} }, ...options });
    assert.ok(log.some(s => s.includes('공격을 막아냈다')));
    assert.ok(!log.some(s => s.includes('방진!') || s.includes('방진고글!')));
  }
});

test('구애 도구와 돌격조끼는 서로 다른 제약을 설명한다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  lock(p, ['리프스톰', '수면가루', '광합성', '애교부리기']);
  E.coachBrief(club, save.season);
  const list = E.ITM.rankPlayer(p, E.ITM.planClub(club).team).list;
  for (const id of ['구애머리띠', '구애안경', '구애머플러']) {
    const item = list.find(x => x.id === id);
    assert.match(item.desc, /사용한 기술에 고정/);
    assert.match(item.desc, /현재 전투 AI의 일반 선택은 공격기만/);
    assert.doesNotMatch(item.desc, /변화 기술을 쓰지 못함/);
  }
  assert.match(list.find(x => x.id === '돌격조끼').desc, /변화 기술을 쓰지 못함/);
  assert.match(list.find(x => x.id === '구애안경').na, /구애 고정/);
  assert.match(list.find(x => x.id === '돌격조끼').na, /변화 기술을 사용할 수 없음/);
});

test('다른 포켓몬이 주는 상승은 클리어바디에 막히지 않는다', () => {
  const { snap } = scripted({ move: '뽐내기', stages: { acc: 6 }, foeAbility: '클리어바디' });
  assert.equal(snap.units['상대'].stages.atk, 2);
});

test('불꽃 공격이 많은 리그에서는 기존 오카열매도 유효한 선택으로 평가한다', () => {
  const { save, club, players: [p] } = setup();
  setUserExample(p);
  addOpponents(save, ['화염방사'], ['불꽃']);
  E.coachBrief(club, save.season);
  const pref = E.eldegossItemPref(p, club.players);
  assert.equal(pref.primary, '오카열매');
  assert.match(pref.why, /불꽃 공격/);
  assert.equal(p.item, '오카열매');
  assert.ok(club.counselReport.advice.some(s => s.includes('오카열매') && s.includes('한 번 반감')));
  const items = club.players.map(q => q.item).filter(Boolean);
  assert.equal(new Set(items).size, items.length);
});

test('중립적인 상대라도 아군이 실제 수면 담당이면 회복기를 대안으로 고려한다', () => {
  const { save, club, players: [p, sleeper] } = setup([829, 285, 25, 4, 7, 6]);
  setUserExample(p);
  lock(sleeper, ['버섯포자', '씨기관총', '방어', '도우미']);
  E.coachBrief(club, save.season);
  assert.ok(sleeper.moves.includes('버섯포자'));
  assert.ok(p.moves.includes('광합성'), p.moves.join('/'));
  assert.ok(!p.moves.includes('수면가루'), p.moves.join('/'));
  assert.equal(p.moves.length, 4);
});

test('동료가 자동 배치받은 수면기 역시 백솜모카 코칭 전에 반영한다', () => {
  for (let s = 1; s <= 6; s++) {
    const { save, club, players: [p, , , , , sleeper] } = setup(undefined, 50, s);
    setUserExample(p);
    E.coachBrief(club, save.season);
    assert.ok(sleeper.moves.includes('수면가루'), `seed ${s}: ${sleeper.moves.join('/')}`);
    assert.ok(!['구애머리띠', '구애안경', '구애머플러', '돌격조끼'].includes(sleeper.item));
    assert.ok(p.moves.includes('광합성') && !p.moves.includes('수면가루'), `seed ${s}: ${p.moves.join('/')}`);
  }
});

test('꽃가루경단을 배치한 AI는 적절한 아군에게 최대 HP의 절반을 회복시킨다', () => {
  const { snap, log } = scripted({
    auto: true, hp: 400, allyHp: 250,
    userStats: { hp: 400, atk: 60, def: 120, spa: 60, spd: 150, spe: 150 },
    userMoves: ['꽃가루경단', '씨뿌리기'],
    foeStats: { hp: 900, atk: 30, def: 200, spa: 30, spd: 250, spe: 50 },
    foeMoves: ['몸통박치기'], foeType: ['풀'],
  });
  assert.equal(snap.units['백솜모카'].lastMove, '꽃가루경단');
  assert.ok(log.some(s => s.includes('아군의 HP가 250 회복되었다')), log.join('\n'));
  assert.ok(snap.units['아군'].hp > 250);
});
