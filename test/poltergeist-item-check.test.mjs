import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.191: 폴터가이스트는 대상이 도구를 지니지 않으면 실패한다(PPX onTryHit).
 * 종전 AI는 기합의띠가 이미 소모된 네이티오에게 폴터가이스트를 계속 골라 매 턴 "효과가 없는 것 같다"로 헛돌았다. */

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
const RUN = () => player('ru', 867, '화강돌', ['폴터가이스트', '지진', '트릭룸', '방어'], [165, 115, 165, 70, 125, 50], ['땅', '고스트'], '떠도는영혼', '먹다남은음식');
const ALLY = () => player('al', 468, '토게키스', ['에어슬래시', '방어'], [160, 70, 115, 140, 135, 100], ['페어리', '비행'], '하늘의은총');

test('도구가 없는 상대에게는 폴터가이스트를 고르지 않는다(기합의띠 소모 후 포함)', () => {
  let poltFail = 0, poltHit = 0;
  for (let s = 1; s <= 8; s++) {
    const foes = [
      player('x1', 178, '네이티오', ['사이코키네시스', '열풍'], [137, 85, 90, 115, 90, 115], ['에스퍼', '비행'], '일찍기상', '기합의띠'),
      player('x2', 196, '에브이', ['사이코키네시스'], [140, 85, 80, 150, 115, 130], ['에스퍼'], '매직미러'),
      player('x3', 196, '에브이B', ['사이코키네시스'], [140, 85, 80, 150, 115, 130], ['에스퍼'], '매직미러'),
    ];
    const log = battle(s * 977 + 3, [RUN(), ALLY()], foes).log;
    log.forEach((l, i) => {
      if (!l.startsWith('화강돌의 폴터가이스트!')) return;
      const next = log[i + 1] || '';
      /* 같은 턴에 교체로 들어온 대상은 예측할 수 없으므로 제외(본가와 동일) */
      let k = i; while (k > 0 && !log[k].startsWith('— ')) k--;
      const switched = log.slice(k, i).some(x => x.includes('전장에 나왔다') || x.includes('빈자리에 나왔다'));
      if (next.includes('효과가 없는')) { if (!switched) poltFail++; } else poltHit++;
    });
  }
  assert.equal(poltFail, 0, '도구 없는 대상에게 폴터가이스트 ' + poltFail + '회');
  assert.ok(poltHit > 0, '도구를 지닌 대상에게는 여전히 폴터가이스트를 쓴다');
});
