import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.219: 사우전드애로·떨어뜨리기(떠 있는 상대 적중·땅으로 떨어뜨리기·교체 시 해제)와 기습·질풍신뢰의 대상 변화기 예측을 검증한다. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,statusPick,PPX,setBattleEnv(e){CUR_ENV=e},chooseMove,foePredictedStatus,protThreat,healMoveScore,updateBattleTactic,allyHitCost,statusMoveBlockedOn,ctrHitW,suckerSuccessW,foeStatusRaw,calcDmg,resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,fakeTearsValue,ITM,DEX,MV,LEARN,EGG,battle};'),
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

const ZYG = player('zg', 718, '지가르데', ['사우전드애로', '지진'], [200, 120, 141, 101, 115, 105], ['드래곤', '땅'], '오라브레이크');
const TOGE = player('tg', 468, '토게키스', ['에어슬래시', '매지컬샤인'], [160, 60, 115, 140, 135, 100], ['페어리', '비행'], '하늘의은총');
const BRONZ = player('bz', 437, '동탁군', ['자이로볼', '트릭룸'], [142, 109, 136, 99, 136, 33], ['강철', '에스퍼'], '부유');
const ROCK = player('rk', 76, '딱구리', ['스톤에지'], [140, 130, 150, 75, 85, 65], ['바위', '땅'], '옹골참');

test('사우전드애로: 비행 타입·부유·풍선 상대에게도 맞고(비행은 등배), 지진은 그대로 무효', () => {
  const { u, ds, env } = statusEnv(ZYG, [], [TOGE, { ...BRONZ, item: '풍선' }]);
  try {
    const [toge, bronz] = ds;
    assert.equal(E.calcDmg(u, E.MV['지진'], toge, 1, env).eff, 0);
    assert.equal(E.calcDmg(u, E.MV['사우전드애로'], toge, 1, env).eff, 1);
    assert.equal(E.calcDmg(u, E.MV['지진'], bronz, 1, env).eff, 0);
    assert.ok(E.calcDmg(u, E.MV['사우전드애로'], bronz, 1, env).eff > 0);
  } finally { E.setBattleEnv(null); }
});

test('떨어뜨려진 상대(smacked)는 지진에도 맞고, 교체(resetVolatile)하면 다시 뜬다', () => {
  const { u, ds, env } = statusEnv(ZYG, [], [TOGE]);
  try {
    const toge = ds[0];
    toge.smacked = true;
    assert.equal(E.calcDmg(u, E.MV['지진'], toge, 1, env).eff, 1);
    E.resetVolatile(toge);
    assert.equal(E.calcDmg(u, E.MV['지진'], toge, 1, env).eff, 0);
  } finally { E.setBattleEnv(null); }
});

test('전투: 사우전드애로에 맞은 토게키스는 땅으로 떨어진다', () => {
  const Z = { ...ZYG, moves: ['사우전드애로'], learned: ['사우전드애로'] };
  const T = { ...TOGE, moves: ['매지컬샤인'], learned: ['매지컬샤인'], stats: { ...TOGE.stats, hp: 400 } };
  const r = battle(41, [Z, { ...ROCK, id: 'r1' }], [T, { ...ROCK, id: 'r2' }]);
  const text = JSON.stringify(r).slice(0, 2000000);
  assert.ok(text.includes('토게키스은(는) 땅으로 떨어졌다!') || text.includes('토게키스는 땅으로 떨어졌다'), '떨어뜨리기 로그 없음');
});

test('기습 성공 가중치: 대상이 이번 턴 트릭룸을 쓸 것으로 보이면 크게 낮아진다', () => {
  const SUCK = player('sk', 625, '절각참', ['기습', '아이언헤드'], [140, 145, 120, 60, 85, 90], ['악', '강철'], '지기싫음');
  const FAST = player('fs', 135, '쥬피썬더', ['10만볼트'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');
  const { u, team, ds, env } = statusEnv(SUCK, [FAST], [BRONZ, { ...ROCK, stats: { ...ROCK.stats, spe: 30 } }]);
  try {
    const raw = E.foeStatusRaw(ds[0], env);
    assert.ok(raw && raw.n === '트릭룸', '전제: 동탁군은 트릭룸 예상 — ' + (raw && raw.n));
    const w = E.suckerSuccessW(u, ds[0], env);
    assert.ok(w < .3, 'w=' + w + ' (예측 없이는 변화기 비율만 봐서 0.75)');
    const w2 = E.suckerSuccessW(u, ds[1], env);
    assert.ok(w2 >= .9, 'attacker w=' + w2);
  } finally { E.setBattleEnv(null); }
});
