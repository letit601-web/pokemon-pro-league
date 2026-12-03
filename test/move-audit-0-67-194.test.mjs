import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.194: 자체 점검으로 찾은 기술 버그 묶음.
 * 성묘 위력 고정 50 / 엑셀브레이크 효과 굉장 보정 없음 / 아쿠아커터 급소율 / 반드시 맞는 기술 이름 오타(마법의잎)·누락(마그넷봄·스마트혼)
 * 고스트다이브·섀도다이브가 방어를 뚫지 못함 / 메가런처·방음·예리함 기술 목록 누락 / AI의 기선제압·기습 헛사용. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetContext,acxCoachCtx,fakeOutThreat,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle,learnsetForDex,moveOwners,exclusiveMoves,calcDmg,moveVariant,hitChance,HIGH_CRIT_MOVES,ALWAYS_HIT_MOVES,PROTECT_PIERCE_MOVES,ABX_SOUND,ABX_SLICE,PULSE_MOVES,chooseMove};'),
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
const U = (moves, types = ['노말']) => ({ ...player('u', 25, '시험자', moves, [200, 150, 120, 150, 120, 200], types, '없음'), s: 0, hpNow: 200, st: {} });
const F = (types) => ({ ...player('f', 143, '상대', ['몸통박치기'], [300, 60, 150, 60, 150, 20], types, '없음'), s: 1, hpNow: 300, st: {} });

test('성묘: 쓰러진 아군 1마리당 위력 +50 (최대 300)', () => {
  const u = U(['성묘'], ['고스트']), d = F(['노말', '격투']);
  const ally = n => ({ ...player('a' + n, 25, '아군' + n, ['몸통박치기'], [100, 1, 1, 1, 1, 1], ['노말'], '없음'), s: 0, hpNow: 0 });
  const env = k => ({ teams: [[u, ...Array.from({ length: k }, (_, i) => ally(i))], [d]], side: [{}, {}] });
  assert.equal(E.moveVariant(u, E.MV['성묘'], d, env(0)).p, 50);
  assert.equal(E.moveVariant(u, E.MV['성묘'], d, env(2)).p, 150);
  assert.equal(E.moveVariant(u, E.MV['성묘'], d, env(5)).p, 300);
  assert.equal(E.moveVariant(u, E.MV['성묘'], d, env(7)).p, 300);
});

test('엑셀브레이크: 효과가 굉장하면 위력 1.33배', () => {
  const u = U(['엑셀브레이크'], ['격투']);
  assert.equal(E.moveVariant(u, E.MV['엑셀브레이크'], F(['노말']), { teams: [[u], []] }).p, 133);
  assert.equal(E.moveVariant(u, E.MV['엑셀브레이크'], F(['에스퍼']), { teams: [[u], []] }).p, 100);
});

test('기술 목록: 급소율·반드시 명중·방어 관통·소리·베기·파동', () => {
  assert.ok(E.HIGH_CRIT_MOVES.has('아쿠아커터'));
  for (const n of ['매지컬리프', '마그넷봄', '스마트혼']) assert.ok(E.ALWAYS_HIT_MOVES.has(n), n);
  assert.ok(!E.ALWAYS_HIT_MOVES.has('마법의잎'));
  for (const n of ['고스트다이브', '섀도다이브']) assert.ok(E.PROTECT_PIERCE_MOVES.has(n), n);
  for (const n of ['플레어송', '매혹의보이스', '사이코노이즈']) assert.ok(E.ABX_SOUND.has(n), n);
  for (const n of ['사죄의찌르기', '신비의칼']) assert.ok(E.ABX_SLICE.has(n), n);
  assert.ok(E.PULSE_MOVES.has('근원의파동'));
  for (const set of [E.ALWAYS_HIT_MOVES, E.PROTECT_PIERCE_MOVES, E.ABX_SOUND, E.ABX_SLICE, E.PULSE_MOVES, E.HIGH_CRIT_MOVES])
    for (const n of set) assert.ok(E.MV[n] || ['이차원러시'].includes(n), '목록에 게임에 없는 기술 이름: ' + n);
});

test('고스트다이브는 2턴째 방어를 뚫는다', () => {
  let pierced = 0;
  for (let s = 1; s <= 6; s++) {
    const a = player('g', 487, '기라티나', ['고스트다이브'], [210, 150, 140, 120, 140, 110], ['고스트', '드래곤'], '프레셔');
    const b = player('al', 143, '아군', ['방어'], [260, 60, 160, 60, 160, 20], ['노말'], '두꺼운지방');
    const P = id => player(id, 80, '방어왕' + id, ['방어'], [200, 60, 120, 100, 120, 30], ['에스퍼'], '둔감');
    const log = battle(s * 313, [a, b], [P(1), P(2), P(3)]).log;
    if (log.some(l => /고스트다이브.{0,4} .+의 보호를 관통했다/.test(l))) pierced++;
  }
  assert.ok(pierced > 0);
});

test('AI: 선공 공격기가 없는 상대에게 기선제압을 고르지 않는다', () => {
  let used = 0;
  for (let s = 1; s <= 6; s++) {
    const a = player('uh', 448, '루카리오', ['기선제압', '인파이트'], [145, 130, 90, 135, 90, 110], ['격투', '강철'], '정신력');
    const b = player('al', 143, '아군', ['방어'], [260, 60, 160, 60, 160, 20], ['노말'], '두꺼운지방');
    const W = id => player(id, 143, '잠만보' + id, ['누르기'], [260, 110, 85, 85, 130, 30], ['노말'], '두꺼운지방');
    const log = battle(s * 911, [a, b], [W(1), W(2), W(3)]).log;
    used += log.filter(l => l === '루카리오의 기선제압!').length;
  }
  assert.equal(used, 0);
});

test('빈자리를 채우고 나온 포켓몬은 그 턴에 만나자마자를 쓸 수 있다', () => {
  let ok = 0, fail = 0;
  for (let s = 1; s <= 8; s++) {
    const home = [
      player('h1', 593, '광역', ['하이퍼보이스'], [200, 60, 100, 250, 100, 200], ['노말'], '프리즘아머'),
      player('h2', 143, '벽', ['방어'], [300, 60, 200, 60, 200, 10], ['노말'], '두꺼운지방'),
    ];
    const away = [
      player('a1', 25, '약체', ['몸통박치기'], [1, 50, 50, 50, 50, 10], ['노말'], '없음'),
      player('a2', 143, '버팀', ['몸통박치기'], [300, 60, 200, 60, 200, 10], ['노말'], '두꺼운지방'),
      player('a3', 767, '갑주무사', ['만나자마자'], [150, 145, 140, 60, 90, 40], ['벌레', '물'], '전투무장'),
    ];
    const log = battle(s * 4241 + 9, home, away).log;
    log.forEach((l, i) => { if (l === '갑주무사의 만나자마자!') { if (log[i + 1] === '하지만 실패했다!' && !log.slice(Math.max(0, i - 6), i).some(x => /방어 태세/.test(x))) fail++; else ok++; } });
  }
  assert.ok(ok > 0, '만나자마자를 쓴 적이 있어야 한다');
  assert.equal(fail, 0);
});
