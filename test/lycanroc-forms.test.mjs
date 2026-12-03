import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.185: 루가루암 한낮/한밤중 분리
 *
 * 기존에는 암멍이가 항상 루가루암(한낮의 모습)으로만 진화했다. 사용자 요청: 한낮·한밤중을
 * 각각 별도 개체로 나눠 암멍이가 둘 중 하나로 진화하게 한다.
 * 0.67.186: 황혼의 모습까지 포함해 암멍이도 진화할 모습별 3개체(744 한낮·11114 한밤중·11115 황혼)로 나누고,
 * 셋 모두 알로라(7세대) 리그 시작 후보에 나오게 한다.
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

function evolveRockruff(seedValue, pupId = 744, gen = 7) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs.find(c => +c.generation === gen) || save.clubs[0];
  const p = engine.makePlayer(engine.toSpec(engine.DEX.get(pupId), gen), club, 30);
  club.players.push(p);
  let n = 0;
  while (n++ < 3 && engine.evolvePlayer(p, 1)) {}
  return p;
}
const has = (L, n) => L.lv.some(x => x[0] === n) || L.tm.includes(n);
const FORMS = {
  744: { name: '암멍이 (한낮 진화)', evo: 745, evoName: '루가루암 (한낮의 모습)', stats: { hp: 75, atk: 115, def: 65, spa: 55, spd: 65, spe: 112 }, sprite: 745 },
  11114: { name: '암멍이 (한밤중 진화)', evo: 11113, evoName: '루가루암 (한밤중의 모습)', stats: { hp: 85, atk: 115, def: 75, spa: 55, spd: 75, spe: 82 }, sprite: 10126, ability: '노가드' },
  11115: { name: '암멍이 (황혼 진화)', evo: 11116, evoName: '루가루암 (황혼의 모습)', stats: { hp: 75, atk: 117, def: 65, spa: 55, spd: 65, spe: 110 }, sprite: 10152, ability: '단단한발톱', pupAbility: '마이페이스' },
};

test('암멍이 3개체는 모두 알로라 리그 시작 후보이고, 진화 후 모습은 섞이지 않는다', () => {
  for (let i = 0; i < 5; i++) {
    const roots = engine.basePool(7).map(x => x.id);
    for (const id of [744, 11114, 11115]) assert.ok(roots.includes(id), 'gen7 pool must include ' + id);
    for (const id of [745, 11113, 11116]) assert.ok(!roots.includes(id), 'evolved form ' + id + ' must not spawn directly');
  }
  for (const id of [744, 11114, 11115]) {
    for (const g of [1, 2, 3, 4, 5, 6, 8, 9]) assert.ok(!engine.basePool(g).some(x => x.id === id), id + ' only in gen 7');
  }
  for (const [pup, f] of Object.entries(FORMS)) {
    const o = engine.DEX.get(+pup);
    assert.equal(o.name, f.name);
    assert.deepEqual([...o.b], [45, 65, 40, 30, 40, 60]);
    for (let s = 1; s <= 15; s++) {
      const p = evolveRockruff(s * 101, +pup);
      assert.equal(p.dex, f.evo, `${f.name} → ${p.name}`);
      assert.equal(p.name, f.evoName);
      assert.deepEqual({ ...p.baseStats }, f.stats);
      assert.deepEqual([...p.type], ['바위']);
      if (f.ability) assert.equal(engine.ensureAbility(p).ability, f.ability);
    }
  }
});

test('스프라이트·특성·몸무게', () => {
  for (const [pup, f] of Object.entries(FORMS)) {
    assert.ok(fs.existsSync(path.join(root, `assets/sprites/${f.sprite}.webp`)));
    assert.match(engine.pokemonSprite({ dex: f.evo, name: f.evoName }), new RegExp(`sprites/${f.sprite}\\.webp`));
    assert.match(engine.pokemonSprite({ dex: +pup, name: f.name }), /sprites\/744\.webp/);
    assert.equal(W[+pup], 9.2);
    assert.equal(W[f.evo], 25);
  }
  seed = 5;
  const save = engine.starterState(); engine.setState(save);
  const pup = engine.makePlayer(engine.toSpec(engine.DEX.get(11115), 7), save.clubs[0], 10);
  assert.equal(engine.ensureAbility(pup).ability, '마이페이스');
});

test('폼 전용 기술: 액셀록·전광석화는 한낮·황혼, 카운터는 한밤중', () => {
  const day = engine.learnsetForDex(745), night = engine.learnsetForDex(11113), dusk = engine.learnsetForDex(11116);
  assert.ok(has(day, '액셀록') && has(day, '전광석화') && !has(day, '카운터'));
  assert.ok(has(dusk, '액셀록') && has(dusk, '전광석화') && !has(dusk, '카운터'));
  assert.ok(!has(night, '액셀록') && !has(night, '전광석화') && has(night, '카운터'));
  for (const L of [night, dusk]) for (const n of ['스톤에지', '깨물어부수기', '스텔스록', '기습', '그림자분신', '멀리짖기', '죽기살기', '버티기']) {
    assert.ok(has(L, n), '공용 기술 ' + n);
  }
  const pupL = engine.learnsetForDex(744);
  for (const id of [11114, 11115]) assert.deepEqual(engine.learnsetForDex(id).lv.map(x => x[0]).sort(), pupL.lv.map(x => x[0]).sort());
  for (let s = 1; s <= 20; s++) {
    const p = evolveRockruff(s * 53, [744, 11114, 11115][s % 3]);
    if (p.dex === 11113) assert.ok(!p.moves.includes('액셀록'), p.moves.join(','));
    else assert.ok(!p.moves.includes('카운터'), p.moves.join(','));
  }
});

test('기존 저장: 이름 정리 + 진화 전 암멍이는 진화할 모습의 암멍이 개체로 옮기고, 0.67.185 이전 저장은 한 번만 세 모습으로 나눈다', () => {
  seed = 777;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs[0];
  const mk = (lv) => engine.makePlayer(engine.toSpec(engine.DEX.get(744), 7), club, lv);
  const old = mk(50); old.dex = 745; old.name = '루가루암';
  const night185 = mk(5); night185.name = '암멍이'; night185._lycSplit = 1; night185.evoLine = [[11113, '루가루암 (한밤중의 모습)', ['바위'], 25, 1.25]];
  const day185 = mk(5); day185.name = '암멍이'; day185._lycSplit = 1; day185.evoLine = [[745, '루가루암 (한낮의 모습)', ['바위'], 25, 1.25]];
  const legacy = [];
  for (let i = 0; i < 45; i++) { const p = mk(5); p.name = '암멍이'; p.evoLine = [[745, '루가루암', ['바위'], 25, 1.25]]; legacy.push(p); }
  const fresh = mk(5); // 새로 생성된 암멍이(한낮 진화)는 다시 굴리지 않는다
  club.players.push(old, night185, day185, fresh, ...legacy);
  engine.fixRosters();
  assert.equal(old.name, '루가루암 (한낮의 모습)');
  assert.equal(night185.dex, 11114); assert.equal(night185.name, '암멍이 (한밤중 진화)'); assert.equal(night185.evoLine[0][0], 11113);
  assert.equal(day185.dex, 744); assert.equal(day185.name, '암멍이 (한낮 진화)'); assert.equal(day185.evoLine[0][0], 745);
  assert.equal(fresh.dex, 744); assert.equal(fresh.evoLine[0][0], 745);
  const cnt = { 744: 0, 11114: 0, 11115: 0 };
  legacy.forEach(p => { cnt[p.dex]++; assert.equal(p.name, FORMS[p.dex].name); assert.equal(p.evoLine[0][0], FORMS[p.dex].evo); });
  assert.ok(cnt[744] >= 5 && cnt[11114] >= 5 && cnt[11115] >= 5, JSON.stringify(cnt));
  const snap = legacy.map(p => p.dex).join();
  engine.fixRosters();
  assert.equal(legacy.map(p => p.dex).join(), snap, '두 번째 로드에서 다시 굴리지 않는다');
  const p = legacy.find(x => x.dex === 11115);
  while (p.level < 30) p.level++;
  while (engine.evolvePlayer(p, 1)) {}
  assert.equal(p.dex, 11116);
});
