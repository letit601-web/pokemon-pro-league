import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.142: 상대 진영 선공기 차단 특성(테일아머·여왕의위엄·비비드바디)
 * 엔진(abxPriBlock)은 그 특성을 가진 포켓몬이 상대 진영에 한 마리라도 살아 있으면
 * 우선도 기술을 전부 무효화한다. AI가 이걸 모르면 1턴에 속이기·기습을 함께 내고 둘 다 낭비한다.
 */

const root = process.cwd();
let seed = 5;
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
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},fixRosters,MV};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;

function player(id, dex, name, moves, stats, types, ability, item) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41,
    hpNow: stats[0], inj: 0, items: [],
    ...(item ? { item } : {}),
  };
}

function battle(seedValue, homePlayers, awayPlayers) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = homePlayers.map((p, i) => ({ ...p, idx: i }));
  away.players = awayPlayers.map((p, i) => ({ ...p, idx: i }));
  return engine.battle(home, away);
}

const lines = result => result.log.filter(line => !line.startsWith('🎙') && !line.startsWith('📊'));
const firstTurn = result => {
  const all = lines(result);
  const end = all.findIndex(line => line.startsWith('— 2턴'));
  return end < 0 ? all : all.slice(0, end);
};
const wasted = turn => turn.filter(line => line.includes('통하지 않는다') || line.includes('실패했다'));

const KEYRING = (ability) => player('home-a', 981, '키키링', ['봉인', '사이코키네시스'], [204, 90, 70, 110, 70, 60], ['노말', '에스퍼'], ability);
const KENTA = player('home-b', 984, '켄타로스', ['인파이트'], [182, 180, 90, 60, 90, 110], ['격투'], '위협');
const RILLA = player('foe-a', 812, '고릴타', ['속이기', '드럼어택'], [197, 125, 90, 60, 70, 85], ['풀'], '그래스메이커');
const KEO = player('foe-b', 750, '케오퍼스', ['기습', '리벤지'], [171, 125, 90, 60, 90, 60], ['물', '격투'], '적응력');

test('엔진은 상대 진영 테일아머로 선공기를 무효화한다', () => {
  const result = battle(5, [KEYRING('테일아머'), KENTA], [{ ...RILLA, moves: ['속이기'] }, KEO]);
  const turn1 = firstTurn(result);
  assert.ok(turn1.some(line => line.includes('테일아머')), turn1.join(' | '));
});

test('AI는 테일아머 상대로 기습을 고르지 않는다', () => {
  const result = battle(5, [KEYRING('테일아머'), KENTA], [RILLA, KEO]);
  const turn1 = firstTurn(result);
  assert.equal(turn1.some(line => line.includes('기습')), false, turn1.join(' | '));
});

test('AI는 테일아머 상대로 속이기를 강제 선택하지 않는다', () => {
  const result = battle(5, [KEYRING('테일아머'), KENTA], [RILLA, KEO]);
  const turn1 = firstTurn(result);
  assert.equal(turn1.some(line => line.includes('속이기')), false, turn1.join(' | '));
});

test('테일아머 상대에서 1턴 낭비 기술이 없다', () => {
  const result = battle(5, [KEYRING('테일아머'), KENTA], [RILLA, KEO]);
  assert.equal(wasted(firstTurn(result)).length, 0, firstTurn(result).join(' | '));
});

test('차단 특성이 없으면 기존처럼 속이기를 쓴다(과잉 억제 방지)', () => {
  const result = battle(5, [KEYRING('되새김질'), KENTA], [RILLA, KEO]);
  const turn1 = firstTurn(result);
  assert.ok(turn1.some(line => line.includes('속이기')), '차단 특성이 없는데도 속이기를 쓰지 않았다: ' + turn1.join(' | '));
});
