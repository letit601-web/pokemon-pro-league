import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';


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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},getState(){return state},fixRosters,ensureWeather,WEATHERS};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

/* 0.67.211: 뇌우 환경 폐지 — 시즌 환경 추첨에 나오지 않고, 세이브에 남은 뇌우는 평범한 날씨로 바뀐다. */
test('시즌 환경 목록과 추첨에 뇌우가 없다', () => {
  assert.deepEqual([...E.WEATHERS.map(w => w.id)], ['clear', 'sun', 'rain', 'sand', 'snow']);
  const save = E.starterState();
  E.setState(save);
  const seen = new Set();
  for (let s = 1; s <= 300; s++) { save.season = s; E.ensureWeather(); seen.add(save.weather.id); }
  assert.ok(!seen.has('thunder'));
  assert.equal(seen.size, 5);
});

test('세이브에 남은 이번 시즌 뇌우는 평범한 날씨로 바뀌고 사무국 공지가 남는다', () => {
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'thunder', name: '뇌우', short: 'x', desc: 'y' };
  save.leagueProgress = { season: save.season, weather: { season: save.season, id: 'thunder', name: '뇌우', short: 'x', desc: 'y' } };
  const ev0 = save.events.length;
  E.fixRosters();
  const st = E.getState();
  assert.equal(st.weather.id, 'clear');
  assert.equal(st.weather.name, '평범한 날씨');
  assert.equal(st.leagueProgress.weather.id, 'clear');
  assert.equal(st.events.length, ev0 + 1);
  assert.match(st.events[st.events.length - 1].description || JSON.stringify(st.events[st.events.length - 1]), /뇌우/);
  E.fixRosters();
  assert.equal(E.getState().events.length, ev0 + 1);
});
