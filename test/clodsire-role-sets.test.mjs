import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.207: 토오(980) 더블 실전 세트.
 * ① 천진 랭크업 억지·하품 서포트: 지진(땅 무효 동료)/분함의발구르기, 독찌르기(페어리·풀)/맹독(내구형), 하품, HP회복/방어 @먹다남은음식
 * ② 저수 물 카운터·저주 요새: 분함의발구르기 / 독찌르기 / 저주 / HP회복 @검은진흙
 * 저주(9M)·HP회복(팔데아 우파 9E)이 습득표에 없어 보강. */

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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(980), gen), club, 50);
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
const CS = [205, 95, 80, 65, 120, 40];
const cs = (item, moves, ab) => player('cs', 980, '토오', moves, CS, ['독', '땅'], ab, item);

test('토오는 저주(기술머신)와 HP회복(유전기)을 배울 수 있다', () => {
  const ls = E.learnsetForDex(980);
  assert.ok(ls.tm.includes('저주'));
  assert.ok((E.EGG.get(980) || []).includes('HP회복'));
  assert.ok((E.EGG.get(11074) || []).includes('HP회복'));
});

test('코치는 토오에게 두 실전 세트 중 하나를 통째로 주고, 세트에 맞는 특성·도구를 준다', () => {
  const seen = {}, slot = {};
  for (const gen of [2, 3, 4, 5, 8, 9]) for (let s = 1; s <= 8; s++) {
    const p = league(6000 + s * 7919, gen);
    const mv = [...p.moves], set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    if (set.id === 'unaware_yawn') {
      assert.equal(p.ability, '천진');
      assert.ok(mv.includes('하품'), mv.join('/'));
      assert.ok(mv.includes('지진') || mv.includes('분함의발구르기'), mv.join('/'));
      assert.ok(mv.includes('독찌르기') || mv.includes('맹독'), mv.join('/'));
      assert.ok(mv.includes('HP회복') || mv.includes('방어'), mv.join('/'));
      assert.ok(['먹다남은음식', '리샘열매', '검은진흙'].includes(p.item), p.item);
      mv.forEach(n => { slot[n] = (slot[n] || 0) + 1; });
    } else {
      assert.equal(set.id, 'absorb_curse');
      assert.equal(p.ability, '저수');
      assert.deepEqual(mv.slice().sort(), ['분함의발구르기', '독찌르기', '저주', 'HP회복'].sort());
      assert.ok(['검은진흙', '자뭉열매', '먹다남은음식'].includes(p.item), p.item);
    }
  }
  assert.ok(seen.unaware_yawn >= 25 && seen.absorb_curse >= 3, JSON.stringify(seen));
  assert.ok(slot['분함의발구르기'] > 0 && slot['지진'] > 0 && slot['독찌르기'] > 0 && slot['맹독'] > 0, JSON.stringify(slot));
});

test('저수 저주형: 물 기술을 흡수하고 저주로 공격·방어를 올린다', () => {
  const water = i => player('wt' + i, 9, '거북왕' + i, ['파도타기', '물대포'], [154, 103, 120, 105, 125, 98], ['물'], '급류');
  const brute = i => player('br' + i, 68, '괴력몬' + i, ['인파이트', '스톤에지'], [165, 150, 100, 85, 105, 75], ['격투'], '노가드');
  const log = battle(9, [cs('검은진흙', ['분함의발구르기', '독찌르기', '저주', 'HP회복'], '저수'), brute(9)], [water(1), brute(2)]).log;
  assert.ok(log.includes('토오의 저주!'), log.join('\n'));
  assert.ok(log.some(l => l.startsWith('토오의 저수!')), log.join('\n'));
  assert.ok(log.some(l => l.includes('토오는 검은진흙(으)로 HP를')), log.join('\n'));
});
