import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.192: 프리폴 — 종전에는 일반 1턴 공격기처럼 1턴째 바로 피해를 줬다.
 * 이제 1턴째 대상을 붙잡아 함께 하늘로(대상은 행동 불가·공중 반무적), 2턴째 떨어뜨려 피해를 준다.
 * 200kg 이상·대타는 실패, 비행 타입은 붙잡혀도 피해 0, 파워허브로 건너뛸 수 없다. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetContext,acxCoachCtx,fakeOutThreat,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle,learnsetForDex,moveOwners,exclusiveMoves};'),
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
const LU = (item, extra = []) => player('lu', 701, '루차불', ['프리폴', ...extra], [153, 112, 95, 94, 83, 138], ['격투', '비행'], '유연', item);
const BUD = () => player('bd', 475, '엘레이드', ['사이코커터'], [143, 145, 85, 85, 135, 100], ['에스퍼', '격투'], '정신력');
const SLOW = (id, name) => player(id, 475, name, ['사이코커터'], [150, 60, 100, 60, 100, 30], ['에스퍼', '격투'], '정신력');
function turns(log) {
  const out = []; let cur = null;
  for (const l of log) { if (/^— \d+턴 —$/.test(l)) { cur = []; out.push(cur); } else if (cur) cur.push(l); }
  return out;
}

test('프리폴: 1턴째 붙잡아 하늘로(피해 없음·대상 행동 불가), 2턴째 피해', () => {
  const log = battle(11, [LU(), player('al', 143, '아군', ['방어'], [260, 60, 160, 60, 160, 20], ['노말'], '두꺼운지방')], [SLOW('t1', '느림보1'), SLOW('t2', '느림보2'), SLOW('t3', '느림보3')]).log;
  const T = turns(log);
  const t1 = T[0], t2 = T[1];
  const i = t1.findIndex(l => l.startsWith('루차불의 프리폴!'));
  assert.ok(i >= 0, t1.join('\n'));
  assert.match(t1[i + 1], /붙잡아 하늘 높이 데려갔다/);
  const victim = t1[i + 1].match(/(느림보\d)을\(를\)/)[1];
  assert.ok(!t1.some(l => l.startsWith(victim + '에게') && /피해/.test(l)), '1턴째 피해 없음\n' + t1.join('\n'));
  assert.ok(t1.some(l => l === victim + '은(는) 하늘에 붙잡혀 있어 움직일 수 없다!'), '대상은 1턴째 행동 불가\n' + t1.join('\n'));
  const j = t2.findIndex(l => l.startsWith('루차불의 프리폴!'));
  assert.ok(j >= 0, t2.join('\n'));
  assert.match(t2[j + 1], new RegExp('^' + victim + '에게 \\d+ 피해'));
  assert.ok(!t2.some(l => l === victim + '은(는) 하늘에 붙잡혀 있어 움직일 수 없다!') || t2.findIndex(l => l === victim + '은(는) 하늘에 붙잡혀 있어 움직일 수 없다!') < j);
});

test('프리폴: 파워허브로 충전 턴을 건너뛰지 못한다', () => {
  const T = turns(battle(13, [LU('파워허브'), BUD()], [SLOW('t1', '느림보1'), SLOW('t2', '느림보2'), SLOW('t3', '느림보3')]).log);
  const i = T[0].findIndex(l => l.startsWith('루차불의 프리폴!'));
  assert.ok(i >= 0);
  assert.match(T[0][i + 1], /붙잡아 하늘 높이 데려갔다/);
});

test('프리폴: 200kg 이상은 들어 올리지 못하고, AI는 그런 상대를 노리지 않는다', () => {
  const heavy = id => player(id, 143, '잠만보' + id, ['몸통박치기'], [260, 110, 85, 85, 130, 30], ['노말'], '두꺼운지방');
  const log = battle(17, [LU(null, ['크로스촙']), BUD()], [heavy('a'), heavy('b'), heavy('c')]).log;
  assert.ok(!log.some(l => l.startsWith('루차불의 프리폴!')), '200kg 이상 상대에게 프리폴을 고르지 않는다');
});

test('프리폴: 비행 타입은 붙잡혀도 떨어질 때 피해를 받지 않는다', () => {
  const bird = id => player(id, 18, '피죤투' + id, ['날개치기'], [160, 100, 95, 90, 90, 30], ['노말', '비행'], '날카로운눈');
  const log = battle(19, [LU(), BUD()], [bird('a'), bird('b'), bird('c')]).log;
  const i = log.findIndex(l => /땅으로 떨어졌다! 하지만 비행 타입이라 효과가 없는 것 같다/.test(l));
  if (log.some(l => /붙잡아 하늘 높이 데려갔다/.test(l))) assert.ok(i >= 0, log.join('\n'));
  assert.ok(!log.some((l, k) => l.startsWith('루차불의 프리폴!') && /^피죤투.에게 \d+ 피해/.test(log[k + 1] || '')));
});
