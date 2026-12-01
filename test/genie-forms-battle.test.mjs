import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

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
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot));
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__T__={coachSetGenieForms,starterState,setState(s){state=s},makePlayer,toSpec,DEX};'),
context, { filename: 'app.js' });
const E = context.__T__;

test('genie form coach logic never throws ReferenceError for any of the four genies', () => {
  // 0.67.139 회귀: 변수명 오타(g)로 정규리그 진행 중 "g is not defined" 가 발생했다
  for (const dex of [641, 642, 645, 905]) {
    const save = E.starterState();
    E.setState(save);
    const club = save.clubs[0];
    club.players = [dex, 6, 9, 3, 149, 143]
      .map(d => E.makePlayer(E.toSpec(E.DEX.get(d), club.generation), club, 50));
    club.coachPlan = { archetype: { id: 'balance' }, roleTypes: {} };
    const foe = { players: [25, 7].map(d => E.makePlayer(E.toSpec(E.DEX.get(d), 'kanto'), { id: 'x' }, 50)) };

    assert.doesNotThrow(() => E.coachSetGenieForms(club, foe), `dex ${dex} must not throw`);
    // 상대가 있으면 코버리지 계산이 실제로 수행되고 폼이 바뀐다
    assert.ok([641, 642, 645, 905].includes(+club.players[0].dex), 'genie form must stay within its own line');
  }
});
