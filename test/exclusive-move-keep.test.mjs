import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.145: 고유기(한 종족만 배우는 기술) 유지
 *
 * 기존 sigFor() 는 "그 종족의 추천 기술 목록"이라 지진·아이언헤드 같은 범용기가 섞여 있었고,
 * 실제 고유기(무한다이빔·코어퍼니셔·제트펀치 등 142종 = moveOwners 1)는
 * 배치에서 밀려나는 일이 24% 있었다. 사용자 요청: 고유기를 계속 유지한다.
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},makePlayer,toSpec,evolvePlayer,coachBrief,DEX,exclusiveMoves,sigForce,sigHold,moveOwners,MV};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;

function freshState(seedValue) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const baseIds = [...engine.DEX.keys()].filter(id => id <= 1025 && !engine.DEX.get(id).from);
  for (const club of save.clubs) {
    for (let i = 0; i < 6; i++) {
      const id = baseIds[Math.floor(seededMath.random() * baseIds.length)];
      const p = engine.makePlayer(engine.toSpec(engine.DEX.get(id), club.generation), club, 50);
      let guard = 0;
      while (guard++ < 4 && engine.evolvePlayer(p, 1)) { /* 진화 */ }
      club.players.push(p);
    }
  }
  return save;
}

test('고유기 정의는 moveOwners 1 인 기술만 포함한다', () => {
  const save = freshState(1217);
  const owners = engine.moveOwners();
  let checked = 0;
  for (const club of save.clubs) {
    for (const p of club.players) {
      for (const n of engine.exclusiveMoves(p)) {
        assert.equal(owners[n], 1, `${p.name} 의 ${n} 은 고유기가 아니다(보유종 ${owners[n]})`);
        checked++;
      }
    }
  }
  assert.ok(checked > 0, '고유기를 하나도 찾지 못했다');
});

test('대표 고유기가 정의에 잡힌다(무한다이빔·코어퍼니셔·제트펀치)', () => {
  const owners = engine.moveOwners();
  for (const n of ['무한다이빔', '코어퍼니셔', '제트펀치', '트릭플라워', '화염탄']) {
    assert.equal(owners[n], 1, `${n} 의 보유종이 ${owners[n]} 이다`);
  }
});

test('고유기를 배울 수 있는 선수는 4기술에 고유기를 포함한다(10시드)', () => {
  let holders = 0;
  const missing = [];
  for (let s = 1; s <= 10; s++) {
    const save = freshState(1200 + s * 17);
    for (const club of save.clubs) engine.coachBrief(club, 1);
    for (const club of save.clubs) {
      for (const p of club.players) {
        const ex = engine.exclusiveMoves(p);
        if (!ex.length) continue;
        holders++;
        if (!p.moves.some(n => ex.includes(n))) missing.push(`${p.name}(${ex.join('/')}) → ${p.moves.join(',')}`);
      }
    }
  }
  assert.ok(holders > 10, `고유기 보유 선수가 너무 적다(${holders})`);
  assert.equal(missing.length, 0, '고유기가 4기술에서 빠졌다: ' + missing.slice(0, 6).join(' | '));
});

test('고유기 강제는 방어·판별·킹실드 같은 핵심 기술을 건드리지 않는다', () => {
  const save = freshState(1217);
  const club = save.clubs[0];
  const p = engine.makePlayer(engine.toSpec(engine.DEX.get(890), club.generation), club, 50);
  p.learned = [...new Set([...(p.learned || []), '무한다이빔', '방어', '판별'])];
  p.moves = ['방어', '판별', '오물웨이브', '불대문자'];
  const forced = engine.sigForce(p, p.moves.map(n => engine.MV[n]));
  const names = forced.map(m => m.n);
  assert.ok(names.includes('무한다이빔'), '고유기가 들어가지 않았다: ' + names.join(','));
  assert.ok(names.includes('방어'), '방어를 희생했다: ' + names.join(','));
  assert.ok(names.includes('판별'), '판별을 희생했다: ' + names.join(','));
});

test('팔라핀은 퀵턴을 위해 제트펀치를 버리지 않는다(소스 계약)', () => {
  assert.ok(app.includes('const _ex=exclusiveMoves(p);let wi=-1,wp=Infinity;'),
    'ensurePalafinPivotMoves 가 고유기를 보호하지 않는다');
});

test('창파나이트는 스타어설트, 가로막구리는 블로킹을 항상 배치한다(같은 종족의 진화형 도감번호를 한 종족으로 센다)', () => {
  const owners = engine.moveOwners();
  assert.equal(owners['스타어설트'], 1, '스타어설트 보유종 ' + owners['스타어설트']);
  assert.equal(owners['블로킹'], 1, '블로킹 보유종 ' + owners['블로킹']);
  const missing = [];
  let n = 0;
  for (let s = 1; s <= 6; s++) {
    const save = freshState(800 + s * 31);
    for (const club of save.clubs) {
      club.players = [865, 11102, 862, 11105].map(dex => engine.makePlayer(engine.toSpec(engine.DEX.get(dex), club.generation), club, 50));
    }
    for (const club of save.clubs) engine.coachBrief(club, 1);
    for (const club of save.clubs) for (const p of club.players) {
      const need = /창파나이트/.test(p.name) ? '스타어설트' : /가로막구리/.test(p.name) ? '블로킹' : null;
      if (!need) continue;
      n++;
      if (!p.moves.includes(need)) missing.push(`${p.name}: ${p.moves.join(',')}`);
    }
  }
  assert.ok(n >= 20, '검사한 선수가 너무 적다: ' + n);
  assert.equal(missing.length, 0, '전용기가 빠졌다: ' + missing.slice(0, 5).join(' | '));
});
