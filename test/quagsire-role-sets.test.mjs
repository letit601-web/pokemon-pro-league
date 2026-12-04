import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.202: 누오(195) 더블 실전 세트 + 하품 교체 AI.
 * 종전 코치는 방어/앵콜/대지의힘/아쿠아브레이크 같은 공격 배치에 하품·HP회복이 없었고(HP회복 유전기 누락) 특성은 저수뿐이었다.
 * ① 천진 랭크업 저지 서포트: 하품 / 방어 / HP회복 / 지진(땅 약점 동료가 많으면 열탕) @ 먹다남은음식
 * ② 저수 물·전기 견제형: 지진(또는 대지의힘) / 하품 / 방어 / HP회복 @ 먹다남은음식
 * 교체 AI: 하품 졸음(이번 턴 끝에 잠듦)이면 마무리할 수 없을 때 교체해 졸음을 푼다. */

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

function league(seedValue, gen = 2) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  const baseIds = [...E.DEX.keys()].filter(id => id <= 1025 && !E.DEX.get(id).from && !E.DEX.get(id).leg);
  for (const c of save.clubs) {
    for (let i = 0; i < 5; i++) {
      const id = baseIds[Math.floor(seededMath.random() * baseIds.length)];
      const p = E.makePlayer(E.toSpec(E.DEX.get(id), c.generation), c, 50);
      let g = 0; while (g++ < 4 && E.evolvePlayer(p, 1)) {}
      c.players.push(p);
    }
  }
  const club = save.clubs.find(c => +c.generation === gen);
  const hc = E.makePlayer(E.toSpec(E.DEX.get(195), gen), club, 50);
  club.players.push(hc);
  for (const c of save.clubs) E.coachBrief(c, 1);
  return hc;
}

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
const QS = [170, 105, 105, 85, 85, 55];
const qs = (name, item, moves, ab = '천진') => player(name, 195, name, moves, QS, ['물', '땅'], ab, item);
const snor = i => player('s' + i, 143, '잠만보' + i, ['몸통박치기', '누르기'], [230, 130, 90, 65, 110, 30], ['노말'], '두꺼운지방');
const mach = i => player('m' + i, 68, '괴력몬' + i, ['크로스촙', '스톤에지'], [165, 150, 100, 85, 105, 75], ['격투'], '노가드');
const YAWN = ['하품', '방어', 'HP회복', '열탕'];

test('누오는 유전기 HP회복을 배운다', () => {
  assert.ok(E.moveAccessFor({ dex: 195, level: 50, moves: [], learned: [] }, 'HP회복').ok);
  assert.ok(E.moveAccessFor({ dex: 194, level: 50, moves: [], learned: [] }, 'HP회복').ok);
});

test('코치는 누오에게 두 실전 세트 중 하나를 주고 세트에 맞는 특성(천진/저수)을 준다', () => {
  const seen = {};
  for (const gen of [2, 1, 5]) for (let s = 1; s <= 8; s++) {
    const p = league(5000 + s * 7919, gen);
    const mv = p.moves, set = E.roleSetOf(p), ab = E.ensureAbility(p).ability;
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.ok(mv.includes('하품') && mv.includes('방어') && mv.includes('HP회복'), mv.join('/'));
    assert.ok(!mv.includes('앵콜') && !mv.includes('아쿠아브레이크'), mv.join('/'));
    assert.ok(mv.some(n => ['지진', '대지의힘', '열탕'].includes(n)), mv.join('/'));
    assert.equal(ab, set.id === 'unaware_yawn' ? '천진' : '저수', set.id);
    assert.equal(p.item, '먹다남은음식');
  }
  assert.ok(seen.unaware_yawn >= 5 && seen.absorb_check >= 5, JSON.stringify(seen));
});

test('하품: 졸음 상태의 포켓몬은 마무리할 수 없으면 다음 턴에 교체해 졸음을 푼다', () => {
  let swaps = 0, slept = 0;
  for (let s = 1; s <= 5; s++) {
    const log = battle(s * 7, [qs('누오A', '먹다남은음식', YAWN), qs('누오B', '먹다남은음식', YAWN)], [mach(1), mach(2), snor(3)]).log;
    swaps += log.filter(l => /교체! .*\(하품 졸음 회피\)$/.test(l)).length;
    slept += log.filter(l => /^괴력몬\d은\(는\) 잠듦 상태가 되었다!$/.test(l)).length;
  }
  assert.ok(swaps >= 3, String(swaps));
});

test('하품: 교체할 포켓몬이 없으면 그대로 잠든다', () => {
  const log = battle(7, [qs('누오A', '먹다남은음식', YAWN), qs('누오B', '먹다남은음식', YAWN), qs('누오C', '먹다남은음식', YAWN)], [snor(1), snor(2)]).log;
  assert.ok(log.some(l => /^잠만보\d은\(는\) 졸음을 느꼈다!$/.test(l)));
  assert.ok(!log.some(l => l.includes('하품 졸음 회피')));
  assert.ok(log.some(l => /^잠만보\d은\(는\) 잠듦 상태가 되었다!$/.test(l)));
});
