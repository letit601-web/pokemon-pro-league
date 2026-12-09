import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.223: 헛도는 기술 줄이기 — 구애 고정·남은 기술 전부 실패 시 교체, 기습(모으기·반동 턴), 기선제압 성공 가중치, 대체 선택의 전광쌍격, 같은 턴 봉인 예측. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,statusPick,PPX,setBattleEnv(e){CUR_ENV=e},chooseMove,foePredictedStatus,protThreat,healMoveScore,imprisonedNames,suckerSuccessW,trapShellW,upperHandW,choiceLockDead,imprisonSoonNames,actsFirstVs,sidePlanHas,resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,fakeTearsValue,ITM,DEX,MV,LEARN,EGG,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;
function player(id, dex, name, moves, stats, types, ability, item) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], learned: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41, hpNow: stats[0], inj: 0, items: [],
    ...(item ? { item } : {}),
  };
}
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
function statusEnv(user, allies, foes) {
  const mk = (p, s) => ({ ...p, s, stats: { ...p.stats }, type: [...p.type], moves: [...p.moves],
    hpNow: p.stats.hp, pp: {}, st: {}, fresh: true, ail: null, ailT: 0, entered: true, prot: false, prot2: false });
  const u = mk(user, 0), team = [u, ...allies.map(p => mk(p, 0))], ds = foes.map(p => mk(p, 1));
  const env = { turn: 3, teams: [team, ds],
    side: [{ tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }, { tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }],
    hazards: [{ rock: false, spikes: 0, toxic: 0, web: false }, { rock: false, spikes: 0, toxic: 0, web: false }],
    tr: 0, terrain: null, terrainTurns: 0, weatherTurns: 0, tacticHistory: [], future: [], _aiMemory: new Map() };
  E.setBattleEnv(env);
  E.PPX.battleStart(env);
  return { u, team, ds, env };
}

const SNOR = player('sn', 143, '잠만보', ['누르기', '깨물어부수기', '방어', '지진'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const PAW = (item) => player('pw', 923, '빠르모트', ['전광쌍격', '기선제압', '인파이트', '방어'], [145, 135, 75, 75, 75, 125], ['전기', '격투'], '철주먹', item);
const GY = player('gy', 130, '갸라도스', ['폭포오르기', '용의춤', '방어', '지진'], [170, 145, 99, 80, 120, 101], ['물', '비행'], '위협');

test('전광쌍격으로 전기 타입을 잃은 구애 고정 빠르모트는 실패를 반복하지 않고 교체한다', () => {
  const r = battle(11, [PAW('구애스카프'), SNOR, SNOR], [GY, GY, SNOR]);
  const L = r.log;
  assert.ok(L.some(l => /^빠르모트 교체! .+\(헛손질 회피\)$/.test(l)), '헛손질 회피 교체가 있어야 한다');
  let streak = 0, worst = 0;
  for (let i = 0; i < L.length; i++) if (L[i] === '빠르모트의 전광쌍격!') { if (L[i + 1] === '하지만 실패했다!') worst = Math.max(worst, ++streak); else streak = 0; }
  assert.ok(worst <= 1, '연속 실패 ' + worst);
});

test('헛손질 판정: 구애 고정 기술이 반드시 실패하면 참, 통하면 거짓; 구애가 아니어도 남은 기술이 전부 헛돌면 참', () => {
  const { u, ds, env } = statusEnv(PAW('구애머리띠'), [SNOR], [SNOR, SNOR]);
  u.lock = '전광쌍격';
  assert.equal(E.choiceLockDead(u, ds, env), false);
  u.type = ['격투'];
  assert.equal(E.choiceLockDead(u, ds, env), true);
  u.lock = '인파이트';
  assert.equal(E.choiceLockDead(u, ds, env), false);
  delete u.item; u.lock = null;
  assert.equal(E.choiceLockDead(u, ds, env), false, '인파이트가 통한다');
  u.moves = ['전광쌍격', '방어', '속이기']; u.fresh = false;
  assert.equal(E.choiceLockDead(u, ds, env), true, '전광쌍격(전기 아님)·방어·속이기(등장 턴 지남)뿐');
});

test('전기 타입을 잃은 빠르모트는 전광쌍격을 고르지 않는다(봉인·방어 연속 불가로 다른 기술이 막혀도)', () => {
  const { u, ds, env } = statusEnv(PAW(), [SNOR], [SNOR, SNOR]);
  u.type = ['격투']; u.moves = ['전광쌍격', '인파이트', '방어']; u.fresh = false;
  const ch = E.chooseMove(u, ds, env);
  assert.notEqual(ch && ch.m && ch.m.n, '전광쌍격');
});

test('기습: 상대가 지오컨트롤을 모으는 중이면 반드시 실패, 공격기를 모으는 중이면 성공, 반동으로 쉬는 턴이면 실패', () => {
  const ABS = player('ab', 716, '제르네아스', ['지오컨트롤', '문포스', '솔라빔', '방어'], [200, 101, 115, 151, 118, 119], ['페어리'], '페어리오라');
  const SUCK = player('su', 625, '절각참', ['기습', '아이언헤드', '방어', '칼춤'], [140, 145, 120, 80, 90, 90], ['악', '강철'], '지기싫어함');
  const { u, ds, env } = statusEnv(SUCK, [SNOR], [ABS, SNOR]);
  const t = ds[0];
  t.chargeMove = '지오컨트롤';
  assert.equal(E.suckerSuccessW(u, t, env), 0);
  t.chargeMove = '솔라빔';
  assert.equal(E.suckerSuccessW(u, t, env), 1);
  t.chargeMove = null; t.recharge = 1;
  assert.equal(E.suckerSuccessW(u, t, env), 0);
});

test('기선제압: 선공 공격기를 쓸 것 같은 상대에게는 성공 가중치가 높고, 선공기가 없는 상대에게는 낮다', () => {
  const PRI = player('pr', 6, '테스트선공', ['신속', '전광석화'], [150, 120, 80, 80, 80, 80], ['노말'], '프레셔');
  const { u, ds, env } = statusEnv(PAW(), [SNOR], [PRI, SNOR]);
  const hi = E.upperHandW(u, ds[0], env), lo = E.upperHandW(u, ds[1], env);
  assert.ok(hi > .6, 'hi ' + hi);
  assert.ok(lo < .3, 'lo ' + lo);
});

test('행동 순서 판정: 우선도 → 스피드, 트릭룸이면 역전', () => {
  const { u, ds, env } = statusEnv(PAW(), [SNOR], [SNOR, SNOR]);
  assert.equal(E.actsFirstVs(u, 0, ds[0], 0, env), true);
  assert.equal(E.actsFirstVs(u, 0, ds[0], 1, env), false);
  env.tr = 3;
  assert.equal(E.actsFirstVs(u, 0, ds[0], 0, env), false);
});
