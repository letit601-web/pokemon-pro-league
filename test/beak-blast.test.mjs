import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.114: 부리캐논 9세대(Pokémon Champions) 사양 검증
 * - 위력 120 / PP 5 / 명중 100 / 우선도 -3 / 비접촉 / bullet
 * - 가열 중 접촉 기술로 맞으면 공격자 화상 (보호패드 면제, 불꽃 타입·이미 상태이상 불발)
 * - 방탄: 피해만 무효, 화상은 그대로 적용
 */

const root = process.cwd();
let seed = 1;
const seededMath = Object.create(Math);
seededMath.random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const element = () => ({
  innerHTML: '', textContent: '', hidden: false, style: {},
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
  'battle-log.js', 'battle-ai.js', 'official-env-learnsets.js', 'battle-damage.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/js', file), 'utf8'), context, { filename: file });
}
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const boot = 'PPX.install();if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), 'test harness must intercept the browser-only app bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s}};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;
const DB = context.PPL_EFFECT_DB;

const TODGEON = [220, 180, 120, 100, 120, 10];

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

function battle(seedValue, foe) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = [player('beak-user', 733, '왕큰부리', ['부리캐논'], TODGEON, ['노말', '비행'], '솔라파워')];
  away.players = [foe];
  return engine.battle(home, away);
}

const foe = (moves, ability, item, types, options = {}) =>
  player('beak-foe', 143, '잠만보', moves, [400, 120, 150, 90, 150, 300], types || ['노말'], ability || '두꺼운지방', item);
const burned = result => result.log.some(line => line.includes('화상 상태가 되었다'));
const lines = result => result.log.filter(line => !line.startsWith('🎙') && !line.startsWith('📊'));

test('부리캐논은 9세대 수치(위력 120·PP 5·우선도 -3·bullet)로 등록된다', () => {
  const record = DB.move('부리캐논');
  assert.equal(record.data.power, 120);
  assert.equal(record.data.pp, 5);
  assert.equal(record.data.accuracy, 100);
  assert.equal(record.data.priority, -3);
  assert.equal(record.data.flags.bullet, 1);
  assert.equal(record.census.implState, 'implemented');
});

test('가열 중 접촉 기술로 맞으면 공격자가 화상에 걸린다', () => {
  const result = battle(3, foe(['누르기']));
  assert.ok(burned(result), lines(result).join(' | '));
});

test('비접촉 기술에는 화상 반응이 없다', () => {
  const result = battle(3, foe(['지진']));
  assert.equal(burned(result), false, lines(result).join(' | '));
});

test('보호패드를 낀 공격자는 접촉해도 화상을 입지 않는다', () => {
  const result = battle(3, foe(['누르기'], '두꺼운지방', '보호패드'));
  assert.equal(burned(result), false, lines(result).join(' | '));
});

test('불꽃 타입 공격자는 접촉해도 화상을 입지 않는다', () => {
  const result = battle(3, foe(['누르기'], '두꺼운지방', null, ['불꽃']));
  assert.equal(burned(result), false, lines(result).join(' | '));
});

test('방탄은 피해만 무효화하고 화상은 그대로 적용한다', () => {
  const result = battle(3, foe(['누르기'], '방탄'));
  const firstTurn = result.log.slice(0, Math.max(0, result.log.indexOf('— 2턴 —')));
  assert.ok(firstTurn.some(line => line.includes('방탄')), firstTurn.join(' | '));
  assert.equal(firstTurn.some(line => /잠만보에게 \d+ 피해/.test(line)), false, firstTurn.join(' | '));
  assert.ok(burned(result), lines(result).join(' | '));
});

test('위력 120 이 반영되어 이전(100)보다 큰 피해를 준다', () => {
  const result = battle(3, foe(['누르기']));
  const hit = /잠만보에게 (\d+) 피해/.exec(result.log.join('\n'));
  assert.ok(hit, lines(result).join(' | '));
  assert.ok(Number(hit[1]) > 85, 'damage was ' + hit[1]);
});

test('가열 로그가 남고, 접촉 화상도 함께 표시된다', () => {
  const result = battle(3, foe(['누르기']));
  const firstTurn = result.log.slice(0, Math.max(0, result.log.indexOf('— 2턴 —')));
  assert.ok(firstTurn.some(line => line.includes('부리를 달구고 있다')), firstTurn.join(' | '));
  const heatIndex = firstTurn.findIndex(line => line.includes('부리를 달구고 있다'));
  const attackIndex = firstTurn.findIndex(line => line.includes('부리캐논!'));
  assert.ok(heatIndex >= 0 && attackIndex > heatIndex, '가열이 공격보다 먼저 나와야 한다');
});

test('부리캐논을 쓴 모든 턴에 가열 로그가 정확히 한 번씩 남는다', () => {
  const result = battle(3, foe(['누르기']));
  const turns = [];
  let current = null;
  for (const line of result.log) {
    if (/^— \d+턴 —$/.test(line)) { current = []; turns.push(current); continue; }
    if (current) current.push(line);
  }
  const beakTurns = turns.filter(lines => lines.some(l => l.includes('부리캐논!')));
  assert.ok(beakTurns.length > 0, result.log.join(' | '));
  for (const lines of beakTurns) {
    const heats = lines.filter(l => l.includes('부리를 달구고 있다')).length;
    assert.equal(heats, 1, '가열 로그가 정확히 1회여야 한다: ' + lines.join(' | '));
  }
});

test('접촉 기술 판정이 본가와 맞다 (트리플악셀 접촉 / 스톤샤워 비접촉)', () => {
  seed = 3;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [player('beak-user', 733, '왕큰부리', ['부리캐논'], TODGEON, ['노말', '비행'], '솔라파워')];

  const fight = (moves, name, dex) => {
    const save2 = engine.starterState();
    engine.setState(save2);
    const [h2, a2] = save2.clubs;
    h2.full = a2.full = true; h2.counsel = a2.counsel = 0;
    h2.players = [player('beak-user', 733, '왕큰부리', ['부리캐논'], TODGEON, ['노말', '비행'], '솔라파워')];
    a2.players = [player('contact-foe', dex, name, moves, [400, 150, 120, 90, 120, 300], ['얼음'], '두꺼운지방')];
    return engine.battle(h2, a2);
  };

  const contact = fight(['트리플악셀'], '눈여아', 478);
  assert.ok(burned(contact), '트리플악셀은 접촉 기술이므로 화상이 걸려야 한다: ' + lines(contact).join(' | '));

  const noContact = fight(['스톤샤워'], '멜리시', 579);
  assert.equal(burned(noContact), false, '스톤샤워는 비접촉이므로 화상이 걸리면 안 된다: ' + lines(noContact).join(' | '));
});
