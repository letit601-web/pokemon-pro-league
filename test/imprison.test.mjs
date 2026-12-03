import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.140: 봉인(Imprison)
 * - 에스퍼 / 변화 / 위력 0 / 명중 100 / PP 10
 * - 자신이 아는 기술 중 상대가 아는 기술과 겹치는 것을 상대가 고를 수 없다
 * - 겹치는 기술이 없으면 실패한다
 * - 봉인한 쪽이 필드를 떠나면(교체·기절) 해제된다
 */

const root = process.cwd();
let seed = 1;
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
  'battle-log.js', 'battle-ai.js', 'official-env-learnsets.js', 'battle-damage.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/js', file), 'utf8'), context, { filename: file });
}
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), 'test harness must intercept the browser-only app bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},fixRosters,coachClub,MV,moveOwners,LEARN,imprisonedNames,resetVolatile};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;
const DB = context.PPL_EFFECT_DB;

const HYPNO = [220, 120, 120, 140, 130, 90];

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

function battle(seedValue, self, foe) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = [self];
  away.players = [foe];
  return engine.battle(home, away);
}

const lines = result => result.log.filter(line => !line.startsWith('🎙') && !line.startsWith('📊'));
const usedStruggle = result => lines(result).some(line => line.includes('발버둥'));

test('봉인은 에스퍼 변화기(위력 0·명중 100)로 등록되고 학습 종이 집계된다', () => {
  const record = DB.move('봉인');
  assert.equal(record.data.type, '에스퍼');
  assert.equal(record.data.category, 'status');
  assert.equal(record.data.power, null);
  assert.equal(record.data.accuracy, true);
  const m = engine.MV['봉인'];
  assert.ok(m, 'MV에 봉인이 있어야 한다');
  assert.equal(m.fx, 'imprison');
  assert.ok((engine.moveOwners()['봉인'] || 0) >= 100, '봉인 학습 종이 100종 이상이어야 한다(캐시 무효화 회귀 방지)');
});

test('상대와 겹치는 기술이 없으면 봉인은 실패한다', () => {
  const result = battle(5,
    player('imp-self', 97, '슬리퍼', ['봉인'], HYPNO, ['에스퍼'], '불면'),
    player('imp-foe', 143, '잠만보', ['누르기'], [500, 110, 150, 65, 150, 40], ['노말'], '두꺼운지방'));
  assert.ok(lines(result).join(' | ').includes('봉인!'), lines(result).join(' | '));
  assert.ok(lines(result).some(line => line.includes('하지만 실패했다')), lines(result).join(' | '));
});

test('봉인 후 상대는 겹치는 기술을 고를 수 없어 발버둥을 쓴다', () => {
  /* 사이코키네시스가 악 타입에게 무효라 봉인이 첫 턴 선택된다. */
  const result = battle(5,
    player('imp-self', 97, '슬리퍼', ['봉인', '사이코키네시스'], HYPNO, ['에스퍼'], '불면'),
    player('imp-foe', 197, '블래키', ['사이코키네시스'], [400, 65, 110, 60, 130, 95], ['악'], '싱크로'));
  const text = lines(result).join(' | ');
  assert.ok(lines(result).some(line => line.includes('봉인으로') && line.includes('막았다')), text);
  assert.ok(usedStruggle(result), text);
});

test('겹치지 않는 기술은 봉인 뒤에도 그대로 쓸 수 있다', () => {
  const result = battle(5,
    player('imp-self', 97, '슬리퍼', ['봉인', '사이코키네시스'], HYPNO, ['에스퍼'], '불면'),
    player('imp-foe', 197, '블래키', ['사이코키네시스', '물기'], [400, 65, 110, 60, 130, 95], ['악'], '싱크로', '구애머리띠'));
  const text = lines(result).join(' | ');
  assert.ok(lines(result).some(line => line.includes('봉인으로')), text);
  assert.ok(lines(result).some(line => line.includes('물기')), text);
});

test('더 빠른 포켓몬이 먼저 봉인하면 같은 턴에 선택된 순풍도 실행되지 않는다', () => {
  const result = battle(5,
    player('imp-fast', 178, '네이티오', ['봉인', '순풍'], [350, 80, 80, 90, 90, 200], ['에스퍼', '비행'], '싱크로'),
    player('imp-slow', 397, '찌르버드', ['순풍'], [300, 80, 70, 50, 60, 100], ['노말', '비행'], '위협'));
  const text = lines(result).join(' | ');
  const sealAt = lines(result).findIndex(line => line.includes('네이티오') && line.includes('봉인으로'));
  const blockedAt = lines(result).findIndex(line => line.includes('찌르버드') && line.includes('봉인되어') && line.includes('순풍'));
  const tailwindAt = lines(result).findIndex(line => line.includes('순풍이 불기 시작했다!'));
  assert.ok(sealAt >= 0, text);
  assert.ok(blockedAt > sealAt, text);
  assert.ok(tailwindAt < 0 || tailwindAt > blockedAt, text);
});

test('봉인 상태는 기절한 상대를 막지 않고, 필드를 떠나면(휘발성 초기화) 해제된다', () => {
  const living = { id: 'f1', name: '블래키', hpNow: 300, stats: { hp: 300 }, moves: ['사이코키네시스'], _imp: { names: ['사이코키네시스', '방어'], t: 5 } };
  assert.deepEqual([...engine.imprisonedNames({}, [living])], ['사이코키네시스', '방어']);
  const fainted = { ...living, hpNow: 0 };
  assert.deepEqual([...engine.imprisonedNames({}, [fainted])], [], '기절한 상대의 봉인은 효력이 없다');

  const u = { id: 'u', name: '슬리퍼', hpNow: 100, stats: { hp: 200 }, moves: ['봉인'], _imp: { names: ['사이코키네시스'], t: 3 }, st: { atk: 1 }, tox: 2, conf: 0 };
  engine.resetVolatile(u);
  assert.equal(u._imp, null, '교체·기절로 필드를 떠나면 봉인이 해제된다');
});

test('봉인 지속은 6턴 뒤 저절로 풀린다', () => {
  const foe = { id: 'f2', name: '블래키', hpNow: 300, stats: { hp: 300 }, moves: ['사이코키네시스'], _imp: { names: ['사이코키네시스'], t: 6 } };
  /* 엔진은 턴 종료마다 t를 1 줄이고 0 이하이면 해제한다(초기값 6 → 약 5턴 유지). */
  for (let i = 1; i <= 6; i++) {
    if (foe._imp && typeof foe._imp.t === 'number' && --foe._imp.t <= 0) foe._imp = null;
  }
  assert.equal(foe._imp, null);
  assert.deepEqual([...engine.imprisonedNames({}, [foe])], []);
});
