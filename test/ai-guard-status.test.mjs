import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.218: 보호기 연속 사용(사전 점검 부작용), 개인 보호기 목록, 상태이상 변화기의 막히는 대상(황금몸·절대안깸·신비의부적·대타), 도발 중 대체 선택, 카운터류 대체 선택 예측을 검증한다. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,statusPick,PPX,setBattleEnv(e){CUR_ENV=e},chooseMove,foePredictedStatus,protThreat,healMoveScore,updateBattleTactic,allyHitCost,statusMoveBlockedOn,ctrHitW,resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,fakeTearsValue,ITM,DEX,MV,LEARN,EGG,battle};'),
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

const TYPH = player('ty', 979, '트래피더', ['스레드트랩', '덤벼들기', '독찌르기'], [140, 70, 80, 50, 80, 50], ['벌레'], '불면');
const FOE1 = player('f1', 445, '한카리아스', ['지진', '역린'], [183, 150, 115, 100, 105, 122], ['드래곤', '땅'], '까칠한피부');
const FOE2 = player('f2', 135, '쥬피썬더', ['10만볼트', '섀도볼'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');

test('보호기 연속 사용: AI 사전 점검(canTry)이 연속 사용 카운트를 바꾸지 않아, 직전 턴에 성공한 스레드트랩은 다시 쓰면 약 1/3만 성공한다', () => {
  const { u, ds, env } = statusEnv(TYPH, [], [FOE1, FOE2]);
  try {
    const m = E.MV['스레드트랩'];
    let ok = 0; const N = 300;
    for (let i = 0; i < N; i++) {
      u._px.extra.stall_turn = env.turn - 1; u._px.extra.stall_streak = 1;
      const before = JSON.stringify(u._px.extra);
      E.PPX.canTry(env, u, m, ds);
      assert.equal(JSON.stringify(u._px.extra), before, 'canTry must not mutate extra');
      const rec = { uses: 0, hits: 0, misses: 0, damage: 0, kos: 0 };
      if (E.PPX.tryMove(env, u, 0, m, ds, null, rec, []) !== false) ok++;
    }
    assert.ok(ok / N > .2 && ok / N < .5, `success rate ${ok}/${N}`);
  } finally { E.setBattleEnv(null); }
});

test('개인 보호기: 직전 턴에 보호한(prot2) 트래피더는 위기여도 스레드트랩을 고르지 않는다', () => {
  const { u, ds, env } = statusEnv(TYPH, [], [FOE1, FOE2]);
  try {
    u.hpNow = Math.round(u.stats.hp * .3); u.prot2 = true;
    const r = E.statusPick(u, ds, null, env);
    assert.notEqual(r && r.n, '스레드트랩');
  } finally { E.setBattleEnv(null); }
});

const VOLB = player('vb', 314, '볼비트', ['전기자석파', '순풍', '도우미'], [140, 60, 75, 60, 85, 105], ['벌레'], '짓궂은마음');
const GHOL = player('gh', 1000, '타부자고', ['섀도볼', '러스터캐논'], [162, 65, 115, 153, 111, 104], ['강철', '고스트'], '황금몸');
const KOMA = player('km', 775, '자말라', ['난동부리기', '껴안기'], [140, 135, 85, 95, 115, 85], ['노말'], '절대안깸');
const PLAIN = player('pl', 20, '레트라', ['필살앞니', '깨물어부수기'], [130, 101, 80, 60, 90, 117], ['노말'], '근성');

test('상태이상 대상: 황금몸·절대안깸 상대에게는 전기자석파를 걸지 않고, 걸 수 있는 상대가 있으면 그쪽을 고른다', () => {
  for (const blocked of [GHOL, KOMA]) {
    const { u, ds, env } = statusEnv(VOLB, [], [blocked, PLAIN]);
    try {
      assert.equal(E.statusMoveBlockedOn(u, ds[0], 'par', E.MV['전기자석파'], env), true, blocked.name);
      assert.equal(E.statusMoveBlockedOn(u, ds[1], 'par', E.MV['전기자석파'], env), false);
      const r = E.statusPick(u, ds, null, env);
      if (r && r.n === '전기자석파') assert.notEqual(r._target && r._target.name, blocked.name);
    } finally { E.setBattleEnv(null); }
  }
  /* 신비의부적·대타 */
  const { u, ds, env } = statusEnv(VOLB, [], [PLAIN]);
  try {
    env.side[1].sg = 3;
    assert.equal(E.statusMoveBlockedOn(u, ds[0], 'par', E.MV['전기자석파'], env), true);
    env.side[1].sg = 0; ds[0].subHP = 30;
    assert.equal(E.statusMoveBlockedOn(u, ds[0], 'par', E.MV['전기자석파'], env), true);
  } finally { E.setBattleEnv(null); }
});

const SUPP = player('sp', 764, '큐아링', ['앵콜', '도우미', '전기자석파', '방어'], [130, 52, 110, 81, 148, 110], ['페어리'], '힐링시프트');

test('도발 중 대체 선택: 변화기만 가진 포켓몬은 도발 중 변화기를 고르지 않는다(본가: 고를 수 없어 발버둥)', () => {
  const { u, ds, env } = statusEnv(SUPP, [], [FOE1]);
  try {
    u.taunt = 2;
    const c = E.chooseMove(u, ds, env);
    assert.ok(c && c.m && c.m.c !== 'x', JSON.stringify(c && c.m && c.m.n));
  } finally { E.setBattleEnv(null); }
});

test('카운터 예측: 상대가 이번 턴 나를 물리로 칠 것 같으면 높고, 특수만 있으면 0이다', () => {
  const WOB = player('wb', 202, '마자용', ['카운터', '미러코트', '앵콜', '길동무'], [265, 53, 78, 53, 78, 53], ['에스퍼'], '그림자밟기');
  const SPEC = player('sx', 135, '쥬피썬더', ['10만볼트'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');
  const PHYS = player('px', 68, '괴력몬', ['크로스촙'], [165, 150, 100, 85, 105, 75], ['격투'], '노가드');
  {
    const { u, ds, env } = statusEnv(WOB, [], [PHYS]);
    try { assert.ok(E.ctrHitW(u, ds, env, 'p') > .5); assert.equal(E.ctrHitW(u, ds, env, 's'), 0); } finally { E.setBattleEnv(null); }
  }
  {
    const { u, ds, env } = statusEnv(WOB, [], [SPEC]);
    try { assert.equal(E.ctrHitW(u, ds, env, 'p'), 0); assert.ok(E.ctrHitW(u, ds, env, 's') > .5); } finally { E.setBattleEnv(null); }
  }
});
