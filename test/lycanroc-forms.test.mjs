import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.185: 루가루암 한낮/한밤중 분리
 *
 * 기존에는 암멍이가 항상 루가루암(한낮의 모습)으로만 진화했다. 사용자 요청: 한낮·한밤중을
 * 각각 별도 개체로 나눠 암멍이가 둘 중 하나로 진화하게 한다.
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},getState:()=>state,makePlayer,toSpec,evolvePlayer,ensureAbility,learnsetForDex,basePool,fixRosters,pokemonSprite,DEX,MV};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;
const W = context.PPL_POKEMON_WEIGHT_KG;

function evolveRockruff(seedValue, gen = 7) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs.find(c => +c.generation === gen) || save.clubs[0];
  const p = engine.makePlayer(engine.toSpec(engine.DEX.get(744), gen), club, 30);
  club.players.push(p);
  let n = 0;
  while (n++ < 3 && engine.evolvePlayer(p, 1)) {}
  return p;
}

test('암멍이는 루가루암 한낮의 모습/한밤중의 모습 두 개체로 나뉘어 진화한다', () => {
  const seen = { 745: 0, 11113: 0 };
  for (let s = 1; s <= 60; s++) {
    const p = evolveRockruff(s * 101);
    assert.ok(p.dex === 745 || p.dex === 11113, `unexpected evolution ${p.dex} ${p.name}`);
    seen[p.dex]++;
    if (p.dex === 745) {
      assert.equal(p.name, '루가루암 (한낮의 모습)');
      assert.deepEqual({ ...p.baseStats }, { hp: 75, atk: 115, def: 65, spa: 55, spd: 65, spe: 112 });
    } else {
      assert.equal(p.name, '루가루암 (한밤중의 모습)');
      assert.deepEqual({ ...p.baseStats }, { hp: 85, atk: 115, def: 75, spa: 55, spd: 75, spe: 82 });
    }
    assert.deepEqual([...p.type], ['바위']);
  }
  assert.ok(seen[745] >= 15 && seen[11113] >= 15, JSON.stringify(seen));
});

test('한밤중의 모습: 도감·스프라이트·특성·몸무게', () => {
  const o = engine.DEX.get(11113);
  assert.equal(o.from, 744);
  assert.equal(o.gen, 7);
  assert.ok(fs.existsSync(path.join(root, 'assets/sprites/10126.webp')));
  assert.match(engine.pokemonSprite({ dex: 11113, name: o.name }), /sprites\/10126\.webp/);
  assert.match(engine.pokemonSprite({ dex: 745, name: '루가루암' }), /sprites\/745\.webp/);
  assert.equal(W[11113], 25);
  let p;
  for (let s = 1; s <= 40 && !(p && p.dex === 11113); s++) p = evolveRockruff(s * 37);
  assert.equal(p.dex, 11113);
  assert.equal(engine.ensureAbility(p).ability, '노가드');
  // 7세대 리그 시작 후보는 그대로 암멍이 하나뿐 (진화형이 따로 출현하지 않음)
  const roots = engine.basePool(7).map(x => x.id);
  assert.ok(roots.includes(744));
  assert.ok(!roots.includes(745) && !roots.includes(11113));
});

test('폼 전용 기술: 액셀록·전광석화는 한낮, 카운터는 한밤중', () => {
  const day = engine.learnsetForDex(745), night = engine.learnsetForDex(11113);
  const has = (L, n) => L.lv.some(x => x[0] === n) || L.tm.includes(n);
  assert.ok(has(day, '액셀록') && has(day, '전광석화') && !has(day, '카운터'));
  assert.ok(!has(night, '액셀록') && !has(night, '전광석화') && has(night, '카운터'));
  for (const n of ['스톤에지', '깨물어부수기', '스텔스록', '기습', '그림자분신', '멀리짖기', '죽기살기', '버티기']) {
    assert.ok(has(night, n), '한밤중의 모습도 공용 기술 ' + n + ' 을 배운다');
  }
  for (let s = 1; s <= 30; s++) {
    const p = evolveRockruff(s * 53);
    if (p.dex === 11113) assert.ok(!p.moves.includes('액셀록'), p.moves.join(','));
    if (p.dex === 745) assert.ok(!p.moves.includes('카운터'), p.moves.join(','));
  }
});

test('기존 저장: 루가루암 이름 정리, 진화 전 암멍이는 한 번만 두 폼 중 하나로 다시 정해진다', () => {
  seed = 777;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs[0];
  const old = engine.makePlayer(engine.toSpec(engine.DEX.get(744), 7), club, 50);
  old.dex = 745; old.name = '루가루암';
  const pups = [];
  for (let i = 0; i < 40; i++) {
    const pup = engine.makePlayer(engine.toSpec(engine.DEX.get(744), 7), club, 5);
    pup.evoLine = [[745, '루가루암', ['바위'], 25, 1.25]];
    pups.push(pup);
  }
  club.players.push(old, ...pups);
  engine.fixRosters();
  assert.equal(old.name, '루가루암 (한낮의 모습)');
  const night = pups.filter(p => p.evoLine[0][0] === 11113).length;
  assert.ok(night > 5 && night < 35, String(night));
  pups.forEach(p => assert.ok(['루가루암 (한낮의 모습)', '루가루암 (한밤중의 모습)'].includes(p.evoLine[0][1])));
  const snap = pups.map(p => p.evoLine[0][0]).join();
  engine.fixRosters();
  assert.equal(pups.map(p => p.evoLine[0][0]).join(), snap, '두 번째 로드에서 다시 굴리지 않는다');
});
