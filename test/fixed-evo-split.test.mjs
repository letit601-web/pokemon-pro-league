import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.188: 배루키·개무소·진주몽·카르본·과사삭벌레 진화 모습 고정
 *
 * 무작위로 진화형이 정해지던 다섯 종을 진화할 모습이 정해진 개체로 나눈다.
 * 과사삭벌레는 가라르 리그에서 애프룡·단지래플, 팔데아 리그에서는 과미르 → 과미드라로만 진화한다.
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
  11124: [236, '배루키 (시라소몬 진화)', 1, ['시라소몬']],
  11125: [236, '배루키 (홍수몬 진화)', 1, ['홍수몬']],
  236: [236, '배루키 (카포에라 진화)', 2, ['카포에라']],
  265: [265, '개무소 (뷰티플라이 진화)', 3, ['실쿤', '뷰티플라이']],
  11126: [265, '개무소 (독케일 진화)', 3, ['카스쿤', '독케일']],
  366: [366, '진주몽 (헌테일 진화)', 3, ['헌테일']],
  11127: [366, '진주몽 (분홍장이 진화)', 3, ['분홍장이']],
  935: [935, '카르본 (카디나르마 진화)', 9, ['카디나르마']],
  11128: [935, '카르본 (파라블레이즈 진화)', 9, ['파라블레이즈']],
  840: [840, '과사삭벌레 (애프룡 진화)', 8, ['애프룡']],
  11129: [840, '과사삭벌레 (단지래플 진화)', 8, ['단지래플']],
  11130: [840, '과사삭벌레 (과미드라 진화)', 9, ['과미르', '과미드라']],
};
const FAMILY = [236, 265, 366, 935, 840, ...Object.keys(SPLIT).map(Number)];

function evolve(id, gen, seedValue) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs.find(c => +c.generation === gen) || save.clubs[0];
  const p = engine.makePlayer(engine.toSpec(engine.DEX.get(id), gen), club, 50);
  club.players.push(p);
  let n = 0;
  while (n++ < 4 && engine.evolvePlayer(p, 1)) {}
  return p;
}

test('리그별 시작 후보: 진화 모습이 정해진 개체만 나온다', () => {
  const want = { 1: [11124, 11125], 2: [236], 3: [265, 366, 11126, 11127], 8: [840, 11129], 9: [935, 11128, 11130] };
  for (let g = 1; g <= 9; g++) {
    const got = [...engine.basePool(g)].map(o => o.id).filter(id => FAMILY.includes(id)).sort((a, b) => a - b);
    assert.deepEqual(got, (want[g] || []).sort((a, b) => a - b), 'gen ' + g);
  }
});

test('각 개체는 정해진 모습으로만 진화한다 (과사삭벌레: 가라르 애프룡·단지래플, 팔데아 과미르→과미드라)', () => {
  for (const [id, [base, name, gen, path]] of Object.entries(SPLIT)) {
    const o = engine.DEX.get(+id);
    assert.equal(o.name, name);
    if (+id !== base) assert.equal(o.gen, gen);
    assert.deepEqual([...o.b], [...engine.DEX.get(base).b]);
    assert.deepEqual([...o.type], [...engine.DEX.get(base).type]);
    for (let s = 1; s <= 10; s++) {
      const p = evolve(+id, gen, s * 977777 + +id);
      assert.deepEqual([...p.evolutionHistory].map(h => h.to), path, `${name}: ${p.evolutionHistory.map(h => h.to).join('>')}`);
    }
  }
});

test('분리 개체는 원종의 기술·유전기·특성·스프라이트·몸무게를 그대로 쓴다', () => {
  for (const [id, [base, , gen]] of Object.entries(SPLIT)) {
    if (+id === base) continue;
    const L = engine.learnsetForDex(+id), B = engine.learnsetForDex(base);
    assert.deepEqual(L.lv.map(x => x[0]).sort(), B.lv.map(x => x[0]).sort(), id);
    assert.deepEqual([...L.tm].sort(), [...B.tm].sort(), id);
    assert.deepEqual([...(engine.EGG.get(+id) || [])], [...(engine.EGG.get(base) || [])], id);
    assert.match(engine.pokemonSprite({ dex: +id, name: 'x' }), new RegExp(`sprites/${base}\\.webp`));
    assert.equal(W[+id], W[base]);
    seed = +id;
    const save = engine.starterState(); engine.setState(save);
    const a = engine.makePlayer(engine.toSpec(engine.DEX.get(+id), gen), save.clubs[0], 5);
    const b = engine.makePlayer(engine.toSpec(engine.DEX.get(base), gen), save.clubs[0], 5);
    assert.equal(engine.ensureAbility(a).ability, engine.ensureAbility(b).ability, id);
  }
});

test('기존 저장: 진화 전 개체는 정해져 있던 진화 모습의 개체로 옮기고, 팔데아 과사삭벌레는 과미드라 진화로', () => {
  seed = 99;
  const save = engine.starterState();
  engine.setState(save);
  const byGen = g => save.clubs.find(c => +c.generation === g);
  const mk = (dex, gen, to) => {
    const club = byGen(gen);
    const p = engine.makePlayer(engine.toSpec(engine.DEX.get(dex), gen), club, 5);
    const k = engine.DEX.get(to);
    p.name = engine.DEX.get(dex).name.split(' (')[0];
    p.evoLine = [[k.id, k.name, [...k.type], 30, 1.25]];
    club.players.push(p);
    return p;
  };
  const cases = [
    [mk(236, 1, 106), 11124, '시라소몬'], [mk(236, 1, 107), 11125, '홍수몬'], [mk(236, 2, 237), 236, '카포에라'],
    [mk(265, 3, 266), 265, '뷰티플라이'], [mk(265, 3, 268), 11126, '독케일'],
    [mk(366, 3, 367), 366, '헌테일'], [mk(366, 3, 368), 11127, '분홍장이'],
    [mk(935, 9, 936), 935, '카디나르마'], [mk(935, 9, 937), 11128, '파라블레이즈'],
    [mk(840, 8, 841), 840, '애프룡'], [mk(840, 8, 842), 11129, '단지래플'],
    [mk(840, 9, 841), 11130, '과미드라'], [mk(840, 9, 1011), 11130, '과미드라'],
  ];
  engine.fixRosters();
  for (const [p, id, last] of cases) {
    assert.equal(p.dex, id, p.name);
    assert.equal(p.baseDex, id);
    assert.equal(p.name, engine.DEX.get(id).name);
    while (p.level < 50) p.level++;
    let n = 0; while (n++ < 4 && engine.evolvePlayer(p, 1)) {}
    assert.equal(p.name, last, engine.DEX.get(id).name);
  }
});

test('0.67.189 가라르 야돈: 야도란 진화·야도킹 진화 두 개체로 나뉜다', () => {
  assert.deepEqual([...engine.basePool(8)].map(o => o.id).filter(id => [79, 11024, 11131, 11025, 11032].includes(id)).sort((a, b) => a - b), [11024, 11131]);
  const want = { 11024: ['야돈 (가라르폼·야도란 진화)', '야도란 (가라르폼)'], 11131: ['야돈 (가라르폼·야도킹 진화)', '야도킹 (가라르폼)'] };
  for (const [id, [name, to]] of Object.entries(want)) {
    const o = engine.DEX.get(+id);
    assert.equal(o.name, name);
    assert.deepEqual([...o.b], [90, 65, 65, 40, 40, 15]);
    assert.deepEqual([...o.type], ['에스퍼']);
    for (let s = 1; s <= 10; s++) {
      const p = evolve(+id, 8, s * 977777 + +id);
      assert.deepEqual([...p.evolutionHistory].map(h => h.to), [to]);
    }
    seed = +id;
    const save = engine.starterState(); engine.setState(save);
    assert.equal(engine.ensureAbility(engine.makePlayer(engine.toSpec(o, 8), save.clubs[0], 5)).ability, '먹보');
    assert.match(engine.pokemonSprite({ dex: +id, name }), /sprites\/10164\.webp/);
    assert.equal(W[+id], 36);
  }
  const A = engine.learnsetForDex(11024), B = engine.learnsetForDex(11131);
  assert.deepEqual(B.lv.map(x => x.join(':')).sort(), A.lv.map(x => x.join(':')).sort());
  assert.deepEqual([...B.tm].sort(), [...A.tm].sort());
  // 기존 저장: 야도킹으로 정해진 진화 전 가라르 야돈은 11131 로 옮긴다
  seed = 31;
  const save = engine.starterState(); engine.setState(save);
  const club = save.clubs.find(c => +c.generation === 8);
  const mk = to => { const p = engine.makePlayer(engine.toSpec(engine.DEX.get(11024), 8), club, 5); p.name = '야돈 (가라르폼)'; const k = engine.DEX.get(to); p.evoLine = [[k.id, k.name, [...k.type], 24, 1.25]]; club.players.push(p); return p; };
  const king = mk(11032), bro = mk(11025);
  engine.fixRosters();
  assert.equal(king.dex, 11131); assert.equal(king.name, '야돈 (가라르폼·야도킹 진화)');
  assert.equal(bro.dex, 11024); assert.equal(bro.name, '야돈 (가라르폼·야도란 진화)');
});
