import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.143: 충전 기술(불새·솔라빔 등)의 가치 평가와 파워허브 동작
 *
 * 0.67.142까지는 충전 기술에 0.62 감점만 곱했다. 불새(140·비행 STAB)는 90~100 위력
 * 즉발기를 누르고 약한 물리형(딜리버드 등)에게까지 채용됐다(540명 중 5명).
 * 미러전 600회 실측: 불새(순수 충전) 승률 12.3%, 브레이브버드(120·즉발) 50.5%,
 * 공중날기(140·반무적) 66.5% → 순수 충전기는 크게, 반무적은 그대로 둬야 한다.
 *
 * 파워허브는 아이템 배분 카탈로그(ITM)에 없는 아이템이라 실제로는 배정되지 않는다.
 * 다만 기존 세이브나 수동 장착에 대비해 엔진 규칙(충전 턴 생략)은 지킨다.
 */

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
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},fixRosters,MV,DEX,makePlayer,toSpec,evolvePlayer,coachBrief};'),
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
const CHARGING = ['힘을 모으고', '날아올랐다', '파고들었다', '잠수했다'];

const CROBAT = (moves, item) => player('home-a', 169, '크로뱃', moves, [175, 130, 100, 90, 100, 130], ['독', '비행'], '정신력', item);
const WALL = player('foe-a', 143, '잠만보', ['누르기'], [300, 110, 65, 65, 110, 30], ['노말'], '두꺼운지방');

test('파워허브가 없으면 불새는 충전 턴을 쓴다', () => {
  const result = battle(11, [CROBAT(['불새', '크로스포이즌'])], [WALL]);
  const turn1 = firstTurn(result);
  assert.ok(turn1.some(line => line.includes('불새')), turn1.join(' | '));
  assert.ok(CHARGING.some(k => turn1.some(line => line.includes(k))), turn1.join(' | '));
});

test('파워허브를 들면 불새의 충전 턴이 사라진다', () => {
  const result = battle(11, [CROBAT(['불새', '크로스포이즌'], '파워허브')], [WALL]);
  const turn1 = firstTurn(result);
  assert.ok(turn1.some(line => line.includes('불새')), turn1.join(' | '));
  assert.equal(CHARGING.some(k => turn1.some(line => line.includes(k))), false, turn1.join(' | '));
});

test('파워허브는 솔라빔 충전 턴도 생략한다', () => {
  const withHub = battle(13, [
    player('home-a', 254, '나무킹', ['솔라빔'], [145, 85, 65, 110, 85, 120], ['풀'], '심록', '파워허브'),
  ], [WALL]);
  const t1 = firstTurn(withHub);
  assert.ok(t1.some(line => line.includes('솔라빔')), t1.join(' | '));
  assert.equal(CHARGING.some(k => t1.some(line => line.includes(k))), false, t1.join(' | '));
});

test('충전 기술 감점: 반무적 > 능력상승 > 순수 충전 (소스 계약)', () => {
  const m = app.match(/return cm\.semi\?\.(\d+):\(cm\.boost\?\.(\d+):\.(\d+)\)\}/);
  assert.ok(m, '충전 기술 감점 분기를 찾지 못했다');
  const [semi, boost, pure] = [Number('0.' + m[1]), Number('0.' + m[2]), Number('0.' + m[3])];
  assert.ok(semi > boost, `반무적(${semi})은 능력상승(${boost})보다 커야 한다`);
  assert.ok(boost > pure, `능력상승(${boost})은 순수 충전(${pure})보다 커야 한다`);
  assert.equal(semi, 0.75, '반무적은 0.67.142의 0.75를 유지한다(실측 승률 66.5%)');
  assert.ok(pure <= 0.45, `순수 충전 감점이 약하다(실측 불새 승률 12.3%)`);
});

test('급소 단계 확률은 본가(6세대 이후)와 같다: 1/24 · 1/8 · 1/2 · 3단계 이상 확정(소스 계약)', () => {
  /* 0.67.176에서 3단계를 50% → 100%(확정 급소)로 바로잡았다. */
  const m = app.match(/const abxCritRate=\(u,m\)=>\[([^\]]+)\]/);
  assert.ok(m, 'abxCritRate 를 찾지 못했다');
  assert.equal(m[1].split(',').map(x => x.trim()).join(','), '1/24,1/8,1/2,1');
});

test('야생 스타팅 540명 중 순수 충전기 채용률이 1% 미만이다', () => {
  let localSeed = 99;
  const random = () => {
    localSeed = (localSeed * 16807) % 2147483647;
    return (localSeed - 1) / 2147483646;
  };
  const baseIds = [...engine.DEX.keys()].filter(id => id <= 1025 && !engine.DEX.get(id).from);
  const WATCH = ['불새', '솔라빔', '솔라블레이드'];
  let total = 0;
  let picked = 0;
  for (let s = 1; s <= 3; s++) {
    localSeed = 4100 + s * 31;
    const save = engine.starterState();
    engine.setState(save);
    for (const club of save.clubs) {
      for (let i = 0; i < 6; i++) {
        const id = baseIds[Math.floor(random() * baseIds.length)];
        const p = engine.makePlayer(engine.toSpec(engine.DEX.get(id), club.generation), club, 50);
        let guard = 0;
        while (guard++ < 4 && engine.evolvePlayer(p, 1)) { /* 진화 */ }
        club.players.push(p);
      }
    }
    for (const c of save.clubs) engine.coachBrief(c, 1);
    for (const c of save.clubs) {
      for (const p of c.players) {
        total++;
        if (p.moves.some(n => WATCH.includes(n))) picked++;
      }
    }
  }
  const rate = (100 * picked) / total;
  assert.ok(rate < 1, `순수 충전기 채용률 ${rate.toFixed(2)}% — 과다 채용(${picked}/${total})`);
});
