import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.141: 코치 지원기 슬롯 배분
 * - 방어는 지원기 슬롯을 소비한다(이전 판은 슬롯과 무관하게 항상 먼저 배정 → 방어 66.9% vs 목표 57.2%)
 * - 퀵가드는 supScore 분기가 없어 점수가 0으로 고정돼 있었다(100시즌 0회 배정)
 * - 원념의칼·페이탈클로는 공식 습득 종이 학습표에 없어 습득 0종이었다
 */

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
  getElementById: element,
  querySelectorAll: () => [], querySelector: () => null,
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
assert.ok(app.includes(boot), 'test harness must intercept the browser-only app bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachBrief,DEX,makePlayer,toSpec,evolvePlayer,moveOwners,MV};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;

function buildSave(seedValue) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const baseIds = [...engine.DEX.keys()].filter(id => id <= 1025 && !engine.DEX.get(id).from);
  for (const club of save.clubs) {
    for (let i = 0; i < 6; i++) {
      const id = baseIds[Math.floor(seededMath.random() * baseIds.length)];
      const p = engine.makePlayer(engine.toSpec(engine.DEX.get(id), club.generation), club, 50);
      let guard = 0;
      while (guard++ < 4 && engine.evolvePlayer(p, 1)) { /* 진화 가능하면 진화 */ }
      club.players.push(p);
    }
  }
  return save;
}

function roster(seedValue, seasons = 4) {
  const tally = {};
  let players = 0;
  for (let t = 1; t <= seasons; t++) {
    const save = buildSave(seedValue + t * 17);
    for (const club of save.clubs) engine.coachBrief(club, 1);
    for (const club of save.clubs) {
      for (const p of club.players) {
        players++;
        for (const n of new Set(p.moves)) tally[n] = (tally[n] || 0) + 1;
      }
    }
  }
  const share = n => 100 * (tally[n] || 0) / players;
  return { share, players, tally };
}

test('방어는 지원기 슬롯을 소비하므로 목표 채용률 근처에서 멈춘다', () => {
  const { share } = roster(2100);
  const rate = share('방어');
  /* 목표 57.2%. 슬롯을 무시하면 66~70%까지 치솟는다(0.67.140 실측 66.9%). */
  assert.ok(rate < 63, '방어 채용률이 슬롯 상한을 넘었다: ' + rate.toFixed(2) + '%');
  assert.ok(rate > 40, '방어 채용률이 지나치게 낮다: ' + rate.toFixed(2) + '%');
});

test('퀵가드는 지원기 점수 분기가 있어 실제로 배정된다', () => {
  /* supScore에 qg 분기가 없으면 점수가 0으로 고정되어 한 번도 배정되지 않는다. */
  assert.match(app, /if\(f==="qg"\)\{const _foePri=/);
  const { share } = roster(2100);
  assert.ok(share('퀵가드') > 0, '퀵가드가 한 번도 배정되지 않았다');
});

/* 0.67.141 확인: 판별을 배우는 39종은 전부 방어도 배운다. 그래서 "방어를 못 배우면 판별" 분기는 실제로 발동하지 않는다.
   판별은 원래 상대의 방어를 뚫는 기술(공격기)이라 보호기로 취급하면 안 되고, 별도 구현이 필요하다. 이 테스트는
   그 사실(판별이 보호기 슬롯에서 채용되지 않는다)을 고정해, 나중에 판별을 제대로 구현할 때 여기서 드러나게 한다. */
test('판별은 방어와 같은 보호기 슬롯을 쓰지 않는다(방어 학습 종이 전부 방어를 먼저 고른다)', () => {
  const learn = engine.LEARN || vm.runInContext('LEARN', context);
  const has = (L, n) => L.lv.some(x => x[0] === n) || L.tm.includes(n);
  const feintOnly = [...learn].filter(([, L]) => has(L, '판별') && !has(L, '방어'));
  assert.equal(feintOnly.length, 0, '방어 없이 판별만 배우는 종이 생기면 이 분기를 다시 봐야 한다');
  const { share } = roster(2100);
  assert.equal(share('판별'), 0, '판별은 보호기 슬롯으로 채용되면 안 된다');
});

test('원념의칼·페이탈클로·사죄의마음은 공식 습득 종이 학습표에 있다', () => {
  const owners = engine.moveOwners();
  for (const n of ['원념의칼', '페이탈클로', '사죄의마음']) {
    assert.ok(engine.MV[n], n + '이 MOVES에 없다');
    assert.ok((owners[n] || 0) >= 1, n + ' 습득 종이 0이다');
  }
  assert.equal(engine.DEX.get(937).name, '파라블레이즈');
  assert.equal(engine.DEX.get(983).name, '대도각참');
});

test('지원기 슬롯 배정이 전투 기술 4칸을 넘기지 않는다', () => {
  const save = buildSave(2400);
  for (const club of save.clubs) engine.coachBrief(club, 1);
  for (const club of save.clubs) {
    for (const p of club.players) {
      assert.equal(p.moves.length, 4, p.name + ' 기술이 4개가 아니다: ' + p.moves.join(','));
      assert.equal(new Set(p.moves).size, 4, p.name + ' 기술 중복: ' + p.moves.join(','));
    }
  }
});
