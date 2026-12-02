import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 돌핀맨의 제로→영웅폼 운용을 코칭·아이템·선출에서 함께 평가한다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,coachItems,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,coachStatsOf,samplePlan,sampleItemPref,pickSquad,zeroToHeroOut,palaQuickFirst,statusPick,chooseMove,PPX,setMoveEditPid(id){moveEditPid=id},resetMoveLock,setBattleEnv(e){CUR_ENV=e},PCA,ITM,DEX,MV,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

function setup(ids = [963], level = 50, seedValue = 7) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === 9);
  club.counsel = 0;
  const players = ids.map(id => {
    const p = E.makePlayer(E.toSpec(E.DEX.get(id), club.generation), club, level);
    club.players.push(p);
    if (id === 963) assert.equal(E.evolvePlayer(p, save.season), true, '맨돌핀 진화');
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
function lock(p, moves) {
  p.learned = [...new Set([...(p.learned || []), ...moves])];
  p.moves = [...moves];
  p.lockedMoves = [...moves];
}
const moves = p => [...p.moves];
const SAMPLE = ['웨이브태클', '제트펀치', '인파이트', '퀵턴'];

test('상담은 영웅폼 물리 공격수의 정석 4기술과 구애머플러를 선택한다', () => {
  const { save, club, players: [p] } = setup();
  p.nature = { n: '노력', up: null, dn: null };
  p.stats = E.levelStats(p.baseStats, p.level, p.nature);
  p.item = '메트로놈';
  p.moves = ['방어', '앵콜', '제트펀치', '퀵턴'];
  p.learned = [...new Set([...p.learned, ...p.moves])];
  assert.ok(!p.lockedMoves, '수동 고정 여부는 표시 기호가 아닌 실제 저장 값으로 판정');
  const oldStats = { ...p.stats }, oldNature = { ...p.nature };
  E.coachBrief(club, save.season);
  assert.deepEqual(moves(p), SAMPLE);
  assert.equal(p.item, '구애머플러');
  assert.equal(club.coachPlan.roleTypes[p.id], 'ace');
  assert.deepEqual({ ...p.stats }, oldStats, '예상 폼은 실제 저장 능력치를 바꾸지 않는다');
  assert.deepEqual({ ...p.nature }, oldNature, '코치는 성격을 임의로 바꾸지 않는다');
  assert.ok(club.counselReport.advice.some(s => s.includes('퀵턴') && s.includes('영웅폼')));
  assert.ok(club.counselReport.advice.some(s => s.includes('구애') && s.includes('고정')));
});

test('영웅폼 평가는 실제 전투 엔진의 변신량과 일치하고 두 번 더하지 않는다', () => {
  const { players: [p] } = setup();
  const before = { ...p.stats };
  const predicted = { ...E.coachStatsOf(p) };
  const unit = { ...p, stats: { ...p.stats }, hpNow: p.stats.hp, _heroForm: false };
  E.zeroToHeroOut(unit, { teams: [[unit], []] }, []);
  assert.deepEqual({ ...unit.stats }, predicted);
  assert.deepEqual({ ...E.coachStatsOf(unit) }, predicted);
  assert.deepEqual({ ...p.stats }, before);
  assert.equal(predicted.atk, before.atk + 90);
  const info = E.PCA.analyzePlayer(p);
  assert.equal(info.ability.impl, true);
  assert.match(info.ability.note, /영웅폼/);
});

test('잔비 아군이 있으면 물 강화 아이템을 우선하고 전술 브리핑에 알린다', () => {
  const { save, club, players: [p, rain] } = setup([963, 279]);
  chooseAbility(rain, '젖은접시');
  E.coachBrief(club, save.season);
  assert.equal(rain.ability, '잔비', '특성 코치가 실제 비 전개 특성을 선택한다');
  assert.deepEqual(moves(p), SAMPLE);
  assert.equal(p.item, '신비의물방울');
  assert.ok(club.counselReport.advice.some(s => s.includes('비 연계') && s.includes('패리퍼')));
});

test('비·뇌우 시즌은 물 강화, 부상 비 전개자는 팀 지원으로 세지 않는다', () => {
  const { save, players: [p, rain] } = setup([963, 279]);
  chooseAbility(rain, '잔비');
  assert.equal(E.sampleItemPref(p, [p, rain]).rain.kind, 'ally');
  rain.inj = 1;
  assert.equal(E.sampleItemPref(p, [p, rain]).variant, 'scarf');
  save.weather = { season: save.season, id: 'rain' };
  assert.equal(E.sampleItemPref(p, [p, rain]).rain.kind, 'rain');
  assert.equal(E.sampleItemPref(p, [p, rain]).primary, '신비의물방울');
  save.weather = { season: save.season, id: 'thunder' };
  assert.equal(E.sampleItemPref(p, [p, rain]).rain.kind, 'thunder');
  assert.equal(E.sampleItemPref(p, [p, rain]).primary, '신비의물방울');
  save.weather = { season: save.season - 1, id: 'rain' };
  assert.equal(E.sampleItemPref(p, [p, rain]).variant, 'scarf', '지난 시즌 날씨는 무시');
});

test('사용자가 고정한 변화기를 보존하고 구애·돌격조끼를 피한다', () => {
  const { save, club, players: [p] } = setup();
  const fixed = ['방어', '앵콜', '제트펀치', '퀵턴'];
  lock(p, fixed);
  p.item = '메트로놈';
  E.coachBrief(club, save.season);
  assert.deepEqual(moves(p), fixed);
  assert.deepEqual([...p.lockedMoves], fixed);
  assert.equal(p.item, '신비의물방울');
  const list = E.ITM.rankPlayer(p, E.ITM.planClub(club).team).list;
  for (const id of ['구애머플러', '구애머리띠', '구애안경', '돌격조끼']) {
    assert.ok(list.find(x => x.id === id).na, id + '은 변화기와 양립할 수 없음');
  }
  assert.ok(club.counselReport.advice.some(s => s.includes('수동 고정')));
});

test('저레벨 무코치/기술머신 미사용은 미래 기술이나 기술머신을 공짜로 배우지 않는다', () => {
  const { club, players: [p] } = setup([963], 38);
  assert.equal(p.dex, 964);
  assert.ok(!p.learned.includes('웨이브태클'));
  assert.ok(!p.learned.includes('인파이트'));
  E.coachClub(club, false);
  assert.ok(!p.learned.includes('웨이브태클'), 'Lv.50 이전에 Lv.61 기술을 주입하지 않음');
  assert.ok(!p.learned.includes('인파이트'), '기술머신을 끈 상황에서 기술머신을 주입하지 않음');
  assert.ok(!p.moves.includes('웨이브태클'));
  assert.ok(!p.moves.includes('인파이트'));
  assert.equal(new Set(p.moves).size, p.moves.length);
  assert.ok(p.moves.includes('제트펀치') && p.moves.includes('퀵턴'));
});

test('동료 공격 범위에 따라 냉동펀치 또는 방어를 보완기로 선택한다', () => {
  const { save, players: [p, rain] } = setup([963, 279]);
  chooseAbility(rain, '잔비');
  const legal = new Set([...SAMPLE, '냉동펀치', '방어']);
  const fighter = { id: 'ally-fighter', moves: ['인파이트'], inj: 0 };
  let plan = E.samplePlan(p, [p, rain, fighter], legal);
  assert.equal(plan.flex, '냉동펀치');
  assert.deepEqual([...plan.moves], ['웨이브태클', '제트펀치', '냉동펀치', '퀵턴']);
  const iceCoverage = { id: 'ally-ice', moves: ['냉동펀치', '순풍'], inj: 0 };
  plan = E.samplePlan(p, [p, rain, fighter, iceCoverage], legal);
  assert.equal(plan.flex, '방어');
  assert.deepEqual([...plan.moves], ['웨이브태클', '제트펀치', '방어', '퀵턴']);
  rain.inj = 1;
  save.weather = { season: save.season, id: 'clear' };
  plan = E.samplePlan(p, [p, rain, fighter, iceCoverage], legal);
  assert.notEqual(plan.flex, '방어', '스카프형에서는 변화기를 넣지 않는다');
});

test('구단 내 아이템 중복을 지키면서 추천 도구를 경쟁 배분한다', () => {
  const { save, club, players: [a, b] } = setup([963, 963]);
  E.coachBrief(club, save.season);
  const all = club.players.map(p => p.item).filter(Boolean);
  assert.equal(new Set(all).size, all.length);
  assert.ok([a.item, b.item].includes('구애머플러'));
  assert.ok([a.item, b.item].includes('신비의물방울'));
  for (const p of [a, b]) {
    assert.ok(['웨이브태클', '제트펀치', '퀵턴'].every(n => p.moves.includes(n)));
    assert.ok(p.moves.includes('인파이트') || p.moves.includes('냉동펀치'));
  }
});

test('멀쩡한 비 전개자와 돌핀맨을 함께 선봉으로 고려한다', () => {
  const { club, players } = setup([963, 279, 25, 4, 1, 7]);
  const [p, rain] = players;
  chooseAbility(rain, '잔비');
  // 선출 비교의 영향을 통제하고 비 연계 보너스를 검증한다.
  players.forEach(q => { q.overall = 100; q.inj = 0; });
  const selected = E.pickSquad(club, null);
  assert.ok(selected.slice(0, 2).includes(p), '돌핀맨은 선봉');
  assert.ok(selected.slice(0, 2).includes(rain), '잔비 패리퍼와 페어');
  rain.inj = 1;
  assert.ok(!E.pickSquad(club, null).includes(rain), '부상 선수는 강제로 선출하지 않음');
});

function battlePlayer(id, dex, name, battleMoves, stats, types, ability, item = null) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...battleMoves], learned: [...battleMoves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41, hpNow: stats[0], inj: 0,
    ...(item ? { item } : {}),
  };
}
function playBattle(homePlayers, awayPlayers, seedValue = 7) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = homePlayers;
  away.players = awayPlayers;
  return E.battle(home, away);
}
const PALA = item => battlePlayer('pal-battle', 964, '돌핀맨', SAMPLE, [240, 150, 120, 90, 110, 130], ['물'], '마이티체인지', item);
const ALLY = battlePlayer('ally-battle', 6, '리자몽', ['화염방사'], [230, 110, 120, 140, 120, 140], ['불꽃', '비행'], '맹화');
const BENCH = battlePlayer('bench-battle', 3, '이상해꽃', ['에너지볼'], [240, 100, 130, 140, 130, 90], ['풀', '독'], '심록');
const FOE = battlePlayer('foe-battle', 68, '괴력몬', ['몸통박치기'], [500, 70, 250, 70, 250, 70], ['격투'], '노가드');
const FOE2 = battlePlayer('foe2-battle', 74, '꼬마돌', ['몸통박치기'], [500, 70, 250, 70, 250, 70], ['바위'], '옹골참');

const opening = result => {
  const end = result.log.findIndex(line => line.startsWith('— 2턴'));
  return result.log.slice(0, end < 0 ? result.log.length : end);
};

test('스카프형은 확정 KO가 없으면 첫 턴 퀵턴으로 공격하고 교체한다', () => {
  const result = playBattle([PALA('구애머플러'), ALLY, BENCH], [FOE, FOE2]);
  const turn = opening(result);
  assert.ok(turn.some(s => s.includes('돌핀맨의 퀵턴')), turn.join(' | '));
  assert.ok(turn.some(s => s.includes('돌핀맨은 퀵턴 후 물러났다')), turn.join(' | '));
});

test('유리하고 안전한 교체 기회에는 영웅폼을 다시 투입하고 다른 기술을 고른다', () => {
  const result = playBattle([PALA('구애머플러'), ALLY, BENCH], [FOE, FOE2]);
  const out = result.log.findIndex(s => s.includes('돌핀맨은 퀵턴 후 물러났다'));
  const back = result.log.findIndex(s => s.includes('영웅폼 공격수 투입'));
  const hero = result.log.findIndex(s => s.includes('마이티체인지') && s.includes('영웅의 모습'));
  const attack = result.log.findIndex((s, i) => i > hero && s.includes('돌핀맨의 웨이브태클'));
  assert.ok(out >= 0 && back > out && hero > back && attack > hero, result.log.join(' | '));
});

test('영웅폼이 한 턴에 큰 피해를 받는 상황에는 공격수 투입을 강요하지 않는다', () => {
  const electricA = battlePlayer('electric-a', 26, '라이츄', ['10만볼트'], [700, 70, 250, 380, 250, 40], ['전기'], '정전기');
  const electricB = battlePlayer('electric-b', 181, '전룡', ['10만볼트'], [700, 70, 250, 380, 250, 40], ['전기'], '정전기');
  const bulkyAlly = battlePlayer('bulky-ally', 6, '리자몽', ['화염방사'], [1000, 110, 120, 140, 500, 140], ['불꽃', '비행'], '맹화');
  const bulkyBench = battlePlayer('bulky-bench', 3, '이상해꽃', ['에너지볼'], [1000, 100, 130, 140, 500, 90], ['풀', '독'], '심록');
  const result = playBattle([PALA('구애머플러'), bulkyAlly, bulkyBench], [electricA, electricB]);
  assert.ok(result.log.some(s => s.includes('돌핀맨은 퀵턴 후 물러났다')));
  assert.ok(!result.log.some(s => s.includes('영웅폼 공격수 투입')), result.log.join(' | '));
});

test('후보가 없거나 물 기술이 모두 무효면 퀵턴을 무작정 강요하지 않는다', () => {
  const noBench = opening(playBattle([PALA('구애머플러'), ALLY], [FOE, FOE2]));
  assert.ok(!noBench.some(s => s.includes('돌핀맨의 퀵턴')), noBench.join(' | '));
  const immuneA = battlePlayer('immune-a', 134, '샤미드', ['몸통박치기'], [500, 70, 250, 70, 250, 70], ['물'], '저수');
  const immuneB = battlePlayer('immune-b', 131, '라프라스', ['몸통박치기'], [500, 70, 250, 70, 250, 70], ['물'], '저수');
  const immuneTurn = opening(playBattle([PALA('구애머플러'), ALLY, BENCH], [immuneA, immuneB]));
  assert.ok(!immuneTurn.some(s => s.includes('돌핀맨의 퀵턴')), immuneTurn.join(' | '));
  assert.ok(immuneTurn.some(s => s.includes('돌핀맨 교체') && s.includes('마이티체인지 각성')), immuneTurn.join(' | '));
});

test('잔비와 신비의물방울은 퀵턴의 실제 피해를 늘린다', () => {
  const pelipper = ability => battlePlayer('rain-mate', 279, '패리퍼', ['몸통박치기'], [230, 100, 120, 90, 120, 80], ['물', '비행'], ability);
  const dealtByQuick = result => {
    const turn = opening(result);
    const i = turn.findIndex(s => s.includes('돌핀맨의 퀵턴'));
    assert.ok(i >= 0, turn.join(' | '));
    const damage = turn.slice(i + 1).map(s => s.match(/에게 (\d+) 피해/)).find(Boolean);
    assert.ok(damage, turn.join(' | '));
    return Number(damage[1]);
  };
  const clear = dealtByQuick(playBattle([PALA(null), pelipper('젖은접시'), BENCH], [FOE, FOE2]));
  const rain = dealtByQuick(playBattle([PALA(null), pelipper('잔비'), BENCH], [FOE, FOE2]));
  const boosted = dealtByQuick(playBattle([PALA('신비의물방울'), pelipper('잔비'), BENCH], [FOE, FOE2]));
  assert.ok(rain > clear, `비 피해 ${rain} > 맑음 ${clear}`);
  assert.ok(boosted > rain, `물방울 피해 ${boosted} > 비만 ${rain}`);
});

test('퀵턴을 고를 수 없으면 방어 생략과 퀵턴 강제를 하지 않는다', () => {
  const u = { ...PALA(null), s: 0, st: {}, pp: { '퀵턴': 10 } };
  const mate = { ...ALLY, s: 0, st: {} };
  const reserve = { ...BENCH, s: 0, st: {} };
  const foe = { ...FOE, s: 1, st: {} };
  const env = { turn: 3, teams: [[u, mate, reserve], [foe]], side: [{}, {}] };
  const ready = () => E.palaQuickFirst(u, env, [foe]);
  assert.equal(ready(), true, '정상 상태에서는 퀵턴을 우선한다');
  u.disabledMove = '퀵턴'; u.disabledUntil = 3;
  assert.equal(ready(), false, '사슬묶기');
  u.disabledMove = null;
  foe._imp = { names: ['퀵턴'], t: 2 };
  assert.equal(ready(), false, '봉인');
  foe._imp = null;
  u.pp['퀵턴'] = 0;
  assert.equal(ready(), false, 'PP 소진');
  u.pp['퀵턴'] = 10;
  u.encore = { n: '제트펀치', t: 2 };
  assert.equal(ready(), false, '앵콜');
  u.encore = null;
  u.item = '구애머플러'; u.lock = '제트펀치';
  assert.equal(ready(), false, '구애 고정');
  u.item = null; u.lock = null;
  foe.ability = '화학변화가스';
  assert.equal(ready(), false, '마이티체인지 억제');
  foe.ability = '저수';
  assert.equal(ready(), false, '물 무효');
  foe.ability = '노가드';
  reserve.hpNow = 0;
  assert.equal(ready(), false, '예비 선수 없음');
});

test('저수 상대를 피할 수 있으면 다른 대상에게 퀵턴을 적중시킨다', () => {
  const immune = battlePlayer('immune-one', 134, '샤미드', ['몸통박치기'], [500, 70, 250, 70, 250, 70], ['물'], '저수');
  const turn = opening(playBattle([PALA('구애머플러'), ALLY, BENCH], [immune, FOE]));
  const i = turn.findIndex(s => s.includes('돌핀맨의 퀵턴'));
  assert.ok(i >= 0, turn.join(' | '));
  assert.ok(turn.slice(i + 1).some(s => s.includes('괴력몬에게') && s.includes('피해')), turn.join(' | '));
  assert.ok(turn.some(s => s.includes('돌핀맨은 퀵턴 후 물러났다')), turn.join(' | '));
});

test('화학변화가스가 마이티체인지를 억제하면 교체해도 영웅폼이 되지 않는다', () => {
  const { players: [p] } = setup();
  const u = { ...p, stats: { ...p.stats }, hpNow: p.stats.hp, _heroForm: false, s: 0 };
  const gas = { name: '또도가스', ability: '화학변화가스', hpNow: 100, s: 1 };
  const env = { teams: [[u], [gas]] };
  const before = { ...u.stats };
  E.zeroToHeroOut(u, env, []);
  assert.equal(u._heroForm, false);
  assert.deepEqual({ ...u.stats }, before);
  gas.hpNow = 0;
  E.zeroToHeroOut(u, env, []);
  assert.equal(u._heroForm, true, '억제가 풀린 다음에는 정상적으로 변신한다');
});

test('퀵턴이 봉인되거나 사슬묶기에 걸리면 위급할 때 방어를 고를 수 있다', () => {
  const mk = (p, s) => ({ ...p, s, stats: { ...p.stats }, moves: [...p.moves], hpNow: p.stats.hp, pp: {}, st: {}, fresh: true, ail: null, ailT: 0, entered: true, prot: false, prot2: false });
  const u = mk(battlePlayer('status-u', 964, '돌핀맨', ['방어', '퀵턴', '제트펀치', '인파이트'], [140, 70, 80, 60, 70, 110], ['물'], '마이티체인지'), 0);
  const mate = mk(ALLY, 0), reserve = mk(BENCH, 0);
  const foe = mk(battlePlayer('status-f', 26, '라이츄', ['10만볼트'], [500, 100, 150, 400, 150, 150], ['전기'], '정전기'), 1);
  const env = { turn: 2, teams: [[u, mate, reserve], [foe]],
    side: [{ tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }, { tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }],
    hazards: [{ rock: false, spikes: 0, toxic: 0, web: false }, { rock: false, spikes: 0, toxic: 0, web: false }],
    tr: 0, terrain: null, terrainTurns: 0, weatherTurns: 0, tacticHistory: [], future: [], _aiMemory: new Map() };
  E.setBattleEnv(env);
  try {
    E.PPX.battleStart(env);
    assert.equal(E.chooseMove(u, [foe], env).m.n, '퀵턴');
    assert.equal(E.statusPick(u, [foe], mate, env), null, '평소에는 퀵턴보다 방어를 우선하지 않음');
    u.disabledMove = '퀵턴'; u.disabledUntil = env.turn;
    assert.notEqual(E.chooseMove(u, [foe], env).m.n, '퀵턴');
    assert.equal(E.statusPick(u, [foe], mate, env)?.n, '방어');
    u.disabledMove = null; foe._imp = { names: ['퀵턴'], t: 2 };
    assert.notEqual(E.chooseMove(u, [foe], env).m.n, '퀵턴');
    assert.equal(E.statusPick(u, [foe], mate, env)?.n, '방어');
  } finally {
    E.setBattleEnv(null);
  }
});

test('마중물로 퀵턴이 유도돼 무효화되면 무리하게 선택하지 않는다', () => {
  const u = { ...PALA(null), s: 0, st: {}, pp: {} };
  const mate = { ...ALLY, s: 0, st: {} }, reserve = { ...BENCH, s: 0, st: {} };
  const redirector = { ...FOE, s: 1, st: {}, ability: '저수' };
  const other = { ...FOE2, s: 1, st: {} };
  const foes = [redirector, other];
  const env = { turn: 1, teams: [[u, mate, reserve], foes], side: [{}, {}] };
  assert.equal(E.palaQuickFirst(u, env, foes), true, '저수는 다른 상대에게 퀵턴을 쓸 수 있다');
  redirector.ability = '마중물';
  assert.equal(E.palaQuickFirst(u, env, foes), false, '마중물은 공격을 끌어와 무효화한다');
});

test('이번 시즌의 비 환경도 실제 아이템 배정과 조언에 반영한다', () => {
  const { save, club, players: [p] } = setup();
  save.weather = { season: save.season, id: 'rain', name: '비', short: '물 기술 강화' };
  E.coachBrief(club, save.season);
  assert.equal(p.item, '신비의물방울');
  assert.ok(club.counselReport.advice.some(s => s.includes('이번 시즌 비') && s.includes('물 기술')));
});

test('자동 배치로 되돌린 뒤 상담하면 수동 고정이 풀리고 아이템도 다시 평가한다', () => {
  const { save, club, players: [p] } = setup();
  lock(p, ['방어', '앵콜', '제트펀치', '퀵턴']);
  p.item = '메트로놈';
  E.coachBrief(club, save.season);
  assert.equal(p.item, '신비의물방울');
  E.setMoveEditPid(p.id);
  E.resetMoveLock();
  assert.equal(p.lockedMoves, undefined);
  assert.deepEqual(moves(p), SAMPLE);
  E.coachBrief(club, save.season);
  assert.equal(p.item, '구애머플러');
  assert.deepEqual(moves(p), SAMPLE);
});

test('사용할 수 없는 비바라기는 비 지원으로 세지 않는다', () => {
  const { players: [p, ally] } = setup([963, 279]);
  chooseAbility(ally, '젖은접시');
  ally.moves = ['비바라기'];
  ally.item = '구애머플러';
  assert.equal(E.sampleItemPref(p, [p, ally]).variant, 'scarf');
  ally.item = '돌격조끼';
  assert.equal(E.sampleItemPref(p, [p, ally]).variant, 'scarf');
  ally.item = null;
  assert.equal(E.sampleItemPref(p, [p, ally]).rain.kind, 'ally');
});

test('피벗 전술 보너스가 커도 무효 대상보다 적중 가능한 퀵턴을 선택한다', () => {
  const mk = (p, s) => ({ ...p, s, stats: { ...p.stats }, moves: [...p.moves], hpNow: p.stats.hp, pp: {}, st: {}, fresh: true, ail: null, ailT: 0, entered: true, prot: false, prot2: false });
  const u = mk(PALA('구애머플러'), 0); u.tacticBias = { pivot: 200 };
  const mate = mk(ALLY, 0), reserve = mk(BENCH, 0);
  const immune = mk(battlePlayer('immune-bias', 134, '샤미드', ['몸통박치기'], [500, 70, 250, 70, 250, 70], ['물'], '저수'), 1);
  const other = mk(FOE, 1), foes = [immune, other];
  const env = { turn: 1, teams: [[u, mate, reserve], foes],
    side: [{ tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }, { tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }],
    hazards: [{}, {}], tr: 0, terrain: null, future: [], _aiMemory: new Map() };
  E.setBattleEnv(env);
  try {
    let choice = E.chooseMove(u, foes, env);
    assert.equal(choice.m.n, '퀵턴');
    assert.equal(choice.t.id, other.id, '저수 상대가 아닌 다른 상대를 선택');
    immune.ability = '마중물';
    choice = E.chooseMove(u, foes, env);
    assert.notEqual(choice.m.n, '퀵턴', '모든 퀵턴이 마중물에 유도되면 다른 공격 선택');
  } finally {
    E.setBattleEnv(null);
  }
});
