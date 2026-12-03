import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.193: 기습 — 쓰러진 자리를 턴 시작 전에 채우고 나온 포켓몬(돌핀맨)이 그 턴 공격기(웨이브태클)를 써도
 * "이번 턴 교체로 나왔다"로 보고 기습이 실패했다. 빈자리 채우기는 턴 시작 전이라 그 턴에 기술을 고른다. */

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
test('빈자리를 채우고 나온 상대가 공격기를 쓰면 기습은 성공한다', () => {
  let fails = 0, uses = 0, filledHit = 0;
  for (let s = 1; s <= 10; s++) {
    const home = [
      player('bb', 815, '붐볼', ['기습'], [135, 150, 75, 65, 75, 60], ['불꽃'], '리베로'),
      player('al', 593, '보조', ['하이퍼보이스'], [200, 60, 100, 250, 100, 200], ['노말'], '프리즘아머'),
    ];
    const foe = (id, name, hp) => player(id, 964, name, ['웨이브태클'], [hp, 120, 140, 50, 140, 30], ['물'], '마이티체인지');
    const log = battle(s * 977 + 5, home, [foe('a', '약체', 1), foe('b', '돌핀맨B', 260), foe('c', '돌핀맨C', 260)]).log;
    let turn = 0, filled = null;
    log.forEach((l, i) => {
      const tm = l.match(/^— (\d+)턴 —$/); if (tm) turn = +tm[1];
      if (/돌핀맨C이\(가\) 빈자리에 나왔다/.test(l)) filled = turn + 1;
      if (l === '붐볼의 기습!') {
        uses++;
        if (log[i + 1] === '하지만 실패했다!') fails++;
        else if (turn === filled && /^돌핀맨C에게/.test(log[i + 1] || '')) filledHit++;
      }
    });
  }
  assert.ok(uses > 0);
  assert.equal(fails, 0, '공격기를 쓰는 상대에게 기습 실패 ' + fails + '회');
  assert.ok(filledHit > 0, '빈자리를 채운 상대에게 기습이 맞은 경우가 있어야 한다');
});
