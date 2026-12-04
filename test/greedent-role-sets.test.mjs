import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.199: 요씽리스(820) 더블 실전 세트 + 볼가득넣기·볼주머니·용아열매.
 * 종전 코치는 방어/카운터/누르기/엄청난힘처럼 고유기 볼가득넣기도 열매도 없는 배치를 줬다.
 * 볼가득넣기는 열매를 소모만 하고 열매 효과(회복 등)·볼주머니가 발동하지 않았고, 용아열매는 게임에 없었다.
 * ① 트릭룸 물리 내구형: 볼가득넣기 / 바디프레스·깨물어부수기 / 분노의앞니 / 방어 @ 무화열매·자뭉열매
 * ② 방어 랭크업 바디프레스형: 볼가득넣기 / 바디프레스 / 깨물어부수기 / 방어 @ 용아열매 */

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

function league(seedValue, gen = 1) {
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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(820), gen), club, 50);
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
const SN = [155, 182, 80, 60, 100, 172];
const wall = (i, types = ['노말']) => player('w' + i, 143, '벽' + i, ['몸통박치기'], [260, 60, 160, 60, 160, 40], types, '두꺼운지방');

const GR = [195, 115, 140, 75, 95, 40];
const gr = (name, item, moves) => player(name, 820, name, moves, GR, ['노말'], '볼주머니', item);
const snor = i => player('s' + i, 143, '잠만보' + i, ['몸통박치기'], [230, 90, 90, 65, 110, 30], ['노말'], '두꺼운지방');
const hitter = (i, atk = 150) => player('h' + i, 68, '괴력몬' + i, ['크로스촙'], [165, atk, 100, 85, 105, 75], ['격투'], '노가드');

test('코치는 요씽리스에게 두 실전 세트 중 하나를 주고, 볼가득넣기·열매·볼주머니를 맞춘다', () => {
  const seen = {};
  for (const gen of [8, 9]) for (let s = 1; s <= 10; s++) {
    const p = league(5000 + s * 7919, gen);
    const mv = p.moves, ab = E.ensureAbility(p).ability, set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.ok(mv.includes('볼가득넣기') && mv.includes('방어'), mv.join('/'));
    assert.ok(!mv.includes('카운터') && !mv.includes('엄청난힘'), mv.join('/'));
    assert.equal(ab, '볼주머니');
    assert.match(p.item || '', /열매$/, '볼가득넣기는 열매가 있어야 쓸 수 있다');
    if (set.id === 'def_press') assert.ok(mv.includes('바디프레스') && mv.includes('깨물어부수기'), mv.join('/'));
    else assert.ok(mv.includes('분노의앞니') && (mv.includes('바디프레스') || mv.includes('깨물어부수기')), mv.join('/'));
  }
  assert.ok(seen.def_press >= 5 && seen.tr_cheeks >= 3, JSON.stringify(seen));
});

test('볼가득넣기: 용아열매를 바로 먹어 방어 +3', () => {
  const log = battle(3, [gr('요씽A', '용아열매', ['볼가득넣기', '바디프레스', '깨물어부수기', '방어']), gr('요씽B', '용아열매', ['볼가득넣기', '바디프레스', '깨물어부수기', '방어'])], [snor(1), snor(2), snor(3)]).log;
  const i = log.indexOf('요씽A의 볼가득넣기!');
  assert.ok(i >= 0);
  const seg = log.slice(i, i + 4);
  assert.ok(seg.includes('요씽A의 방어가 크게 올랐다!'), seg.join('\n'));
  assert.ok(seg.includes('요씽A의 용아열매! 방어가 올라갔다.'), seg.join('\n'));
  assert.ok(log.some(l => /^잠만보\d에게 \d+ 피해 효과가 굉장했다!$/.test(l)), '방어 +3 바디프레스');
});

test('볼가득넣기: 회복 열매 효과와 볼주머니 회복이 함께 발동하고, HP가 많을 때는 아낀다', () => {
  let healed = 0, early = 0;
  for (let s = 1; s <= 6; s++) {
    const a = gr('요씽A', '무화열매', ['볼가득넣기', '깨물어부수기', '분노의앞니', '방어']);
    const b = gr('요씽B', '무화열매', ['볼가득넣기', '깨물어부수기', '분노의앞니', '방어']);
    const log = battle(s * 811, [a, b], [hitter(1, 75), snor(2), snor(3)]).log;
    log.forEach((l, i) => {
      if (!/^요씽[AB]의 볼가득넣기!$/.test(l)) return;
      const who = l.slice(0, 3), seg = log.slice(i, i + 5);
      if (seg.some(x => x === '하지만 실패했다!')) return;
      if (seg.some(x => x.startsWith(who + '은(는) 무화열매의 효과로 HP를')) && seg.some(x => x.startsWith(who + '의 볼주머니! HP를'))) healed++;
      if (seg.some(x => x.includes('HP가 가득 차 있었다'))) early++;
    });
  }
  assert.ok(healed >= 2, String(healed));
  assert.equal(early, 0, 'HP가 가득 찬 채 회복 열매를 볼가득넣기로 먹지 않는다');
});

test('용아열매: HP 1/4 이하가 되면 방어 +1', () => {
  let n = 0;
  for (let s = 1; s <= 8 && !n; s++) {
    const a = gr('요씽A', '용아열매', ['방어', '깨물어부수기']);
    const b = gr('요씽B', '용아열매', ['방어', '깨물어부수기']);
    const log = battle(s * 97, [a, b], [hitter(1), hitter(2), hitter(3)]).log;
    n += log.filter(l => /^요씽[AB]의 용아열매! 방어가 올라갔다\.$/.test(l)).length;
  }
  assert.ok(n >= 1);
});
