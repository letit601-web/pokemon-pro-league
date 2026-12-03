import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.182: 효과는 걸리는데 로그가 없거나(페어리록 등), 이미 걸린 효과를 AI가 반복 사용하거나,
 * 아예 효과가 없던(드래곤옐·매직코트) 변화기 점검. */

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
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},MV,PPX};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;

const BASE = [220, 90, 110, 90, 110, 80];
function player(id, name, moves, o = {}) {
  const st = o.stats || BASE;
  return {
    id, dex: o.dex || 35, name, level: 50, overall: 100,
    stats: { hp: st[0], atk: st[1], def: st[2], spa: st[3], spd: st[4], spe: st[5] },
    moves: [...moves], type: [...(o.type || ['노말'])], ability: o.ability || '도주',
    abPick: { dex: o.dex || 35, to: o.ability || '도주' }, _ad: o.dex || 35, _abv: 41,
    hpNow: o.hp ?? st[0], inj: 0, items: [], ...(o.item ? { item: o.item } : {}),
  };
}
function battle(seedValue, home0, away0, turns = 6) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = home0.map((p, i) => ({ ...p, idx: i }));
  away.players = away0.map((p, i) => ({ ...p, idx: i }));
  const log = engine.battle(home, away).log.filter(l => !l.startsWith('🎙') && !l.startsWith('📊'));
  const cut = log.indexOf('— ' + (turns + 1) + '턴 —');
  return cut > 0 ? log.slice(0, cut) : log;
}
/* 'X의 기술!' 다음 줄(그 기술의 결과) */
const after = (log, header) => log.map((l, i) => (l === header ? log[i + 1] || '' : null)).filter(x => x !== null);

test('페어리록: 사용하면 결과 문구가 남고, 걸려 있는 동안 AI가 다시 쓰지 않는다', () => {
  let used = 0;
  for (const s of [3, 7, 11, 19, 23]) {
    const log = battle(s,
      [player('h1', '픽시', ['페어리록', '몸통박치기'], { type: ['페어리'] }), player('h2', '파트너', ['몸통박치기']), player('h3', '대기', ['몸통박치기'])],
      [player('a1', '상대A', ['몸통박치기']), player('a2', '상대B', ['몸통박치기']), player('a3', '대기B', ['몸통박치기'])]);
    const res = after(log, '픽시의 페어리록!');
    used += res.length;
    assert.ok(res.length <= 1, '멸망의노래 없이 페어리록은 한 번만: ' + log.join(' | '));
    for (const r of res) {
      assert.ok(!r.includes('실패'), '페어리록 실패 반복 없음: ' + log.join(' | '));
      assert.ok(r.includes('교체하거나 도망칠 수 없다'), '페어리록 결과 문구: ' + log.join(' | '));
    }
  }
  assert.ok(used >= 1, '시나리오 중 적어도 한 번은 페어리록을 써야 검증이 된다');
});

test('드래곤옐: 아군에게 급소 상승이 실제로 걸린다(종전에는 대상이 비어 항상 무효)', () => {
  const PPX = engine.PPX;
  const mk = (name, s, type) => ({ name, s, type: [type || '노말'], ability: '도주', moves: ['몸통박치기'], stats: { hp: 200, atk: 90, def: 90, spa: 90, spd: 90, spe: 80 }, hpNow: 200, st: {}, pp: {} });
  const u = mk('시험자', 0), al = mk('파트너', 0, '드래곤'), f1 = mk('상대A', 1), f2 = mk('상대B', 1);
  const env = { turn: 1, teams: [[u, al], [f1, f2]], side: [{}, {}], hazards: [{}, {}], future: [] };
  const log = [];
  PPX._setEnv(env); PPX._setLog(log);
  PPX.status(env, u, 0, { ...engine.MV['드래곤옐'], _target: al }, [f1, f2], al, log, { misses: 0 });
  assert.ok(PPX.Q.hasVolatile(al, 'dragon_cheer'), '파트너에게 dragon_cheer: ' + log.join(' | '));
  assert.ok(log.some(l => l.includes('드래곤옐로 기운이 났다')), '결과 문구: ' + log.join(' | '));
  const log2 = [];
  PPX._setLog(log2);
  PPX.status(env, u, 0, { ...engine.MV['드래곤옐'], _target: al }, [f1, f2], al, log2, { misses: 0 });
  assert.ok(log2.some(l => l.includes('실패')), '이미 걸려 있으면 실패 문구: ' + log2.join(' | '));
  assert.deepEqual(Array.from(PPX.viable(env, u, engine.MV['드래곤옐'], [f1, f2])), [], 'AI 사전 점검도 소용없음으로 판단');
});

test('매직코트: 엔진 기본 변화기(전기자석파·도깨비불)를 되받아친다', () => {
  let checked = 0;
  for (const s of [5, 9, 13]) {
    const log = battle(s,
      [player('h1', '시험자', ['매직코트', '몸통박치기'], { stats: [220, 90, 110, 90, 110, 150] }), player('h2', '파트너', ['몸통박치기'])],
      [player('a1', '상대A', ['전기자석파'], { stats: [220, 90, 110, 90, 110, 30] }), player('a2', '상대B', ['도깨비불'], { stats: [220, 90, 110, 90, 110, 30] })], 3);
    const t1 = log.slice(0, log.indexOf('— 2턴 —'));
    if (!t1.includes('시험자의 매직코트!')) continue;
    checked++;
    assert.ok(t1.some(l => l.includes('매직코트로 몸을 감쌌다')), '사용 문구: ' + t1.join(' | '));
    assert.ok(!t1.some(l => l.startsWith('시험자는 마비') || l.startsWith('시험자는 화상')), '시험자는 상태이상에 걸리지 않는다: ' + t1.join(' | '));
    assert.ok(t1.some(l => l.includes('매직코트로 전기자석파를 되받아쳤다') || l.includes('매직코트로 도깨비불을 되받아쳤다')), '반사 문구: ' + t1.join(' | '));
  }
  assert.ok(checked >= 1, '첫 턴에 매직코트를 쓰는 시나리오가 있어야 한다');
});

test('HP가 가득 찬 상태의 회복기는 "HP가 0 회복"이 아니라 실패한다', () => {
  const log = battle(3,
    [player('h1', '시험자', ['HP회복'], { stats: [220, 90, 250, 90, 250, 150] }), player('h2', '파트너', ['몸통박치기'])],
    [player('a1', '상대A', ['몸통박치기'], { stats: [220, 30, 110, 30, 110, 30] }), player('a2', '상대B', ['몸통박치기'], { stats: [220, 30, 110, 30, 110, 30] })], 2);
  const res = after(log, '시험자의 HP회복!');
  assert.ok(res.length >= 1, 'HP회복 사용: ' + log.join(' | '));
  assert.ok(!log.some(l => /HP가 0 회복되었다/.test(l)), '0 회복 문구 없음: ' + log.join(' | '));
  assert.ok(res[0].includes('이미 가득 차 있다! 하지만 실패했다'), '가득 찬 HP는 실패: ' + log.join(' | '));
});

test('손에손잡기·축하처럼 효과가 없는 기술, 할 일이 없는 흑안개는 AI가 고르지 않는다', () => {
  for (const mv of ['손에손잡기', '축하', '흑안개']) {
    for (const s of [3, 7]) {
      const log = battle(s,
        [player('h1', '시험자', [mv, '몸통박치기']), player('h2', '파트너', ['몸통박치기'])],
        [player('a1', '상대A', ['몸통박치기']), player('a2', '상대B', ['몸통박치기'])], 5);
      assert.ok(!log.includes('시험자의 ' + mv + '!'), mv + ' 사용 안 함: ' + log.join(' | '));
    }
  }
});

test('효과 문구: 블록·트집·아쿠아링 사용 시 결과가 로그에 남는다', () => {
  const cases = [['블록', '더 이상 도망칠 수 없다'], ['트집', '트집을 잡혔다'], ['아쿠아링', '물의 베일']];
  for (const [mv, text] of cases) {
    let seen = 0;
    for (const s of [3, 7, 11, 19]) {
      const log = battle(s,
        [player('h1', '시험자', [mv, '몸통박치기']), player('h2', '파트너', ['몸통박치기']), player('h3', '대기', ['몸통박치기'])],
        [player('a1', '상대A', ['몸통박치기', '칼춤']), player('a2', '상대B', ['몸통박치기']), player('a3', '대기B', ['몸통박치기'])], 4);
      for (const r of after(log, '시험자의 ' + mv + '!')) { seen++; assert.ok(r.includes(text), mv + ' 결과 문구: ' + log.join(' | ')); }
    }
    assert.ok(seen >= 1, mv + '를 한 번은 써야 검증된다');
  }
});

test('타르샷: 스피드 하락과 함께 타르 문구가 남고, 타르 상태의 상대가 받는 불꽃 피해가 2배가 된다', () => {
  let checked = 0, fireChecked = 0;
  for (const s of [3, 7, 11, 19]) {
    const log = battle(s,
      [player('h1', '시험자', ['타르샷', '몸통박치기'], { stats: [220, 60, 110, 60, 110, 150] }), player('h2', '파트너', ['화염방사'], { stats: [220, 90, 110, 90, 110, 20] })],
      [player('a1', '상대A', ['몸통박치기'], { stats: [220, 60, 110, 60, 110, 80] }), player('a2', '상대B', ['몸통박치기'], { stats: [220, 60, 110, 60, 110, 80] })], 3);
    const i = log.indexOf('시험자의 타르샷!');
    if (i < 0) continue;
    checked++;
    const seg = log.slice(i + 1, i + 4);
    assert.ok(seg.some(l => l.includes('타르를 뒤집어써 불에 타기 쉬워졌다')), '타르 문구: ' + log.join(' | '));
    const tarred = seg.find(l => l.includes('타르를 뒤집어써')).split('은(는)')[0];
    for (let k = i + 1; k < log.length - 1; k++) {
      if (log[k - 1] === '파트너의 화염방사!' && log[k].startsWith(tarred + '에게 ') && /에게 \d+ 피해/.test(log[k])) {
        fireChecked++;
        assert.ok(log[k + 1].includes('타르 때문에 불꽃 피해가 2배'), '불꽃 2배 문구: ' + log.join(' | '));
      }
    }
  }
  assert.ok(checked >= 1, '타르샷을 쓰는 시나리오가 있어야 한다');
  assert.ok(fireChecked >= 1, '타르 상태의 상대에게 불꽃 기술이 들어가는 장면이 있어야 한다');
  const ppx = fs.readFileSync(path.join(root, 'assets/js/ppx.js'), 'utf8');
  assert.ok(/VOL_ALWAYS_MSG=new Set\(\["tar_shot"/.test(ppx));
});
