import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.197: 저수·축전·건조피부 흡수 회복과 대체 기술 선택.
 * 변신한 메타몽(만타인)과 만타인이 서로 공격이 통하지 않아 PP를 다 쓴 뒤, 메타몽의 발버둥 반동(1/4)을 만타인의 파도타기가
 * 저수 회복(1/4)으로 매 턴 그대로 메워 줬다. 회복이 로그에 안 나와 HP가 안 닳는 버그처럼 보였고, 만타인은 상대를 회복시키는
 * 파도타기를 계속 골랐다(쓸 만한 기술이 없을 때 PP가 남은 첫 공격기를 고르는 대체 선택). */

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
const SN = [155, 182, 80, 60, 100, 172];
const wall = (i, types = ['노말']) => player('w' + i, 143, '벽' + i, ['몸통박치기'], [260, 60, 160, 60, 160, 40], types, '두꺼운지방');



const manta = (hp) => ({ ...player('mt', 226, '만타인', ['와이드가드', '날개쉬기', '파도타기', '하이드로펌프'], [160, 50, 90, 100, 160, 90], ['물', '비행'], '저수', '먹다남은음식'), ...(hp ? { hpNow: hp } : {}) });
const ditto = () => player('dt', 132, '메타몽', ['변신'], [123, 60, 60, 60, 60, 60], ['노말'], '괴짜');

test('저수로 물 기술을 흡수해 회복하면 로그에 회복량이 나온다', () => {
  const a = player('sq', 7, '꼬부기', ['물대포'], [150, 60, 60, 100, 60, 200], ['물'], '급류');
  const b = player('sq2', 7, '꼬부기B', ['물대포'], [150, 60, 60, 100, 60, 200], ['물'], '급류');
  /* 배틀 시작 시 HP가 가득 차므로 생명의구슬 반동으로 HP를 깎아 둔다 */
  const t1 = player('l1', 131, '라프라스', ['몸통박치기'], [200, 60, 80, 60, 80, 10], ['물', '얼음'], '저수', '생명의구슬');
  const t2 = player('l2', 131, '라프라스B', ['몸통박치기'], [200, 60, 80, 60, 80, 10], ['물', '얼음'], '저수', '생명의구슬');
  const log = battle(901, [a, b], [t1, t2]).log;
  const heal = log.filter(l => /^라프라스B?(은\(는\)|은|는) 저수\(으\)로 HP를 \d+ 회복했다\.$/.test(l));
  assert.ok(heal.length >= 2, log.slice(0, 30).join('\n'));
  const i = log.indexOf(heal[0]);
  assert.match(log[i - 1], /^라프라스B?의 저수! 물대포/);
  /* HP가 가득 찬 상태에서 흡수하면 회복 문구 없음 */
  assert.ok(!log.slice(0, log.indexOf('— 2턴 —')).some(l => /저수\(으\)로 HP를/.test(l)));
});

test('변신 메타몽 대 만타인: 상대를 회복시키는 파도타기를 계속 쓰지 않아 발버둥 반동으로 승부가 난다', () => {
  for (const s of [11, 29, 47]) {
    const log = battle(s, [manta()], [ditto()]).log;
    const st = log.indexOf('메타몽의 발버둥!');
    assert.ok(st > 0, '발버둥까지 가야 한다');
    const after = log.slice(st), ko = after.indexOf('메타몽 전투불능!');
    assert.ok(ko > 0, after.slice(0, 40).join('\n'));
    const turns = after.slice(0, ko).filter(l => /^— \d+턴 —$/.test(l)).length;
    /* 종전에는 매 턴 파도타기 저수 회복이 반동을 메워 끝나지 않았다. 날개쉬기 PP가 떨어지면 남은 기술이 물 기술뿐이라 몇 번은 어쩔 수 없다. */
    assert.ok(turns <= 8, String(turns));
    /* 만타인은 날개쉬기 PP가 남아 있는 동안에는 상대를 회복시키는 물 기술을 쓰지 않는다 */
    const out = after.findIndex(l => /레드리그: 만타인[^|]*PP 소진: [^|]*날개쉬기/.test(l));
    const water = after.findIndex(l => /^만타인의 (파도타기|하이드로펌프)!$/.test(l));
    assert.ok(water < 0 || (out >= 0 && water > out), after.slice(0, 30).join('\n'));
  }
});
