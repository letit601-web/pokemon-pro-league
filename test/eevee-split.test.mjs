import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.187: 이브이 진화 모습 고정
 *
 * 관동·성도·신오 리그의 이브이는 진화할 때 그 세대 진화형 중 하나로 무작위 진화했다. 사용자 요청:
 * 진화하는 모습이 정해진 이브이 개체로 나눈다 (관동 3 · 성도 2 · 신오 2). 칼로스는 기존 이브이 → 님피아.
 */

const root = process.cwd();
let seed = 21;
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},getState:()=>state,makePlayer,toSpec,evolvePlayer,ensureAbility,learnsetForDex,basePool,fixRosters,pokemonSprite,DEX,MV,EGG};'),
context, { filename: 'app.js' });


const engine = context.__PPL_TEST__;
const W = context.PPL_POKEMON_WEIGHT_KG;

const SPLIT = {
  11117: [134, '샤미드', 1], 11118: [135, '쥬피썬더', 1], 11119: [136, '부스터', 1],
  11120: [196, '에브이', 2], 11121: [197, '블래키', 2],
  11122: [470, '리피아', 4], 11123: [471, '글레이시아', 4],
};

function evolve(id, gen, seedValue) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs.find(c => +c.generation === gen) || save.clubs[0];
  const p = engine.makePlayer(engine.toSpec(engine.DEX.get(id), gen), club, 40);
  club.players.push(p);
  let n = 0;
  while (n++ < 3 && engine.evolvePlayer(p, 1)) {}
  return p;
}

test('관동·성도·신오 리그는 진화 모습이 정해진 이브이만 시작 후보로 나온다', () => {
  const want = { 1: [11117, 11118, 11119], 2: [11120, 11121], 4: [11122, 11123] };
  for (let g = 1; g <= 9; g++) {
    const eev = [...engine.basePool(g)].map(o => o.id).filter(id => id === 133 || SPLIT[id]).sort((a, b) => a - b);
    assert.deepEqual(eev, want[g] || (g === 6 ? [133] : []), 'gen ' + g);
  }
});

test('각 이브이는 정해진 모습 하나로만 진화한다', () => {
  for (const [id, [to, name, gen]] of Object.entries(SPLIT)) {
    const o = engine.DEX.get(+id);
    assert.equal(o.name, `이브이 (${name} 진화)`);
    assert.equal(o.gen, gen);
    assert.deepEqual([...o.b], [...engine.DEX.get(133).b]);
    assert.deepEqual([...o.type], ['노말']);
    for (let s = 1; s <= 12; s++) {
      const p = evolve(+id, gen, s * 97 + +id);
      assert.equal(p.dex, to, `${o.name} → ${p.name}`);
      assert.equal(p.name, name);
    }
  }
  for (let s = 1; s <= 5; s++) assert.equal(evolve(133, 6, s * 11).dex, 700);
});

test('이브이 공통 데이터(기술·유전기·특성·스프라이트·몸무게)를 그대로 쓴다', () => {
  const base = engine.learnsetForDex(133);
  for (const id of Object.keys(SPLIT).map(Number)) {
    const L = engine.learnsetForDex(id);
    assert.deepEqual(L.lv.map(x => x[0]).sort(), base.lv.map(x => x[0]).sort());
    assert.deepEqual([...L.tm].sort(), [...base.tm].sort());
    assert.deepEqual([...engine.EGG.get(id)], [...engine.EGG.get(133)]);
    assert.match(engine.pokemonSprite({ dex: id, name: 'x' }), /sprites\/133\.webp/);
    assert.equal(W[id], 6.5);
    seed = id;
    const save = engine.starterState(); engine.setState(save);
    const p = engine.makePlayer(engine.toSpec(engine.DEX.get(id), SPLIT[id][2]), save.clubs[0], 10);
    assert.equal(engine.ensureAbility(p).ability, engine.ensureAbility(engine.makePlayer(engine.toSpec(engine.DEX.get(133), 1), save.clubs[0], 10)).ability);
  }
});

test('기존 저장의 진화 전 이브이는 이미 정해진 진화 모습의 이브이 개체로 옮긴다', () => {
  seed = 4242;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs[0];
  const made = Object.entries(SPLIT).map(([id, [to]]) => {
    const p = engine.makePlayer(engine.toSpec(engine.DEX.get(133), 1), club, 5);
    const k = engine.DEX.get(to);
    p.evoLine = [[k.id, k.name, [...k.type], 30, 1.25]];
    return [p, +id, to];
  });
  const kalos = engine.makePlayer(engine.toSpec(engine.DEX.get(133), 6), club, 5);
  kalos.evoLine = [[700, '님피아', ['페어리'], 30, 1.25]];
  club.players.push(...made.map(x => x[0]), kalos);
  engine.fixRosters();
  for (const [p, id, to] of made) {
    assert.equal(p.dex, id); assert.equal(p.baseDex, id);
    assert.equal(p.name, engine.DEX.get(id).name);
    assert.equal(p.evoLine[0][0], to);
    while (p.level < 30) p.level++;
    while (engine.evolvePlayer(p, 1)) {}
    assert.equal(p.dex, to);
  }
  assert.equal(kalos.dex, 133);
  assert.equal(kalos.name, '이브이');
});
