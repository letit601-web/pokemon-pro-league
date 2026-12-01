import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

/* 0.67.146: 가라르 리그에서 나옹이 관동폼(52)과 가라르폼(11021)으로 두 번 등장하던 문제.
   관동 나옹은 나이킹(863)의 진화 전 단계를 거슬러 올라가며 8세대 시작 후보에 섞여 들어왔다. */

const root = process.cwd();
const element = () => ({
  innerHTML: '', textContent: '', hidden: false, style: {}, value: '', dataset: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, appendChild() {}, remove() {}, select() {}, click() {},
});
const document = {
  getElementById: element, querySelectorAll: () => [], querySelector: () => null,
  addEventListener() {}, createElement: element, body: { appendChild() {}, removeChild() {} },
};
const context = vm.createContext({
  console, Math, Date, setTimeout: () => 0, clearTimeout() {},
  performance: { now: () => 0 },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  alert() {}, confirm: () => true, navigator: {}, Blob, URL, structuredClone,
  document, window: { scrollY: 0, scrollTo() {}, addEventListener() {}, matchMedia: () => ({ matches: false }) },
});
for (const file of [
  'effect-db.js', 'pokemon-weights.js', 'ppx.js', 'security-helpers.js',
  'move-info.js', 'battle-log.js', 'battle-ai.js', 'official-env-learnsets.js',
  'battle-damage.js', 'official-meta.js',
]) vm.runInContext(fs.readFileSync(path.join(root, 'assets/js', file), 'utf8'), context, { filename: file });

const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
/* 부팅 한 줄(마지막 PPX.install() … render())만 떼어내고 그 자리에 내부 함수를 노출한다. */
const bootStart = app.lastIndexOf('PPX.install();');
const tail = 'fixRosters();save();render();';
const bootEnd = app.indexOf(tail, bootStart) + tail.length;
assert.ok(bootStart > 0 && bootEnd > bootStart, 'boot sequence is present');
const expose = 'globalThis.__T__={basePool,DEX,starterState,setState(s){state=s},makePlayer,toSpec,fixRosters,evoLineOf,evolvePlayer};';
vm.runInContext(app.slice(0, bootStart) + expose + app.slice(bootEnd), context, { filename: 'app.js' });
const T = context.__T__;

const ids = gen => T.basePool(gen, []).map(o => o.id);

test('가라르(8세대) 영입 후보에는 가라르 나옹만 남고 관동 나옹은 빠진다', () => {
  const pool = ids(8);
  assert.equal(pool.includes(11021), true, '가라르 나옹(11021)은 후보에 있어야 한다');
  assert.equal(pool.includes(52), false, '관동 나옹(52)은 후보에서 빠져야 한다');
});

test('다른 세대의 나옹 출현은 그대로 둔다', () => {
  assert.equal(ids(1).includes(52), true, '관동 리그는 관동 나옹이 그대로 나온다');
  assert.equal(ids(9).includes(52), false, '팔데아 리그에는 나옹이 나오지 않는다');
});

test('가라르 나옹은 나이킹(가라르 진화형)으로 진화한다', () => {
  const line = T.evoLineOf(T.DEX.get(11021), 8);
  assert.deepEqual(Array.from(line, x => Number(x[0])), [11101]);
  const club = { id: 'galar', generation: 8 };
  const mon = T.makePlayer(T.toSpec(T.DEX.get(11021), 8), club);
  mon.level = 30;
  assert.equal(T.evolvePlayer(mon, 1), true);
  assert.equal(mon.dex, 11101);
  assert.equal(mon.name, '나이킹 (가라르 진화형)');
});

test('기존 세이브의 가라르 구단 관동 나옹은 가라르폼으로 바뀐다', () => {
  const st = T.starterState();
  st.clubs.forEach(c => { c.players = []; });
  const galar = st.clubs.find(c => c.id === 'galar');
  const kantoMeowth = T.makePlayer(T.toSpec(T.DEX.get(52), 8), galar);
  kantoMeowth.level = 25;
  galar.players.push(kantoMeowth);
  for (const dex of [11021, 810, 813]) {
    if (galar.players.length >= 4) break;
    galar.players.push(T.makePlayer(T.toSpec(T.DEX.get(dex), 8), galar));
  }
  T.setState(st);
  T.fixRosters();
  const converted = galar.players.find(p => p.id === kantoMeowth.id);
  assert.ok(converted, '선수는 그대로 남는다');
  assert.equal(converted.dex, 11021);
  assert.equal(converted.baseDex, 11021);
  assert.equal(converted.name, '나옹 (가라르폼)');
  assert.deepEqual([...converted.type], [...T.DEX.get(11021).type]);
  assert.equal([...galar.players].filter(p => +p.baseDex === 52).length, 0);
});
