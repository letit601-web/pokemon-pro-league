import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.209: 다부니(531) 더블 실전 세트(특성 치유의마음).
 * ① 트릭룸·치유파동 정석: 트릭룸 / 치유파동 / 도우미 / 방어·매지컬샤인 @멘탈허브
 * ② 앵콜 교란: 앵콜 / 도우미 / 전기자석파·얼어붙은바람 / 트릭룸·방어 @자뭉열매
 * 사슬묶기는 본가에서 다부니가 배우지 못한다(습득표에 추가하지 않음). */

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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(531), gen), club, 50);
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

test('코치는 다부니에게 두 실전 세트 중 하나를 통째로 주고, 특성은 치유의마음', () => {
  const seen = {};
  for (const gen of [2, 3, 4, 5, 8, 9]) for (let s = 1; s <= 8; s++) {
    const p = league(6000 + s * 7919, gen);
    const mv = [...p.moves], set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.equal(p.ability, '치유의마음');
    assert.ok(!mv.includes('사슬묶기'));
    if (set.id === 'tr_pulse') {
      assert.ok(['트릭룸', '치유파동', '도우미'].every(n => mv.includes(n)), mv.join('/'));
      assert.ok(mv.includes('방어') || mv.includes('매지컬샤인'), mv.join('/'));
      assert.ok(['멘탈허브', '리샘열매', '자뭉열매'].includes(p.item), p.item);
    } else {
      assert.equal(set.id, 'encore_disrupt');
      assert.ok(mv.includes('앵콜') && mv.includes('도우미'), mv.join('/'));
      assert.ok(mv.includes('전기자석파') || mv.includes('얼어붙은바람'), mv.join('/'));
      assert.ok(mv.includes('트릭룸') || mv.includes('방어'), mv.join('/'));
      assert.ok(['자뭉열매', '먹다남은음식', '리샘열매'].includes(p.item), p.item);
    }
  }
  assert.ok(seen.tr_pulse >= seen.encore_disrupt && seen.encore_disrupt >= 5, JSON.stringify(seen));
});

test('트릭룸형: 빠른 상대·느린 동료면 첫 턴 트릭룸을 깐다', () => {
  const st = E.levelStats({ hp: 103, atk: 60, def: 86, spa: 60, spd: 86, spe: 50 }, 50, { n: '차분', up: 'spd', dn: 'atk' });
  const au = player('au', 531, '다부니', ['트릭룸', '치유파동', '도우미', '방어'], [st.hp, st.atk, st.def, st.spa, st.spd, st.spe], ['노말'], '치유의마음', '멘탈허브');
  const slow = player('sl', 464, '거대코뿌리', ['스톤에지', '지진', '방어'], [190, 160, 150, 75, 75, 45], ['땅', '바위'], '하드록');
  const mid = player('md1', 395, '엠페르트1', ['파도타기', '러스터캐논', '방어'], [159, 105, 108, 131, 121, 80], ['물', '강철'], '급류');
  const fast = player('fs1', 135, '쥬피썬더1', ['10만볼트', '섀도볼', '방어'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');
  const log = battle(3, [au, slow], [fast, mid]).log;
  const t1 = log.slice(0, log.indexOf('— 2턴 —'));
  assert.ok(t1.includes('다부니의 트릭룸!') && t1.includes('이상한 공간이 펼쳐졌다!'), log.join('\n'));
});

/* 0.67.210: 공격기가 없는 다부니는 쓸 만한 기술이 없을 때 대체 선택(fallbackPickMove)으로 기술 목록 첫 칸을 골라
 * 우리 편이 깐 트릭룸을 다음 턴 스스로 해제하고, 걸 대상이 없는 앵콜을 연타해 실패했다. */
const pairs = log => log.map((l, i) => [l, log[i + 1] || '']);
const sturdyDuo = (moves, item) => [
  player('au', 531, '다부니', moves, [400, 60, 200, 60, 200, 50], ['노말'], '치유의마음', item),
  player('sl', 464, '거대코뿌리', ['스톤에지', '지진', '방어'], [300, 160, 250, 75, 250, 45], ['땅', '바위'], '하드록'),
];

test('트릭룸형: 우리 편이 깐 트릭룸을 할 일이 없다고 스스로 해제하지 않는다', () => {
  for (let sd = 1; sd <= 6; sd++) {
    const fast = player('fs1', 135, '쥬피썬더', ['10만볼트', '섀도볼', '방어'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');
    const fairy = player('md1', 36, '픽시', ['문포스', '방어'], [170, 80, 93, 115, 110, 80], ['페어리'], '매직가드');
    const log = battle(sd, sturdyDuo(['트릭룸', '치유파동', '도우미', '방어'], '멘탈허브'), [fast, fairy]).log;
    assert.ok(log.includes('이상한 공간이 펼쳐졌다!'), log.join('\n'));
    for (const [a, b] of pairs(log)) assert.ok(!(a === '다부니의 트릭룸!' && b === '공간이 원래대로 돌아왔다.'), log.join('\n'));
  }
});

test('앵콜형: 앵콜을 걸 대상이 없거나 이미 걸려 있으면 앵콜을 연타하지 않는다', () => {
  for (let sd = 1; sd <= 6; sd++) {
    const zard = player('fs1', 6, '리자몽', ['화염방사', '에어슬래시'], [150, 90, 85, 130, 90, 120], ['불꽃', '비행'], '맹화');
    const fairy = player('md1', 36, '픽시', ['문포스'], [170, 80, 93, 115, 110, 80], ['페어리'], '매직가드');
    const log = battle(sd, sturdyDuo(['앵콜', '도우미', '전기자석파', '방어'], '자뭉열매'), [zard, fairy]).log;
    for (const [a, b] of pairs(log)) assert.ok(!(a === '다부니의 앵콜!' && b === '하지만 실패했다!'), log.join('\n'));
  }
});
