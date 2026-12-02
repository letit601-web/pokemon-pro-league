import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 고정 도구와 자동 기술 배치·팀 역할·수동 기술 고정의 양립을 검증한다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,coachItems,coachSetGiratinaForm,applyHoopaForm,applySilvallyMemory,applyShayminForm,makePlayer,toSpec,ensureAbility,assignMoves,aegislashMoves,sketchMoves,sigForce,exclusiveMoves,ITM,DEX,LEARN,EGG,MV,pickSquad,battle,setBattleEnv(e){CUR_ENV=e}};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

function setup(ids, level = 50, seedValue = 1) {
  seed = seedValue;
  const save = E.starterState(); E.setState(save);
  save.season = 5;
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === 1);
  club.counsel = 0;
  const players = ids.map(id => {
    const p = E.makePlayer(E.toSpec(E.DEX.get(id), club.generation), club, level);
    club.players.push(p); E.ensureAbility(p);
    return p;
  });
  club.coachName = '웅'; club.counsel = 1;
  return { save, club, players };
}
function lock(p, names) {
  p.learned = [...new Set([...(p.learned || []), ...names])];
  p.moves = [...names]; p.lockedMoves = [...names];
}
const noStatusItems = ['돌격조끼', '구애머리띠', '구애안경', '구애머플러'];
function assertAttackSet(p) {
  assert.equal(p.moves.length, 4, `${p.name}: ${p.moves.join('/')}`);
  assert.equal(new Set(p.moves).size, p.moves.length);
  assert.ok(p.moves.every(n => E.MV[n] && E.MV[n].c !== 'x' && p.learned.includes(n)),
    `${p.name}(${p.item}): ${p.moves.join('/')}`);
}

test('돌격조끼 픽시는 아이템을 바꾸지 않는 자동 코칭에서 공격기만 배정받는다', () => {
  const { club, players: [p] } = setup([36, 468, 184, 286, 94, 131]);
  p.item = '돌격조끼';
  const nature = { ...p.nature }, stats = { ...p.stats };
  const result = E.coachClub(club, true, false);
  assert.equal(p.item, '돌격조끼');
  assertAttackSet(p);
  assert.notEqual(result.doubleRoles.redirection, p.id, '쓸 수 없는 날따름 담당으로 지정하지 않는다');
  assert.deepEqual({ ...p.nature }, nature);
  assert.deepEqual({ ...p.stats }, stats);
});

test('아이템을 바꾸지 않는 코칭은 구애 AI의 선택 방침과 돌격조끼를 함께 반영한다', () => {
  for (const dex of [25, 36, 448, 748, 707, 681, 286]) {
    for (const item of noStatusItems) {
      const { club, players: [p] } = setup([dex, 6, 3, 9, 149, 25]);
      p.item = item;
      E.coachClub(club, true, false);
      assert.equal(p.item, item);
      assertAttackSet(p);
      if (dex === 748) assert.ok(p.learned.includes('토치카'), '배운 고유 변화기는 삭제하지 않는다');
    }
  }
});

test('돌격조끼 착용자도 공격 기술인 속이기는 팀 역할로 맡을 수 있다', () => {
  const { club, players: [p] } = setup([25, 36, 3, 45, 131, 6]);
  p.item = '돌격조끼';
  const result = E.coachClub(club, true, false);
  assert.equal(result.doubleRoles.fakeout, p.id);
  assert.ok(p.moves.includes('속이기'), p.moves.join('/'));
  assertAttackSet(p);
});

test('수동 고정 기술은 도구와 충돌해도 자동 코칭이 임의로 덮어쓰지 않는다', () => {
  const { club, players: [p] } = setup([36, 468, 184, 286, 94, 131]);
  const fixed = ['날따름', '알낳기', '방어', '문포스'];
  lock(p, fixed); p.item = '돌격조끼';
  const result = E.coachClub(club, true, false);
  assert.deepEqual([...p.moves], fixed);
  assert.deepEqual([...p.lockedMoves], fixed);
  assert.equal(p.item, '돌격조끼');
  assert.notEqual(result.doubleRoles.redirection, p.id, 'AI가 못 쓰는 고정 기술을 팀 유도 역할로 표시하지 않는다');
});

test('상담에서 아이템을 바꿀 수 있으면 고정 변화기를 보존하고 양립 가능한 도구를 고른다', () => {
  const { save, club, players: [p] } = setup([36, 468, 184, 286, 94, 131]);
  const fixed = ['방어', '문포스', '하이퍼보이스', '사이코키네시스'];
  lock(p, fixed); p.item = '돌격조끼';
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], fixed);
  assert.deepEqual([...p.lockedMoves], fixed);
  assert.ok(!noStatusItems.includes(p.item), String(p.item));
  const list = E.ITM.rankPlayer(p, E.ITM.planClub(club).team).list;
  for (const item of noStatusItems) assert.ok(list.find(x => x.id === item)?.na, `${item}이 변화기 보유 선수의 아이템 후보로 남았다`);
  assert.match(list.find(x => x.id === '돌격조끼').desc, /변화 기술을 쓰지 못함/);
  assert.match(list.find(x => x.id === '구애안경').desc, /현재 전투 AI의 일반 선택은 공격기만/);
});

test('상담은 재배정 가능한 돌격조끼를 다른 도구로 바꾸고 유도 틀을 살릴 수 있다', () => {
  const { save, club, players: [p] } = setup([36, 468, 184, 286, 94, 131]);
  p.item = '돌격조끼';
  E.coachBrief(club, save.season);
  assert.equal(club.coachPlan.doubleRoles.redirection, p.id);
  for (const n of ['날따름', '알낳기', '방어']) assert.ok(p.moves.includes(n), p.moves.join('/'));
  assert.ok(!noStatusItems.includes(p.item), String(p.item));
});

test('공격기만 가진 선수에게는 돌격조끼와 구애 도구 평가를 계속 허용한다', () => {
  const { club, players: [p] } = setup([36, 468, 184, 286, 94, 131]);
  lock(p, ['문포스', '하이퍼보이스', '사이코키네시스', '화염방사']);
  const list = E.ITM.rankPlayer(p, E.ITM.planClub(club).team).list;
  assert.equal(list.find(x => x.id === '돌격조끼').na, null);
  assert.equal(list.find(x => x.id === '구애안경').na, null);
});

test('킬가르도는 사용 불가능한 킹실드를 자동 재삽입하지 않지만 배운 기술은 유지한다', () => {
  const { club, players: [p] } = setup([681, 25, 4, 7, 6, 1]);
  p.item = '돌격조끼';
  E.coachClub(club, true, false);
  assertAttackSet(p);
  assert.ok(p.learned.includes('킹실드'));
  assert.ok(!E.aegislashMoves(p).includes('킹실드'), '전투 시작 보정이 불용 기술을 다시 넣지 않는다');
  assert.ok(!E.assignMoves(p).includes('킹실드'), '일반 기술 배치도 불용 기술을 다시 넣지 않는다');
  p.item = '먹다남은음식';
  E.coachClub(club, true, false);
  assert.ok(p.moves.includes('킹실드'));
  assert.ok(!p.moves.includes('방어'));
});

test('공격기 후보가 전혀 없고 도구를 바꿀 수 없으면 기존 기술을 지우거나 새로 만들어 넣지 않는다', () => {
  const { club, players: [p] } = setup([36], 1);
  const oldLearn = E.LEARN.get(36), hadEgg = E.EGG.has(36), oldEgg = E.EGG.get(36);
  try {
    E.LEARN.set(36, { lv: [['방어', 1]], tm: [] }); E.EGG.set(36, []);
    p.learned = ['방어']; p.moves = ['방어']; p.item = '돌격조끼';
    E.coachClub(club, false, false);
    assert.deepEqual([...p.moves], ['방어']);
    assert.deepEqual([...p.learned], ['방어']);
    assert.equal(p.item, '돌격조끼');
  } finally {
    E.LEARN.set(36, oldLearn);
    if (hadEgg) E.EGG.set(36, oldEgg); else E.EGG.delete(36);
  }
});

test('고유 변화기의 마지막 강제 배정도 고정 도구를 우회하지 않는다', () => {
  const { club, players: [p] } = setup([748, 6, 3, 9, 149, 25]);
  p.item = '돌격조끼';
  E.coachClub(club, true, false);
  assert.ok(E.exclusiveMoves(p).includes('토치카'));
  const chosen = p.moves.map(n => E.MV[n]);
  assert.deepEqual([...E.sigForce(p, chosen, true)].map(m => m.n), [...p.moves]);
  assert.ok(E.sigForce(p, chosen, false).some(m => m.n === '토치카'), '일반 상황의 고유기 보장은 유지한다');
  assert.ok(p.learned.includes('토치카'));
});

test('수동 고정에 없는 팀 기술을 담당으로 표시하지 않는다', () => {
  const { club, players: [p] } = setup([36, 468, 184, 286, 94, 131]);
  const fixed = ['문포스', '하이퍼보이스', '사이코키네시스', '화염방사'];
  lock(p, fixed);
  const result = E.coachClub(club, true, false);
  assert.deepEqual([...p.moves], fixed);
  assert.deepEqual([...p.lockedMoves], fixed);
  assert.notEqual(result.doubleRoles.redirection, p.id);
  assert.ok(!result.doublePairs.some(pair => pair.support === p.id && pair.kind === '유도 보호'));
});

test('사용 불가능한 고정 트릭룸은 팀 담당과 팀 성향에 세지 않는다', () => {
  const { club, players: [p] } = setup([122]);
  const fixed = ['트릭룸', '방어', '사이코키네시스', '빛의장막'];
  lock(p, fixed); p.stats.spe = 20; p.item = '돌격조끼';
  const result = E.coachClub(club, true, false);
  assert.deepEqual([...p.moves], fixed);
  assert.deepEqual([...p.lockedMoves], fixed);
  assert.equal(result.doubleRoles.trick_room, undefined);
  assert.notEqual(result.archetype.id, 'trick_room');
  assert.notEqual(result.roleTypes[p.id], 'support');
});

test('변화기를 다시 쓸 수 있도록 상담에서 기존 구애 도구도 재배정한다', () => {
  for (const item of noStatusItems) {
    const { save, club, players: [p] } = setup([36, 468, 184, 286, 94, 131]);
    p.item = item;
    E.coachBrief(club, save.season);
    assert.equal(club.coachPlan.doubleRoles.redirection, p.id, item);
    for (const n of ['날따름', '알낳기', '방어']) assert.ok(p.moves.includes(n), `${item}: ${p.moves.join('/')}`);
    assert.ok(!noStatusItems.includes(p.item), `${item} → ${p.item}`);
  }
});

test('도구 재배정 실패 시 예비 배분도 충돌하는 도구를 회수하고 고정 기술을 보존한다', () => {
  const originalPlan = E.ITM.planClub, originalConsole = context.console;
  E.ITM.planClub = () => { throw new Error('forced planner failure'); };
  context.console = { log() {}, warn() {}, error() {} };
  try {
    for (const item of ['돌격조끼', '구애안경']) {
      const { club, players: [p] } = setup([36, 25, 6]);
      const fixed = ['방어', '문포스', '하이퍼보이스', '사이코키네시스'];
      lock(p, fixed); p.item = item;
      const messages = E.coachItems(club);
      assert.deepEqual([...p.moves], fixed);
      assert.deepEqual([...p.lockedMoves], fixed);
      assert.ok(!noStatusItems.includes(p.item), String(p.item));
      assert.ok(messages.some(x => x.includes(item) && x.includes('회수')));
      if (item === '돌격조끼') assert.ok(messages.some(x => x.includes('변화 기술 사용 불가')));
      else assert.ok(messages.some(x => x.includes('구애 AI의 공격기 선택 방침')));
    }
  } finally {
    E.ITM.planClub = originalPlan;
    context.console = originalConsole;
  }
});

test('상담 전 기본 자동 배치와 특수 세트도 고정된 돌격조끼를 반영한다', () => {
  for (const dex of [12, 184, 748, 771]) {
    const { club, players: [p] } = setup([dex], 50, 10);
    club.counsel = 0; p.item = '돌격조끼';
    if (dex === 12) {
      p.ability = '복안'; p.abPick = { dex, to: p.ability }; p._ad = dex; p._abv = 41;
      p.learned.push('수면가루');
    }
    if (dex === 184) {
      p.ability = '천하장사'; p.abPick = { dex, to: p.ability }; p._ad = dex; p._abv = 41;
    }
    const moves = E.assignMoves(p);
    assert.ok(moves.length > 0, p.name);
    assert.ok(moves.every(n => E.MV[n] && E.MV[n].c !== 'x' && p.learned.includes(n)), `${p.name}: ${moves.join('/')}`);
    assert.equal(p.item, '돌격조끼');
    if (dex === 12) assert.ok(p.learned.includes('수면가루'));
    if (dex === 184) assert.ok(p.learned.includes('배북'));
  }
});

test('루브도는 사용할 수 없는 스케치를 장착하지 않지만 복사 기록은 보존한다', () => {
  const { players: [p] } = setup([235]);
  const sketched = ['방어', '하이퍼보이스', '날따름'];
  p.sketched = [...sketched];
  p.learned = [...new Set([...p.learned, ...sketched])];
  p.item = '돌격조끼';
  assert.deepEqual([...E.sketchMoves(p)], ['하이퍼보이스']);
  assert.deepEqual([...p.sketched], sketched);
  assert.ok(sketched.every(n => p.learned.includes(n)));
  p.item = null;
  assert.deepEqual([...E.sketchMoves(p)], [...sketched, '스케치']);
});

test('사용할 수 있는 공격기가 하나뿐이면 불가능한 변화기로 빈 칸을 채우지 않는다', () => {
  const { club, players: [p] } = setup([36], 1);
  const oldLearn = E.LEARN.get(36), hadEgg = E.EGG.has(36), oldEgg = E.EGG.get(36);
  try {
    E.LEARN.set(36, { lv: [['방어', 1], ['몸통박치기', 1]], tm: [] }); E.EGG.set(36, []);
    p.learned = ['방어', '몸통박치기']; p.moves = ['방어', '몸통박치기']; p.item = '돌격조끼';
    E.coachClub(club, false, false);
    assert.deepEqual([...p.moves], ['몸통박치기']);
    assert.ok(p.learned.includes('방어'));
  } finally {
    E.LEARN.set(36, oldLearn);
    if (hadEgg) E.EGG.set(36, oldEgg); else E.EGG.delete(36);
  }
});

const roleMoves = {
  tailwind: ['순풍'], trick_room: ['트릭룸'], fakeout: ['속이기'],
  redirection: ['날따름', '분노가루'], helping_hand: ['도우미'], wide_guard: ['와이드가드'],
};
function assertActualRoles(club) {
  for (const [role, names] of Object.entries(roleMoves)) {
    const id = club.coachPlan.doubleRoles[role];
    if (!id) continue;
    const p = club.players.find(q => q.id === id);
    assert.ok(p, `${role}: 담당 선수가 없다`);
    const move = names.find(n => p.moves.includes(n));
    assert.ok(move, `${role}: ${p.name} ${p.moves.join('/')}`);
    assert.ok(!noStatusItems.includes(p.item) || E.MV[move].c !== 'x', `${role}: ${p.name} ${p.item}/${move}`);
  }
}

test('여러 구단 상담의 최종 아이템·기술·팀 담당이 일치한다', () => {
  const teams = [
    [36, 468, 184, 286, 94, 131], [830, 143, 964, 748, 681, 707],
    [47, 25, 205, 213, 598, 3], [3, 45, 71, 94, 131, 123],
  ];
  let attackingItems = 0;
  for (const ids of teams) for (let s = 1; s <= 6; s++) {
    const { save, club, players } = setup(ids, 50, s);
    players[0].item = '돌격조끼'; players[1].item = '구애안경';
    E.coachBrief(club, save.season);
    for (const p of players) {
      if (!noStatusItems.includes(p.item)) continue;
      attackingItems++;
      assert.ok(p.moves.every(n => E.MV[n] && E.MV[n].c !== 'x'), `${ids.join('/')} seed ${s}: ${p.name} ${p.item} ${p.moves.join('/')}`);
    }
    const items = players.map(p => p.item).filter(Boolean);
    assert.equal(new Set(items).size, items.length, `아이템 중복: ${items.join('/')}`);
    assertActualRoles(club);
  }
  assert.ok(attackingItems > 0, '공격 세트에 맞는 도구까지 전부 제외하면 안 된다');
});

test('폼 변경으로 보관했던 도구를 복원할 때 현재 변화기와 충돌하지 않는다', () => {
  for (const item of ['돌격조끼', '구애안경']) {
    for (const dex of [487, 720, 773]) {
      const { club, players: [p] } = setup([dex]);
      p.item = item;
      if (dex === 487) {
        club.coachPlan = { roleTypes: { [p.id]: 'ace' }, archetype: { id: 'balance' } };
        E.coachSetGiratinaForm(club, null);
        assert.equal(p.item, '백금옥');
      } else if (dex === 720) {
        E.applyHoopaForm(p, 'unbound');
        assert.equal(p.item, '굴레의항아리');
      } else {
        E.applySilvallyMemory(p, '워터메모리');
        assert.equal(p.item, '워터메모리');
      }
      const current = ['방어', '사이코키네시스', '섀도볼', '에너지볼'];
      p.moves = [...current]; p.learned = [...new Set([...p.learned, ...current])];
      if (dex === 487) {
        club.coachPlan.roleTypes[p.id] = 'wall';
        const foe = { players: [{ stats: { hp: 20, def: 20, spd: 20, atk: 300, spa: 300, spe: 80 } }] };
        E.coachSetGiratinaForm(club, foe);
        assert.equal(p.giratinaForm, 'altered');
      } else if (dex === 720) E.applyHoopaForm(p, 'confined');
      else E.applySilvallyMemory(p, null);
      assert.ok(!noStatusItems.includes(p.item), `${p.name}: ${p.item} / ${p.moves.join('/')}`);
      assert.ok(p.moves.includes('방어'), p.name);
    }
  }
});

test('폼 변경 후에도 자동 코칭으로 갱신한 쉐이미의 공격기 배치를 사용한다', () => {
  const { club, players: [p] } = setup([492, 6, 3, 9, 149, 25]);
  const old = ['방어', '기가드레인', '에너지볼', '씨앗폭탄'];
  p.learned = [...new Set([...p.learned, ...old])]; p.moves = [...old];
  delete p._shayminOriginalMoves; p.shayminForm = null;
  E.applyShayminForm(p, 'land');
  p.item = '돌격조끼';
  E.coachClub(club, true, false);
  assertAttackSet(p);
  const coached = [...p.moves];
  E.applyShayminForm(p, 'sky');
  assert.ok(p.moves.every(n => E.MV[n]?.c !== 'x'), p.moves.join('/'));
  E.applyShayminForm(p, 'land');
  assert.deepEqual([...p.moves], coached);
  assert.ok(p.learned.includes('방어'));
});

test('폼 전환 뒤 공격기만 남아 있으면 보관했던 돌격조끼를 되돌릴 수 있다', () => {
  for (const dex of [487, 720, 773]) {
    const { club, players: [p] } = setup([dex]);
    p.item = '돌격조끼';
    if (dex === 487) {
      club.coachPlan = { roleTypes: { [p.id]: 'ace' }, archetype: { id: 'balance' } };
      E.coachSetGiratinaForm(club, null);
    } else if (dex === 720) E.applyHoopaForm(p, 'unbound');
    else E.applySilvallyMemory(p, '워터메모리');
    p.moves = ['사이코키네시스', '섀도볼', '에너지볼', '파워젬'];
    if (dex === 487) {
      club.coachPlan.roleTypes[p.id] = 'wall';
      E.coachSetGiratinaForm(club, { players: [{ stats: { hp: 20, def: 20, spd: 20, atk: 300, spa: 300, spe: 80 } }] });
      assert.equal(p.giratinaForm, 'altered');
    } else if (dex === 720) E.applyHoopaForm(p, 'confined');
    else E.applySilvallyMemory(p, null);
    assert.equal(p.item, '돌격조끼', p.name);
    assert.ok(p.moves.every(n => E.MV[n]?.c !== 'x'));
  }
});

test('실제 전투 시작도 돌격조끼 킬가르도에게 킹실드를 다시 넣지 않는다', () => {
  const { save, club, players: [p] } = setup([681], 50, 9);
  p.item = '돌격조끼';
  E.coachClub(club, true, false);
  assertAttackSet(p);
  const coached = [...p.moves];
  const away = save.clubs.find(c => c.generation === 2);
  away.players = [{
    id: 'training-foe', dex: 68, name: '훈련상대', level: 50, overall: 100,
    stats: { hp: 5000, atk: 80, def: 400, spa: 60, spd: 400, spe: 40 },
    moves: ['아이언헤드'], learned: ['아이언헤드'], type: ['격투'], ability: '노가드',
    abPick: { dex: 68, to: '노가드' }, _ad: 68, _abv: 41, inj: 0,
  }];
  club.full = away.full = true; club.counsel = away.counsel = 0;
  context.__PPX_TEST = { maxTurn: 1 };
  try {
    E.battle(club, away);
    const unit = context.__PPX_TEST.snap?.units[p.name];
    assert.ok(unit, '전투 스냅샷이 없다');
    assert.equal(unit.item, '돌격조끼');
    assert.deepEqual(Array.from(unit.moves, m => m.name), coached);
    assert.ok(unit.moves.every(m => E.MV[m.name]?.c !== 'x'));
    assert.ok(p.learned.includes('킹실드'));
  } finally { delete context.__PPX_TEST; E.setBattleEnv(null); }
});

test('상담 후 경기 선출의 특수 폼 전환까지 도구·기술·담당이 일치한다', () => {
  const teams = [[492, 487, 720, 773, 681, 748], [235, 36, 748, 830, 964, 681]];
  for (const ids of teams) for (let s = 1; s <= 4; s++) {
    const { save, club, players } = setup(ids, 50, s);
    const foe = save.clubs.find(c => c.generation === 2);
    foe.counsel = 0;
    for (const dex of [143, 830, 964, 25, 94, 286]) {
      const q = E.makePlayer(E.toSpec(E.DEX.get(dex), foe.generation), foe, 50);
      foe.players.push(q); E.ensureAbility(q);
    }
    foe.coachName = '민화'; foe.counsel = 1;
    players[0].item = '돌격조끼'; players[1].item = '구애안경';
    E.coachBrief(club, save.season); E.coachBrief(foe, save.season);
    E.pickSquad(club, foe); E.pickSquad(foe, club);
    for (const team of [club, foe]) {
      for (const p of team.players) {
        if (!noStatusItems.includes(p.item)) continue;
        assert.ok(p.moves.every(n => E.MV[n] && E.MV[n].c !== 'x'), `${p.name}: ${p.item} / ${p.moves.join('/')}`);
      }
      assertActualRoles(team);
    }
  }
});

test('막말내뱉기는 사용 가능할 때만 피벗 역할로 계산한다', () => {
  for (const [item, expected] of [['먹다남은음식', 'pivot'], ['돌격조끼', null]]) {
    const { club, players: [p] } = setup([675]);
    lock(p, ['막말내뱉기', '깨물어부수기', '드레인펀치', '지진']);
    p.item = item;
    const role = E.coachClub(club, true, false).roleTypes[p.id];
    if (expected) assert.equal(role, expected, `${p.name} ${item}`);
    else assert.notEqual(role, 'pivot', `${p.name} ${item}`);
  }
});
