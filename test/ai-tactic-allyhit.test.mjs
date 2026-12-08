import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.217: 코치 전술 왕복 줄이기(유지 조건·최소 유지·재진입 대기)와 범위기 동료 피해 비용(먼저 맞아 깎일 HP를 반영한 동료 KO 비용)을 검증한다. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,statusPick,PPX,setBattleEnv(e){CUR_ENV=e},chooseMove,foePredictedStatus,protThreat,healMoveScore,updateBattleTactic,allyHitCost,resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,fakeTearsValue,ITM,DEX,MV,LEARN,EGG,battle};'),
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

const SLOW_TW = player('st', 334, '파비코리', ['순풍', '용의파동', '방어'], [150, 70, 110, 70, 125, 40], ['드래곤', '비행'], '자연회복');
const SLOW2 = player('s2', 464, '거대코뿌리', ['스톤에지', '지진', '방어'], [190, 160, 150, 75, 75, 45], ['땅', '바위'], '하드록');
const FAST1 = player('f1', 135, '쥬피썬더', ['10만볼트', '섀도볼'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');
const FAST2 = player('f2', 445, '한카리아스', ['지진', '역린'], [183, 150, 115, 100, 105, 122], ['드래곤', '땅'], '까칠한피부');

test('코치 전술: 속도 전술로 바꾼 뒤 순풍이 부는 동안은 기본 작전으로 되돌리지 않고, 끝낸 전술은 2턴 동안 다시 꺼내지 않는다', () => {
  const { team, ds, env } = statusEnv(SLOW_TW, [SLOW2], [FAST1, FAST2]);
  try {
    const log = [], teams = env.teams;
    env.side[0].tactic = { id: '', until: 0 };
    E.updateBattleTactic(0, teams, env, 1, log);
    assert.equal(env.side[0].tactic.id, 'speed_shift', log.join('\n'));
    env.side[0].tw = 4;
    for (let t = 2; t <= 5; t++) E.updateBattleTactic(0, teams, env, t, log);
    assert.equal(env.side[0].tactic.id, 'speed_shift');
    assert.ok(!log.some(l => l.includes('기본 작전으로 복귀')), log.join('\n'));
    /* 순풍이 끝나도 여전히 느리면 유지 */
    env.side[0].tw = 0;
    E.updateBattleTactic(0, teams, env, 6, log);
    assert.equal(env.side[0].tactic.id, 'speed_shift');
    /* 순풍을 쓸 선수가 빠지면 복귀하고, 복귀 직후 2턴은 같은 전술을 다시 꺼내지 않는다 */
    teams[0][0].moves = ['용의파동', '방어'];
    E.updateBattleTactic(0, teams, env, 7, log);
    assert.equal(env.side[0].tactic.id, '');
    teams[0][0].moves = ['순풍', '용의파동', '방어'];
    E.updateBattleTactic(0, teams, env, 8, log);
    assert.equal(env.side[0].tactic.id, '');
    E.updateBattleTactic(0, teams, env, 9, log);
    assert.equal(env.side[0].tactic.id, 'speed_shift');
  } finally { E.setBattleEnv(null); }
});

test('범위기 동료 비용: 먼저 움직이는 상대에게 맞아 깎일 동료를 우리 지진이 쓰러뜨릴 것 같으면 비용이 크게 오른다', () => {
  const QUAKER = player('qk', 445, '한카리아스', ['지진', '드래곤클로'], [183, 150, 115, 100, 105, 60], ['드래곤', '땅'], '모래숨기');
  const MATE = player('mt', 25, '피카츄', ['10만볼트'], [120, 60, 60, 60, 70, 50], ['전기'], '정전기');
  const run = (hp, foeSpe) => {
    const { u, team, ds, env } = statusEnv(QUAKER, [MATE], [{ ...FAST2, stats: { ...FAST2.stats, spe: foeSpe } }]);
    try { team[1].hpNow = hp; return E.allyHitCost(u, E.MV['지진'], .75, env); } finally { E.setBattleEnv(null); }
  };
  /* 지진 한 방은 버티는 HP(대략 지진 피해의 1.3배)로 두고, 상대가 느리면 먼저 맞지 않으니 KO 비용이 없고 빠르면 붙는다 */
  const base = run(9999, 30), quake = base / 1.3, hp = Math.ceil(quake * 1.15);
  const safe = run(hp, 30), risky = run(hp, 150);
  assert.ok(Math.abs(safe - base) < 1, `slow foe should add no KO cost: ${safe} vs ${base}`);
  assert.ok(risky >= safe + 60, `slow foe ${safe} / fast foe ${risky}`);
});
