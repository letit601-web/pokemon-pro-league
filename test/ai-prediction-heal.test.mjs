import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.215: 회복기 점수(날개쉬기·HP회복 등), 앵콜 고정 공격의 대상 선택, 상대의 방어·날따름 예측(확신이 높은 경우만)을 검증한다. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,statusPick,PPX,setBattleEnv(e){CUR_ENV=e},chooseMove,foePredictedStatus,protThreat,healMoveScore,resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,fakeTearsValue,ITM,DEX,MV,LEARN,EGG,battle};'),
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
const GENG = player('g3', 94, '팬텀', ['섀도볼', '오물폭탄', '방어', '10만볼트'], [135, 85, 80, 150, 95, 130], ['고스트', '독'], '저주받은바디');

const TOGE = player('tg', 468, '토게키스', ['에어슬래시', '날개쉬기', '방어', '매지컬샤인'], [160, 50, 115, 140, 135, 100], ['페어리', '비행'], '하늘의은총', '먹다남은음식');
const WEAK1 = player('w1', 10, '약한상대', ['몸통박치기', '방어'], [150, 60, 80, 30, 80, 40], ['노말'], '탈피');
const WEAK2 = player('w2', 11, '약한상대2', ['몸통박치기', '방어'], [150, 60, 80, 30, 80, 40], ['노말'], '탈피');
const ATK = player('at', 9, '거북왕', ['하이드로펌프', '냉동빔', '방어'], [154, 90, 105, 105, 110, 98], ['물'], '급류');
const GOLEM = player('gl', 76, '딱구리', ['스톤에지', '지진', '깨물어부수기'], [160, 140, 150, 60, 70, 50], ['바위', '땅'], '옹골참');
const CLEF = player('cf', 36, '픽시', ['날따름', '문포스', '방어'], [200, 90, 93, 115, 110, 80], ['페어리'], '매직가드');
const HIT = player('ht', 68, '괴력몬', ['안다리걸기', '스톤에지', '방어'], [165, 150, 100, 75, 105, 75], ['격투'], '노가드');
const SNOR2 = { ...SNOR, id: 'sn2', name: '잠만보2' };

test('회복기: 위협이 약하면 HP 절반 안팎에서 날개쉬기를 쓰고, 체력이 넉넉하면 쓰지 않는다', () => {
  /* 0.67.214까지는 회복량×0.4 점수가 문턱(42)을 넘지 못해 날개쉬기·HP회복을 거의 쓰지 않았다(감사: HP 50% 미만 보유자 20명 중 0회). */
  for (const hp of [50, 70, 80]) {
    const { u, ds, team, env } = statusEnv(TOGE, [SNOR], [WEAK1, WEAK2]);
    try { u.hpNow = hp; assert.equal(E.statusPick(u, ds, team[1], env)?.n, '날개쉬기', `HP ${hp}/160`); } finally { E.setBattleEnv(null); }
  }
  for (const hp of [130, 160]) {
    const { u, ds, team, env } = statusEnv(TOGE, [SNOR], [WEAK1, WEAK2]);
    try { u.hpNow = hp; assert.notEqual(E.statusPick(u, ds, team[1], env)?.n, '날개쉬기', `HP ${hp}/160`); } finally { E.setBattleEnv(null); }
  }
});

test('앵콜 고정: 기술은 고정되지만 대상은 고른다 — 고스트에게 안다리걸기를 쓰지 않는다', () => {
  const { u, ds, env } = statusEnv(HIT, [SNOR], [GENG, SNOR]);
  try {
    u.encore = { n: '안다리걸기', t: 2 }; u.lastMove = '안다리걸기';
    for (let i = 0; i < 6; i++) {
      const c = E.chooseMove(u, ds, env, true);
      assert.equal(c.m.n, '안다리걸기');
      assert.equal(c.t?.name, '잠만보');
    }
  } finally { E.setBattleEnv(null); }
  /* 전투 행동 결정이 앵콜 고정 공격에 무작위 대상(pick) 대신 chooseMove를 쓰는지 */
  assert.ok(app.includes('u.encore&&u.encore.n===lockedMv&&MV[lockedMv].c!=="x"?chooseMove(u,foes,env,true)'));
});

test('방어 예측: HP가 깎이고 직전 턴 방어하지 않은 상대는 방어를 예측해 다른 상대를 노린다 — 직전 턴 방어했거나 체력이 넉넉하면 예측하지 않는다', () => {
  const run = (hp, lm) => {
    const { u, ds, env } = statusEnv(ATK, [SNOR], [SNOR, SNOR2]);
    try {
      ds[0].hpNow = hp; ds[0].lastMove = lm; ds[0].fresh = false;
      return { p: E.foePredictedStatus(ds[0], env), c: E.chooseMove(u, ds, env, false) };
    } finally { E.setBattleEnv(null); }
  };
  const a = run(70, '누르기');
  assert.equal(a.p?.fx, 'prot');
  assert.equal(a.c.t?.name, '잠만보2');
  const b = run(70, '방어');
  assert.equal(b.p, null);
  assert.equal(b.c.t?.name, '잠만보');
  assert.equal(run(235, '누르기').p, null);
});

test('날따름 예측: 첫 턴이나 직전 턴에 날따름을 쓴 상대만 예측하고, 그 경우 유도될 대상을 기준으로 기술을 고른다', () => {
  const run = (turn, lm) => {
    const { u, ds, env } = statusEnv(ATK, [SNOR], [GOLEM, CLEF]);
    try {
      env.turn = turn; ds[1].lastMove = lm; ds[1].fresh = false;
      return { p: E.foePredictedStatus(ds[1], env), c: E.chooseMove(u, ds, env, false) };
    } finally { E.setBattleEnv(null); }
  };
  const t1 = run(1, null);
  assert.equal(t1.p?.fx, 'fm');
  assert.equal(t1.c.t?.name, '픽시');
  assert.equal(run(3, '날따름').p?.fx, 'fm');
  const t3 = run(3, '문포스');
  assert.equal(t3.p, null);
  assert.equal(t3.c.t?.name, '딱구리');
});
