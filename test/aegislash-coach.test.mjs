import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 킹실드와 개인 방어기의 자동 중복 배치 및 실제 방어 판정을 검증한다. */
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
assert.ok(app.includes(boot), 'test harness must intercept the browser bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,levelStats,ensureAbility,aegislashMoves,moveLockBlocked,roleSetOf,LEARN,EGG,DEX,MV,battle,setBattleEnv(e){CUR_ENV=e}};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

function setup(ids = [681, 25, 4, 7, 6, 1], level = 50, seedValue = 7) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.season = 5;
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === 1);
  club.counsel = 0;
  const players = ids.map(id => {
    const p = E.makePlayer(E.toSpec(E.DEX.get(id), club.generation), club, level);
    club.players.push(p);
    E.ensureAbility(p);
    return p;
  });
  club.counsel = 1;
  return { save, club, players };
}
function setUserExample(p) {
  p.nature = { n: '의젓', up: 'spa', dn: 'def' };
  p.stats = E.levelStats(p.baseStats, p.level, p.nature);
  p.moves = ['킹실드', '방어', '아이언헤드', '섀도볼'];
  p.learned = [...new Set([...(p.learned || []), ...p.moves])];
  p.item = '생명의구슬';
  p.ability = '배틀스위치';
  p.abPick = { dex: +p.dex, to: p.ability };
  p._ad = +p.dex;
  p._abv = 41;
}
function lock(p, names) {
  p.learned = [...new Set([...(p.learned || []), ...names])];
  p.moves = [...names];
  p.lockedMoves = [...names];
}
const personalGuards = p => p.moves.filter(n => E.MV[n]?.fx?.split(',')[0] === 'prot' || n === '토치카');
function assertAegSet(p, expectedLength = 4) {
  assert.ok(p.moves.includes('킹실드'), `킹실드 누락: ${p.moves.join('/')}`);
  assert.deepEqual([...personalGuards(p)], ['킹실드'], `개인 방어기 중복: ${p.moves.join('/')}`);
  assert.equal(p.moves.length, expectedLength, p.moves.join('/'));
  assert.equal(new Set(p.moves).size, p.moves.length, '같은 기술 중복');
  assert.ok(p.moves.every(n => E.MV[n] && p.learned.includes(n)), '배우지 못한 기술이 배치됨');
}
function withSparsePool(dex, levelMoves, fn) {
  const oldLearn = E.LEARN.get(dex), hadEgg = E.EGG.has(dex), oldEgg = E.EGG.get(dex);
  E.LEARN.set(dex, { lv: levelMoves.map(n => [n, 1]), tm: [] });
  E.EGG.set(dex, []);
  try { fn(); }
  finally {
    E.LEARN.set(dex, oldLearn);
    if (hadEgg) E.EGG.set(dex, oldEgg); else E.EGG.delete(dex);
  }
}

test('사용자와 같은 5시즌 킬가르도는 상담 후 킹실드와 방어를 중복하지 않는다', () => {
  const { save, club, players: [p] } = setup(undefined, 50, 23);
  setUserExample(p);
  const nature = { ...p.nature };
  assert.equal(E.moveLockBlocked(p), true, '킬가르도는 기존 기술 고정 기능 대상이 아니다');
  assert.deepEqual([...E.aegislashMoves(p)], ['킹실드', '방어', '아이언헤드', '섀도볼'], '기존 보유 기술을 임의로 삭제하지 않는다');
  E.coachBrief(club, save.season);
  assertAegSet(p);
  assert.ok(p.learned.includes('방어'), '배운 방어는 지우지 않는다');
  assert.deepEqual({ ...p.nature }, nature, '성격을 바꾸지 않는다');
  assert.equal(p.ability, '배틀스위치');
});

test('여러 구단·시드의 상담과 일반 코칭에서 킹실드만 개인 방어기로 배치한다', () => {
  const rosters = [[681, 25, 4, 7, 6, 1], [681, 143, 830, 25, 6, 9], [681, 6, 3, 9, 149, 25]];
  for (const ids of rosters) {
    for (let n = 1; n <= 24; n++) {
      const { save, club, players: [p] } = setup(ids, 50, n);
      setUserExample(p);
      if (n % 3 === 0) E.coachBrief(club, save.season);
      else E.coachClub(club, n % 3 === 1, false);
      assertAegSet(p);
      assert.ok(p.learned.includes('방어'));
      assert.deepEqual({ ...p.nature }, { n: '의젓', up: 'spa', dn: 'def' });
    }
  }
});

test('문자열 도감 번호로 저장된 킬가르도도 킹실드를 우선한다', () => {
  const { save, club, players: [p] } = setup(undefined, 50, 23);
  setUserExample(p);
  p.dex = '681';
  E.coachBrief(club, save.season);
  assertAegSet(p);
  assert.ok(p.learned.includes('방어'));
});

test('기술 후보가 적어도 남은 칸을 중복 방어로 채우지 않는다', () => {
  const { club, players: [p] } = setup([681], 1, 23);
  withSparsePool(681, ['킹실드'], () => {
    p.learned = ['킹실드', '방어', '아이언헤드', '섀도볼'];
    p.moves = [...p.learned];
    E.coachClub(club, false);
    assertAegSet(p, 3);
    assert.ok(p.learned.includes('방어'));
  });
});

test('후보가 적어도 유효한 다른 지원기가 있으면 네 번째 칸을 채운다', () => {
  const { club, players: [p] } = setup([681], 1, 23);
  withSparsePool(681, ['킹실드'], () => {
    p.learned = ['킹실드', '방어', '아이언헤드', '섀도볼', '리플렉터'];
    p.moves = p.learned.slice(0, 4);
    E.coachClub(club, false);
    assertAegSet(p);
    assert.ok(p.moves.includes('리플렉터'), p.moves.join('/'));
  });
});

test('일반 포켓몬도 빈 칸을 방어와 판별로 중복해 채우지 않는다', () => {
  const { club, players: [p] } = setup([448], 1, 7);
  withSparsePool(448, ['판별'], () => {
    p.learned = ['판별', '방어', '파동탄', '러스터캐논'];
    p.moves = [...p.learned];
    E.coachClub(club, false);
    assert.equal(personalGuards(p).length, 1, p.moves.join('/'));
    assert.equal(p.moves.length, 3, p.moves.join('/'));
    assert.ok(p.learned.includes('판별') && p.learned.includes('방어'));
  });
});

test('수동으로 고정 가능한 다른 포켓몬의 방어·판별은 그대로 유지한다', () => {
  const { save, club, players: [p] } = setup([448, 25, 4, 7, 6, 1], 50, 7);
  const fixed = ['방어', '판별', '파동탄', '러스터캐논'];
  lock(p, fixed);
  assert.equal(E.moveLockBlocked(p), false);
  E.coachBrief(club, save.season);
  assert.deepEqual([...p.moves], fixed);
  assert.deepEqual([...p.lockedMoves], fixed);
  assert.ok(fixed.every(n => p.learned.includes(n)));
});

test('와이드가드는 개인 방어와 역할이 달라 킹실드와 함께 배치할 수 있다', () => {
  /* 0.67.208: 와이드가드는 「와이드가드 장기전 서포트」 세트(섀도볼/성스러운칼·러스터캐논/와이드가드/킹실드)로 배치된다. */
  let wide = 0, ace = 0;
  for (let n = 1; n <= 16; n++) {
    const { save, club, players: [p] } = setup([681, 143, 830, 25, 6, 9], 50, n);
    /* 짝수 시드: 상대 리그가 광역기(눈보라·스톤샤워·하이퍼보이스·파도타기) 위주 → 와이드가드형. 홀수 시드: 상대 정보 없음 → 약점보험형 */
    if (n % 2 === 0) {
      const foeClub = save.clubs.find(c => c !== club);
      [131, 76, 9, 297].forEach(id => {
        const q = E.makePlayer(E.toSpec(E.DEX.get(id), foeClub.generation), foeClub, 50);
        q.moves = ['눈보라', '스톤샤워', '하이퍼보이스', '파도타기'];
        foeClub.players.push(q);
      });
    }
    setUserExample(p);
    E.coachBrief(club, save.season);
    assertAegSet(p);
    const set = E.roleSetOf(p);
    if (n % 2 === 0) assert.ok(p.moves.includes('와이드가드'), '광역기 리그인데 와이드가드 없음: ' + p.moves.join('/'));
    else assert.equal(set && set.id, 'wp_ace', p.moves.join('/'));
    if (p.moves.includes('와이드가드')) {
      wide++;
      assert.equal(set && set.id, 'wide_guard', p.moves.join('/'));
      assert.ok(p.moves.includes('섀도볼'), p.moves.join('/'));
    } else if (set && set.id === 'wp_ace') {
      ace++;
      assert.deepEqual([...p.moves].sort(), ['섀도볼', '러스터캐논', '야습', '킹실드'].sort());
    }
  }
  assert.ok(wide > 0 && ace > 0, 'wide ' + wide + ' ace ' + ace);
});

test('다른 포켓몬은 적합한 개인 방어기를 계속 사용할 수 있다', () => {
  let pikachuProtect = 0;
  for (let n = 1; n <= 12; n++) {
    const { save, club, players: [tox, pika] } = setup([748, 25, 4, 7, 6, 1], 50, n);
    E.coachBrief(club, save.season);
    assert.ok(tox.moves.includes('토치카'), tox.moves.join('/'));
    assert.equal(personalGuards(tox).length, 1, tox.moves.join('/'));
    if (pika.moves.includes('방어')) pikachuProtect++;
  }
  assert.ok(pikachuProtect > 0, '일반 포켓몬의 방어까지 사라졌다');
});

function battlePlayer(id, dex, name, moves, stats, types, ability) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], learned: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41, hpNow: stats[0], inj: 0,
  };
}
function scripted(script) {
  seed = 7;
  const save = E.starterState(); E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  const aeg = battlePlayer('aeg', 681, '킬가르도', ['킹실드', '방어', '아이언헤드', '섀도볼'],
    [350, 100, 150, 100, 150, 70], ['강철', '고스트'], '배틀스위치');
  const foe = battlePlayer('foe', 68, '상대', ['아이언헤드'],
    [500, 130, 120, 60, 120, 60], ['격투'], '노가드');
  home.players = [aeg]; away.players = [foe];
  context.__PPX_TEST = {
    maxTurn: script.length,
    specs: {
      aeg: { name: aeg.name, stats: aeg.stats, types: aeg.type, ability: aeg.ability, moves: aeg.moves },
      foe: { name: foe.name, stats: foe.stats, types: foe.type, ability: foe.ability, moves: foe.moves },
    },
    script,
  };
  try {
    E.battle(home, away);
    const snap = context.__PPX_TEST.snap;
    assert.ok(snap);
    return { snap, log: [...snap.log], savedMoves: [...aeg.moves] };
  } finally { delete context.__PPX_TEST; E.setBattleEnv(null); }
}
const contact = { move: '아이언헤드', target: '킬가르도' };

test('전투에서 킹실드는 실드폼으로 돌아가며 막은 접촉 공격의 공격을 내린다', () => {
  const { snap, log, savedMoves } = scripted([
    { '킬가르도': 'move:아이언헤드' },
    { '킬가르도': 'move:킹실드', '상대': contact },
  ]);
  assert.ok(log.some(s => s.includes('블레이드폼으로 변했다')), log.join('\n'));
  assert.ok(log.some(s => s.includes('실드폼으로 변했다')), log.join('\n'));
  assert.equal(snap.units['킬가르도'].hp, 350);
  assert.equal(snap.units['상대'].stages.atk, -1);
  assert.deepEqual(savedMoves, ['킹실드', '방어', '아이언헤드', '섀도볼'], '전투 시작만으로 기존 세트를 지우지 않는다');
});

test('일반 방어는 블레이드폼에서 실드폼으로 돌아가지 않는다', () => {
  const { snap, log } = scripted([
    { '킬가르도': 'move:아이언헤드' },
    { '킬가르도': 'move:방어', '상대': contact },
  ]);
  assert.ok(log.some(s => s.includes('블레이드폼으로 변했다')));
  assert.ok(!log.some(s => s.includes('실드폼으로 변했다')));
  assert.equal(snap.units['킬가르도'].hp, 350);
  assert.equal(snap.units['킬가르도'].stats.def, 100);
  assert.equal(snap.units['상대'].stages.atk, 0);
});

test('킹실드와 방어를 교차해도 연속 보호를 우회하지 못한다', () => {
  for (const [first, second] of [['킹실드', '방어'], ['방어', '킹실드']]) {
    const { snap, log } = scripted([
      { '킬가르도': 'move:' + first, '상대': contact },
      { '킬가르도': 'move:' + second, '상대': contact },
    ]);
    assert.ok(log.some(s => s.includes('연속 방어 기술을 사용할 수 없다')), log.join('\n'));
    assert.ok(snap.units['킬가르도'].hp < 350, `${first} → ${second}\n${log.join('\n')}`);
  }
});
