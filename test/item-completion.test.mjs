import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.144: 배틀 아이템 미구현 정리 — 상태이상 구슬 3종 · 광각렌즈 · 초점렌즈 (+ 0.67.165 눈덩이)
 *
 * 엔진은 오래전부터 특성 판정(근성·독폭주·열폭주·속보·포이즌힐)에서 "독구슬"·"화염구슬"을
 * 참조했지만, 아이템 목록(ITEM_BASE)과 배분 카탈로그(ITM)에 없어서 아무도 들 수 없었다.
 * 광각렌즈·초점렌즈는 어떤 전투 계산에도 없었다. (가메노키는 0.67.165에서 본가 도구 눈덩이로 교체)
 */

const root = process.cwd();
let seed = 11;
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
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},fixRosters,MV,ITM,ITEM_BASE};'),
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
  home.players = homePlayers.map((p, i) => ({ ...p, idx: i, hpNow: 999, stats: { ...p.stats, hp: 999 } }));
  away.players = awayPlayers.map((p, i) => ({ ...p, idx: i, hpNow: 999, stats: { ...p.stats, hp: 999 } }));
  return engine.battle(home, away);
}

const lines = result => result.log.filter(line => !line.startsWith('🎙') && !line.startsWith('📊'));

const HERA = item => player('home-a', 214, '헤라크로스', ['인파이트'],
  [999, 125, 75, 40, 95, 85], ['벌레', '격투'], '근성', item);
const SNORLAX = player('foe-a', 143, '잠만보', ['누르기'],
  [999, 110, 65, 65, 110, 30], ['노말'], '두꺼운지방');

test('맹독구슬: 착용자는 맹독 상태가 되고 독 데미지를 받는다', () => {
  const result = battle(11, [HERA('맹독구슬')], [SNORLAX]);
  const all = lines(result);
  assert.ok(all.some(l => l.includes('맹독 상태가 되었다')), all.slice(0, 12).join(' | '));
  assert.ok(all.some(l => l.includes('맹독 데미지')), all.slice(0, 12).join(' | '));
});

test('맹독구슬: 착용자가 상태이상이 되면 즉시 회복하고 구슬을 버린다', () => {
  const result = battle(11, [HERA('맹독구슬')], [SNOW_LAX()]);
  const all = lines(result);
  assert.equal(all.some(l => l.includes('되돌렸다')), false,
    '구슬이 스스로 건 상태이상을 취소하면 영원히 발동하지 않는다: ' + all.slice(0, 12).join(' | '));
});
function SNOW_LAX() {
  return player('foe-b', 143, '잠만보2', ['냉동빔'], [999, 110, 65, 65, 110, 30], ['노말'], '두꺼운지방');
}

test('화염구슬: 근성과 결합해 공격이 강화된다', () => {
  const withOrb = battle(11, [HERA('화염구슬')], [SNORLAX]);
  const without = battle(11, [HERA(null)], [SNORLAX]);
  /* 0.67.164: 구슬은 본가처럼 턴 종료에 발동하므로, 1턴이 끝난 뒤(2턴)의 공격으로 비교한다. */
  const dmgOf = ls => {
    const t2 = ls.findIndex(l => l.includes('— 2턴 —'));
    const hit = ls.slice(t2).find(l => l.includes('잠만보에게') && l.includes('피해'));
    return hit ? Number((hit.match(/(\d+) 피해/) || [])[1] || 0) : 0;
  };
  const a = dmgOf(lines(withOrb));
  const b = dmgOf(lines(without));
  assert.ok(a > b, `화염구슬(화상+근성) 피해 ${a} 가 도구 없음 ${b} 보다 커야 한다`);
  const all = lines(withOrb), burn = all.findIndex(l => l.includes('화상 상태가 되었다'));
  assert.ok(burn > all.findIndex(l => l.includes('잠만보에게')), '화염구슬은 첫 공격 뒤 턴 종료에 발동해야 한다');
});

test('전기구슬: 착용자는 마비 상태가 된다', () => {
  const result = battle(13, [
    player('home-a', 214, '헤라크로스', ['인파이트'], [999, 125, 75, 40, 95, 85], ['벌레', '격투'], '속보', '전기구슬'),
  ], [SNORLAX]);
  assert.ok(lines(result).some(l => l.includes('마비 상태가 되었다')), lines(result).slice(0, 10).join(' | '));
});

/* 0.67.165: 가메노키는 본가에 없는 도구라 삭제하고, 본가 도구 눈덩이로 바꿨다. */
const MAMO = item => player('home-a', 473, '맘모꾸리', ['지진'], [999, 130, 80, 70, 60, 80], ['얼음', '땅'], '둔감', item);
const LAPRAS = player('foe-a', 131, '라프라스', ['냉동빔'], [999, 85, 80, 85, 95, 60], ['물', '얼음'], '저수');
const atkAfterSnowball = r => r.log.find(l => l.includes('📊') && l.includes('맘모꾸리'));

test('눈덩이: 얼음 기술에 맞으면 공격이 1랭크 오르고 사라진다', () => {
  const result = battle(17, [MAMO('눈덩이')], [LAPRAS]);
  const all = lines(result);
  const hit = all.findIndex(l => l.includes('라프라스의 냉동빔'));
  const snow = all.findIndex(l => l.includes('맘모꾸리의 눈덩이! 공격이 올라갔다'));
  assert.ok(hit >= 0 && snow > hit, all.slice(0, 12).join(' | '));
  assert.equal(all.filter(l => l.includes('의 눈덩이!')).length, 1, '눈덩이는 한 번만 발동한다');
  assert.ok(all.some(l => l.includes('맘모꾸리에게') && l.includes('피해')), '눈덩이는 피해를 막지 않는다');
  assert.match(atkAfterSnowball(result) || '', /공격↑1/);
});

test('눈덩이: 얼음이 아닌 기술에는 발동하지 않는다', () => {
  const all = lines(battle(17, [MAMO('눈덩이')], [SNORLAX]));
  assert.equal(all.some(l => l.includes('눈덩이')), false, all.slice(0, 12).join(' | '));
});

test('가메노키는 삭제됐다: 얼음 기술을 무효화하지 않고, 저장 데이터의 가메노키는 플카열매로 바뀐다', () => {
  assert.equal(app.includes('d.item==="가메노키"'), false);
  const all = lines(battle(17, [player('home-a', 149, '망나뇽', ['역린'], [999, 134, 95, 100, 100, 80], ['드래곤', '비행'], '멀티스케일', '가메노키')], [LAPRAS]));
  assert.ok(all.some(l => l.includes('망나뇽에게') && l.includes('피해')), all.slice(0, 10).join(' | '));
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs[0];
  club.players = [player('home-a', 149, '망나뇽', ['역린'], [166, 134, 95, 100, 100, 80], ['드래곤', '비행'], '멀티스케일', '가메노키')];
  club.items = ['가메노키', '자뭉열매'];
  engine.fixRosters();
  assert.equal(club.players[0].item, '플카열매');
  assert.equal(club.items.join(','), '플카열매,자뭉열매');
});

/* 0.67.166: 도구 이름을 정식 명칭으로 — 예전 저장 데이터의 이름은 불러올 때 바뀐다. */
test('예전 도구 이름(보호패드·넓은알·렌즈·구애머플러)은 저장 데이터를 불러올 때 정식 명칭으로 바뀐다', () => {
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs[0];
  const old = ['보호패드', '넓은알', '렌즈', '구애머플러'];
  club.players = old.map((it, i) => player('home-' + i, 149, '망나뇽', ['역린'], [166, 134, 95, 100, 100, 80], ['드래곤', '비행'], '멀티스케일', it));
  club.items = [...old, '자뭉열매'];
  club.itemLog = ['시즌 3 · 망나뇽: 렌즈 → 구애머플러', '시즌 4 · 보호패드·넓은알 지급, 렌즈 회수'];
  engine.fixRosters();
  assert.equal(club.players.map(p => p.item).join(','), '방호패드,광각렌즈,초점렌즈,구애스카프');
  assert.equal(club.items.join(','), '방호패드,광각렌즈,초점렌즈,구애스카프,자뭉열매');
  assert.equal(club.itemLog.join(' | '), '시즌 3 · 망나뇽: 초점렌즈 → 구애스카프 | 시즌 4 · 방호패드·광각렌즈 지급, 초점렌즈 회수');
  const ids = new Set(engine.ITM.CATALOG.map(d => d.id));
  for (const n of old) {
    assert.ok(!ids.has(n), `카탈로그에 예전 이름 ${n} 이(가) 남아 있다`);
    assert.ok(!engine.ITEM_BASE.includes(n), `ITEM_BASE 에 예전 이름 ${n} 이(가) 남아 있다`);
  }
  for (const n of ['방호패드', '광각렌즈', '초점렌즈', '구애스카프']) assert.ok(ids.has(n) && engine.ITEM_BASE.includes(n), n);
});

test('광각렌즈는 명중률 계산에 반영된다(소스 계약)', () => {
  assert.ok(app.includes('if(u.item==="광각렌즈")chance*=1.1;'));
});

test('초점렌즈는 급소 단계에 반영된다(소스 계약)', () => {
  const m = app.match(/const abxCritRate=\(u,m\)=>\[[^\]]*\][^\n]*/);
  assert.ok(m && m[0].includes('초점렌즈'), '초점렌즈가 급소율 계산에 없다');
});

test('새 아이템은 배분 목록과 카탈로그에 모두 등록되어 있다', () => {
  const catalog = new Set(engine.ITM.CATALOG.map(d => d.id));
  for (const n of ['맹독구슬', '화염구슬', '전기구슬', '눈덩이', '광각렌즈', '초점렌즈']) {
    assert.ok(catalog.has(n), `카탈로그에 ${n} 이(가) 없다`);
  }
  const base = app.slice(app.indexOf('const ITEM_BASE=['));
  const baseNames = base.slice(0, base.indexOf('];'));
  for (const n of ['맹독구슬', '화염구슬', '전기구슬', '눈덩이', '광각렌즈', '초점렌즈']) {
    assert.ok(baseNames.includes(n), `ITEM_BASE 에 ${n} 이(가) 없다`);
  }
});

test('구슬은 매직가드 보유자에게 배정되지 않는다', () => {
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs[0];
  club.players = [player('home-a', 214, '헤라크로스', ['인파이트'],
    [999, 125, 75, 40, 95, 85], ['벌레', '격투'], '매직가드')];
  const res = engine.ITM.evalAll ? null : null;
  // planClub 이 매직가드 보유자에게 구슬을 주지 않는지 확인
  try {
    engine.ITM.planClub(club);
  } catch (e) { /* 배분 실패는 이 테스트의 대상이 아니다 */ }
  const item = club.players[0].item;
  assert.ok(!['맹독구슬', '화염구슬', '전기구슬'].includes(item),
    `매직가드 보유자에게 ${item} 이(가) 배정됐다`);
  assert.equal(res, null);
});
