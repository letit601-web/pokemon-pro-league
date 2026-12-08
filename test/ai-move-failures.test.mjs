import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.216: 실패하는 기술 줄이기 — 봉인(상대 필드 전체), 기습 성공 가중치, 트랩셸 발동 확률, 카운터·미러코트(분류별 마지막 피해), 대체 선택의 반드시 실패할 변화기, 같은 턴 앵콜·도발 겹치기. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,statusPick,PPX,setBattleEnv(e){CUR_ENV=e},chooseMove,foePredictedStatus,protThreat,healMoveScore,imprisonedNames,suckerSuccessW,trapShellW,sidePlanHas,resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,fakeTearsValue,ITM,DEX,MV,LEARN,EGG,battle};'),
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

const SPEC = player('sp', 135, '쥬피썬더', ['10만볼트', '섀도볼'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');
const PHYS = player('ph', 68, '괴력몬', ['크로스촙', '스톤에지'], [165, 150, 100, 75, 105, 100], ['격투'], '노가드');
const SUPPORT = player('su', 113, '럭키', ['알낳기', '방어', '전기자석파', '도우미'], [300, 20, 30, 40, 100, 50], ['노말'], '자연회복');
const WOBB = player('wb', 202, '마자용', ['카운터', '미러코트'], [400, 40, 80, 40, 80, 30], ['에스퍼'], '그림자밟기');
const TORK = player('tk', 324, '코터스', ['트랩셸', '방어'], [140, 85, 160, 85, 90, 20], ['불꽃'], '하얀연기');
const YAWN = player('yw', 79, '야돈', ['앵콜', '도발', '방어', '사이코키네시스'], [170, 65, 110, 60, 80, 15], ['물', '에스퍼'], '둔감');

test('봉인: 넘겨받은 상대 목록이 일부여도 상대 필드 전체의 봉인을 본다', () => {
  const { u, ds, env } = statusEnv(SNOR, [GENG], [SPEC, PHYS]);
  try {
    ds[1]._imp = { names: ['누르기'] };
    assert.ok(E.imprisonedNames(u, [ds[0]]).has('누르기'));
    assert.ok(E.imprisonedNames(u, []).has('누르기'));
  } finally { E.setBattleEnv(null); }
});

test('기습: 공격기가 없는 상대는 0, 공격기만 있으면 1, 직전 턴 내 기습이 실패했으면 절반', () => {
  const { u, ds, env } = statusEnv(GENG, [SNOR], [SUPPORT, PHYS]);
  try {
    assert.equal(E.suckerSuccessW(u, ds[0], env), 0);
    assert.equal(E.suckerSuccessW(u, ds[1], env), 1);
    u._prevFail = true; u.lastMove = '기습';
    assert.equal(E.suckerSuccessW(u, ds[1], env), .5);
  } finally { E.setBattleEnv(null); }
});

test('트랩셸: 물리 공격이 나에게 올 때만 가치가 있다', () => {
  {
    const { u, ds, env } = statusEnv(TORK, [SNOR], [SPEC, { ...SPEC, id: 'sp2', name: '쥬피썬더2' }]);
    try { assert.ok(E.trapShellW(u, ds, env) < .05); } finally { E.setBattleEnv(null); }
  }
  {
    const { u, team, ds, env } = statusEnv(TORK, [SNOR], [PHYS]);
    try { team[1].hpNow = 0; assert.ok(E.trapShellW(u, ds, env) >= .7); } finally { E.setBattleEnv(null); }
  }
});

test('미러코트: 특수로 맞은 뒤 물리로 또 맞아도 특수 피해의 2배를 되돌린다(본가) — 종전에는 마지막 피해만 봐서 실패했다', () => {
  let ok = 0;
  for (let s = 1; s <= 4; s++) {
    const log = battle(s, [{ ...WOBB, moves: ['미러코트'] }], [SPEC, PHYS]).log;
    const i = log.indexOf('마자용의 미러코트!');
    if (i >= 0 && /^쥬피썬더에게 \d+ 피해/.test(log[i + 1] || '')) ok++;
  }
  assert.ok(ok >= 3, `미러코트 성공 ${ok}/4`);
});

test('대체 선택: 나를 칠 기술 분류에 맞는 카운터·미러코트를 고르고, 먹을 열매가 없는 볼가득넣기는 뒤로 미룬다', () => {
  const { u, ds, env } = statusEnv(WOBB, [SNOR], [SPEC]);
  try {
    /* 공격기가 없으면 chooseMove는 대체 선택(fallbackPickMove)으로 간다 */
    assert.equal(E.chooseMove(u, ds, env).m.n, '미러코트');
    u.moves = ['볼가득넣기', '미러코트']; u.item = null;
    assert.equal(E.chooseMove(u, ds, env).m.n, '미러코트');
  } finally { E.setBattleEnv(null); }
});

test('같은 턴 동료가 앵콜·도발을 이미 건 상대에게는 겹쳐 걸지 않는다', () => {
  const { u, team, ds, env } = statusEnv(YAWN, [SNOR], [SUPPORT, { ...SUPPORT, id: 'su2', name: '럭키2' }]);
  try {
    ds.forEach(d => { d.lastMove = '알낳기'; d.fresh = false; });
    env._sidePlan = { s: 0, fx: new Set(['encore', 'taunt']), tg: new Set(['encore|su', 'taunt|su', 'encore|su2', 'taunt|su2']) };
    assert.ok(E.sidePlanHas(u, 'encore', ds[0], env));
    const r = E.statusPick(u, ds, team[1], env);
    assert.ok(!r || !['앵콜', '도발'].includes(r.n), r && r.n);
    env._sidePlan = { s: 0, fx: new Set(), tg: new Set() };
    const r2 = E.statusPick(u, ds, team[1], env);
    assert.ok(r2 && ['앵콜', '도발'].includes(r2.n), r2 && r2.n);
  } finally { E.setBattleEnv(null); }
});
