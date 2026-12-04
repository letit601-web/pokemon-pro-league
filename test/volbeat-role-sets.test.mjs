import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.204: 볼비트(313) 더블 실전 세트(짓궂은마음) + 배턴터치·반딧불 AI.
 * ① 선턴 순풍·앵콜 서포터: 순풍 / 앵콜 / 전기자석파·도발 / 유턴 @ 기합의띠·은밀망토
 * ② 날씨·화력 보조형: 순풍 / 비바라기·쾌청 / 도우미 / 앵콜 @ 기합의띠·반감 열매
 * ③ 반딧불 바톤터치 연계형: 반딧불 / 배턴터치 / 순풍 / 앵콜 @ 기합의띠
 * AI: 짓궂은마음 서포터가 공격기가 없다는 이유로 위험 회피 교체하지 않고, 반딧불은 넘길 특수 어태커가 있을 때만, 배턴터치는 특수 어태커에게 넘긴다. */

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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(313), gen), club, 50);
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
const VB = [140, 78, 95, 68, 105, 105];
const vb = (name, item, moves, ab = '짓궂은마음') => player(name, 313, name, moves, VB, ['벌레'], ab, item);
const wall = i => player('w' + i, 242, '해피' + i, ['알낳기'], [330, 20, 220, 95, 155, 75], ['노말'], '자연회복');
const snor = i => player('s' + i, 143, '잠만보' + i, ['몸통박치기', '누르기'], [230, 130, 90, 65, 110, 30], ['노말'], '두꺼운지방');
const fast = i => player('f' + i, 143, '질주' + i, ['몸통박치기', '누르기'], [200, 110, 80, 65, 80, 140], ['노말'], '두꺼운지방');
const gengar = i => player('g' + i, 94, '팬텀' + i, ['섀도볼', '오물폭탄', '방어'], [135, 85, 80, 150, 95, 130], ['고스트', '독'], '저주받은바디', '');

test('볼비트는 비바라기를 배운다(본가 기술머신)', () => {
  assert.ok(E.moveAccessFor({ dex: 313, level: 50, moves: [], learned: [] }, '비바라기').ok);
});

test('코치는 볼비트에게 세 실전 세트 중 하나와 짓궂은마음을 준다', () => {
  const seen = {};
  for (const gen of [3, 4, 8]) for (let s = 1; s <= 8; s++) {
    const p = league(7000 + s * 7919, gen);
    const mv = p.moves, set = E.roleSetOf(p), ab = E.ensureAbility(p).ability;
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.equal(ab, '짓궂은마음');
    assert.ok(mv.every(n => E.MV[n] && E.MV[n].c === 'x' || n === '유턴'), mv.join('/'));
    assert.ok(mv.includes('순풍') || mv.includes('반딧불'), mv.join('/'));
    if (set.id === 'glow_baton') assert.ok(mv.includes('배턴터치'));
    if (set.id === 'weather_help') assert.ok(mv.includes('도우미') && (mv.includes('비바라기') || mv.includes('쾌청')));
  }
  assert.ok(seen.tw_encore >= 8 && seen.glow_baton >= 2, JSON.stringify(seen));
});

test('짓궂은마음 볼비트는 첫 턴 위험 회피로 빠지지 않고 선공 순풍을 깐다', () => {
  for (const s of [7, 11, 23]) {
    const log = battle(s, [vb('볼비트A', '기합의띠', ['순풍', '앵콜', '전기자석파', '유턴']), wall(9), gengar(1)], [fast(1), fast(2), fast(3)]).log;
    const t1 = log.slice(0, log.indexOf('— 2턴 —'));
    assert.ok(!t1.some(l => l.startsWith('볼비트A 교체!')), t1.join('\n'));
    assert.equal(t1.find(l => /의 (순풍|누르기|몸통박치기)!$/.test(l)), '볼비트A의 순풍!', t1.join('\n'));
  }
});

test('반딧불로 올린 특공은 배턴터치로 대기 중인 특수 어태커(앞 순번 물리 어태커가 아니라)에게 넘긴다', () => {
  for (const s of [7, 11]) {
    const log = battle(s, [vb('볼비트A', '기합의띠', ['반딧불', '배턴터치', '순풍', '앵콜']), vb('볼비트B', '기합의띠', ['순풍', '앵콜']), snor(5), gengar(1)], [wall(1), wall(2)]).log;
    assert.ok(log.includes('볼비트A의 반딧불!'));
    assert.ok(log.some(l => l === '볼비트A의 배턴터치! 팬텀1이(가) 능력 변화를 이어받아 전장에 나왔다.'), log.slice(0, 30).join('\n'));
  }
});

test('넘길 특수 어태커가 없으면 반딧불·배턴터치를 쓰지 않는다', () => {
  const log = battle(7, [vb('볼비트A', '기합의띠', ['반딧불', '배턴터치', '순풍', '앵콜']), vb('볼비트B', '기합의띠', ['순풍', '앵콜']), snor(5)], [wall(1), wall(2)]).log;
  const head = log.slice(0, log.indexOf('— 4턴 —'));
  assert.ok(!head.includes('볼비트A의 반딧불!'), head.join('\n'));
  assert.ok(!head.includes('볼비트A의 배턴터치!'));
});
