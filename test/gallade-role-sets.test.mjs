import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.213: 엘레이드(475) 더블 실전 세트(특성 예리함 = 날카로운인도, 베기 기술 위력 1.5배).
 * ① 초점렌즈 급소 어태커: 성스러운칼 / 사이코커터 / 야습 / 방어 @초점렌즈
 * ② 돌격조끼 돌파형: 성스러운칼 / 사이코커터·아쿠아커터 / 야습 / 탁쳐서떨구기 @돌격조끼
 * ③ 가드 서포터형: 성스러운칼 / 사이코커터·아쿠아커터 / 야습 / 와이드가드·퀵가드 @기합의띠·자뭉열매
 * 엔진 기술명: 패스트가드 = 퀵가드. 야습은 랄토스 계열 유전기.
 * 함께: 바크아웃 같은 공격·특공 하락 부가효과의 가치를 상대의 실제 위협(그 분류로 줄 수 있는 피해)으로 매긴다. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetContext,acxCoachCtx,fakeOutThreat,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle,learnsetForDex,moveOwners,exclusiveMoves,abxCritRate};'),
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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(475), gen), club, 50);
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


test('코치는 엘레이드에게 세 실전 세트 중 하나를 통째로 주고, 특성은 예리함', () => {
  const seen = {};
  for (const gen of [1, 2, 3, 4, 5, 6, 7, 8, 9]) for (let s = 1; s <= 6; s++) {
    const p = league(6000 + s * 7919, gen);
    const mv = [...p.moves], set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.equal(p.ability, '예리함');
    assert.ok(mv.includes('성스러운칼') && mv.includes('야습'), mv.join('/'));
    if (set.id === 'scope_crit') {
      assert.ok(mv.includes('사이코커터') && mv.includes('방어'), mv.join('/'));
      assert.equal(p.item, '초점렌즈');
    } else if (set.id === 'av_breaker') {
      assert.ok(mv.includes('탁쳐서떨구기') && (mv.includes('사이코커터') || mv.includes('아쿠아커터')), mv.join('/'));
      assert.ok(mv.every(n => E.MV[n].c !== 'x'), '돌격조끼는 공격기만: ' + mv.join('/'));
      assert.equal(p.item, '돌격조끼');
    } else {
      assert.equal(set.id, 'guard_support');
      assert.ok(mv.includes('와이드가드') || mv.includes('퀵가드'), mv.join('/'));
      assert.ok(['기합의띠', '자뭉열매', '먹다남은음식'].includes(p.item), p.item);
    }
  }
  assert.ok(seen.scope_crit >= 10 && seen.av_breaker >= 10 && seen.guard_support >= 5, JSON.stringify(seen));
});

test('야습은 랄토스 계열 유전기로 엘레이드가 배울 수 있고, 기습·페이탈클로는 배우지 못한다', () => {
  const save = E.starterState(); E.setState(save);
  const p = E.makePlayer(E.toSpec(E.DEX.get(475), 4), save.clubs[0], 50);
  assert.ok(E.moveAccessFor(p, '야습').ok);
  for (const n of ['기습', '페이탈클로']) assert.ok(!E.moveAccessFor(p, n).ok, n);
});

test('초점렌즈 + 사이코커터는 급소 2단계(50%), 성스러운칼은 1단계(1/8)', () => {
  const g = { name: '엘레이드', ability: '예리함', item: '초점렌즈', abPick: { dex: 475, to: '예리함' }, _ad: 475, moves: [] };
  assert.equal(E.abxCritRate(g, E.MV['사이코커터']), 1 / 2);
  assert.equal(E.abxCritRate(g, E.MV['성스러운칼']), 1 / 8);
  assert.equal(E.abxCritRate({ ...g, item: '' }, E.MV['사이코커터']), 1 / 8);
});

const gl = (moves, item) => player('gl', 475, '엘레이드', moves, [143, 145, 85, 63, 135, 100], ['에스퍼', '격투'], '예리함', item);
const snorlax = (id, name) => player(id, 143, name, ['누르기', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const quake = () => player('f1', 445, '한카리아스', ['지진', '방어'], [183, 150, 115, 100, 105, 122], ['드래곤', '땅'], '까칠한피부');
const heat = () => player('f2', 6, '리자몽', ['열풍', '방어'], [153, 104, 98, 129, 105, 120], ['불꽃', '비행'], '맹화');
const claw = () => player('f1', 445, '한카리아스', ['드래곤크루', '방어'], [183, 150, 115, 100, 105, 122], ['드래곤', '땅'], '까칠한피부');
const flame = () => player('f2', 6, '리자몽', ['화염방사', '방어'], [153, 104, 98, 129, 105, 120], ['불꽃', '비행'], '맹화');
const guardSet = () => gl(['성스러운칼', '사이코커터', '야습', '와이드가드'], '기합의띠');

test('가드 서포터형: 상대가 광역기를 쓰면 와이드가드로 팀 전체를 지키고, 단일기뿐이면 가드 대신 공격한다', () => {
  for (let sd = 1; sd <= 4; sd++) {
    const log = battle(sd, [guardSet(), snorlax('m', '잠만보')], [quake(), heat()]).log;
    assert.ok(log.includes('잠만보는 와이드가드로 상대의 전체 공격을 막아냈다!'), log.join('\n'));
    const single = battle(sd, [guardSet(), snorlax('m', '잠만보')], [claw(), flame()]).log;
    const used = single.filter(l => l.startsWith('엘레이드의 '));
    assert.ok(used.length && !used.includes('엘레이드의 와이드가드!'), single.join('\n'));
  }
});

const um = E.levelStats({ hp: 95, atk: 65, def: 110, spa: 60, spd: 130, spe: 65 }, 50, { n: '신중', up: 'spd', dn: 'spa' });
const umbreon = () => player('um', 197, '블래키', ['바크아웃', '속임수', '방어'], [um.hp, um.atk, um.def, um.spa, um.spd, um.spe], ['악'], '정신력', '먹다남은음식');
const bulk = (id, name) => player(id, 143, name, ['누르기', '방어'], [400, 60, 200, 60, 200, 30], ['노말'], '두꺼운지방');
const spec = (id, name) => player(id, 135, name, ['10만볼트', '시그널빔'], [140, 60, 80, 130, 95, 110], ['전기'], '축전');
const phys = (id, name) => player(id, 135, name, ['와일드볼트', '시저크로스'], [140, 130, 80, 60, 95, 110], ['전기'], '축전');

test('바크아웃: 특수 어태커를 상대로는 특공 하락의 가치를 인정해 쓰고, 물리 어태커에게는 쓰지 않는다', () => {
  let vsSpec = 0, vsPhys = 0;
  for (let sd = 1; sd <= 6; sd++) {
    const a = battle(sd, [umbreon(), bulk('m', '잠만보')], [spec('f1', '쥬피썬더'), spec('f2', '썬더볼트')]).log;
    const b = battle(sd, [umbreon(), bulk('m', '잠만보')], [phys('f1', '쥬피썬더'), phys('f2', '썬더볼트')]).log;
    vsSpec += a.filter(l => l === '블래키의 바크아웃!').length;
    vsPhys += b.filter(l => l === '블래키의 바크아웃!').length;
  }
  assert.ok(vsSpec >= 4 && vsPhys === 0, JSON.stringify({ vsSpec, vsPhys }));
});
