import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.160: 역할 세트(ROLE_SETS) — 무장조 더블 실전 세트.
 * 종전 코치는 싱글 기준 시그니처(스텔스록·안개제거)가 지원기 칸을 먼저 차지해
 * 40세트 중 철벽·날개쉬기·도발·방어·브레이브버드가 한 번도 나오지 않았다.
 * 이제 팀 구성(순풍·트릭룸 담당)과 리그 상대를 보고
 *   1) 물리 견제·바디프레스형: 바디프레스 / 철벽 / 날개쉬기 / (순풍·아이언헤드·방어) + 울퉁불퉁멧·자뭉열매
 *   2) 서포트·기점 마련형: 순풍 / 도발 / (아이언헤드·브레이브버드) / (방어·스텔스록) + 자뭉열매·레드카드·오랭열매
 * 중 하나를 통째로 고른다. 전투 AI도 바디프레스 사용자의 철벽과 트릭룸 상대에 대한 도발을 실제로 쓴다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;


function setup(ids, seedValue = 7, level = 50) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === 1);
  club.counsel = 0;
  club.players = [];
  const players = ids.map(id => {
    const p = E.makePlayer(E.toSpec(E.DEX.get(id), club.generation), club, level);
    club.players.push(p);
    E.ensureAbility(p);
    return p;
  });
  club.counsel = 1;
  return { save, club, players };
}
function lock(p, names) {
  p.learned = [...new Set([...(p.learned || []), ...names])];
  p.moves = [...names];
  p.lockedMoves = [...names];
}
const PRESS = ['바디프레스', '철벽', '날개쉬기'];
const isPress = mv => PRESS.every(n => mv.includes(n));
const isSupport = mv => mv.includes('순풍') && mv.includes('도발');

function player(id, dex, name, moves, stats, types, ability, item) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], learned: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41, hpNow: stats[0], inj: 0, items: [],
    ...(item ? { item } : {}),
  };
}
/* 리그의 다른 구단 선수를 전부 같은 타입·기술로 바꾼다(상대 분석 입력 고정). */
function setLeague(save, club, types, moves) {
  save.clubs.filter(c => c !== club).forEach((c, ci) => {
    c.players = Array.from({ length: 4 }, (_, i) => player(`foe-${ci}-${i}`, 282, '상대' + i, moves,
      [150, 120, 100, 120, 110, 90], types, '트레이스'));
  });
}
function coach(ids, seedValue, prep) {
  const env = setup(ids, seedValue);
  if (prep) prep(env);
  E.coachClub(env.club, true, true);
  return env;
}
const DEFAULT = [227, 445, 149, 376, 248, 130];
const TRICK_ROOM = [227, 464, 122, 80, 143, 76];
const FAST_NO_SPEED_CONTROL = [227, 445, 94, 65, 135, 254];
const lockMime = ({ players }) => lock(players.find(q => +q.dex === 122), ['트릭룸', '사이코키네시스', '방어', '도우미']);

test('무장조는 두 실전 세트의 기술을 모두 합법적으로 배울 수 있다', () => {
  const L = E.LEARN.get(227);
  const all = new Set([...L.lv.map(x => x[0]), ...L.tm, ...(E.EGG.get(227) || [])]);
  for (const n of ['바디프레스', '철벽', '날개쉬기', '순풍', '도발', '방어', '아이언헤드', '브레이브버드', '스텔스록']) {
    assert.ok(all.has(n), `무장조가 ${n}를 배우지 못한다`);
  }
  assert.equal(E.ROLE_SETS[227].map(s => s.id).join(','), 'press_wall,tailwind_support');
});

test('싱글 기준 시그니처(스텔스록·안개제거)가 더블 지원기 칸을 먼저 차지하지 않는다', () => {
  const sig = E.sigFor({ dex: 227 });
  assert.ok(!sig.includes('안개제거') && !sig.includes('스텔스록'), sig.join(','));
  assert.ok(sig.includes('바디프레스') && sig.includes('순풍') && sig.includes('도발'), sig.join(','));
});

test('기본 리그에서 무장조는 항상 둘 중 하나의 실전 세트를 통째로 받는다', () => {
  const counts = { press_wall: 0, tailwind_support: 0 };
  for (let s = 1; s <= 30; s++) {
    const { players: [sk] } = coach(DEFAULT, s);
    assert.ok(sk.coachSet, `시드 ${s}: 역할 세트가 없다 (${sk.moves.join('/')})`);
    counts[sk.coachSet.id]++;
    assert.equal(sk.moves.length, 4);
    assert.ok(!sk.moves.includes('안개제거'), `시드 ${s}: 싱글용 안개제거 (${sk.moves.join('/')})`);
    if (sk.coachSet.id === 'press_wall') assert.ok(isPress(sk.moves), sk.moves.join('/'));
    else {
      assert.ok(isSupport(sk.moves), sk.moves.join('/'));
      assert.ok(sk.moves.some(n => ['아이언헤드', '브레이브버드'].includes(n)), `서포트형에 자속 공격기가 없다: ${sk.moves.join('/')}`);
    }
  }
  assert.ok(counts.press_wall >= 5 && counts.tailwind_support >= 3, JSON.stringify(counts));
});

test('동료가 트릭룸을 쓰면 바디프레스형을 고르고 순풍을 배우지 않는다', () => {
  for (let s = 1; s <= 20; s++) {
    const { players: [sk] } = coach(TRICK_ROOM, s, lockMime);
    assert.equal(sk.coachSet?.id, 'press_wall', `시드 ${s}: ${sk.moves.join('/')}`);
    assert.ok(!sk.moves.includes('순풍'), `시드 ${s}: 트릭룸 팀에 순풍 (${sk.moves.join('/')})`);
  }
});

test('스피드 조절 수단이 없는 빠른 팀에서는 순풍·도발 서포트형을 고른다', () => {
  let support = 0;
  for (let s = 1; s <= 20; s++) {
    const { players: [sk] } = coach(FAST_NO_SPEED_CONTROL, s);
    if (sk.coachSet?.id === 'tailwind_support') support++;
    assert.ok(sk.moves.includes('순풍'), `시드 ${s}: 스피드 조절 담당이 없는데 순풍이 없다 (${sk.moves.join('/')})`);
  }
  assert.ok(support >= 18, `서포트형 ${support}/20`);
});

test('동료가 이미 순풍을 들고 있으면 무장조는 순풍을 겹치지 않는다', () => {
  for (let s = 1; s <= 15; s++) {
    const { players: [sk] } = coach(FAST_NO_SPEED_CONTROL, s, ({ players }) => lock(players[1], ['순풍', '드래곤클로', '지진', '방어']));
    assert.ok(!sk.moves.includes('순풍'), `시드 ${s}: ${sk.moves.join('/')}`);
    assert.equal(sk.coachSet?.id, 'press_wall');
  }
});

test('리그에 페어리가 많으면 자속 공격 칸을 아이언헤드로 채운다', () => {
  const fairy = ({ save, club }) => setLeague(save, club, ['페어리'], ['문포스', '매지컬샤인', '방어', '명상']);
  for (let s = 1; s <= 10; s++) {
    const { players: [sk] } = coach(TRICK_ROOM, s, env => { lockMime(env); fairy(env); });
    assert.equal(sk.coachSet?.id, 'press_wall');
    assert.ok(sk.moves.includes('아이언헤드'), `바디프레스형 넷째 칸: ${sk.moves.join('/')}`);
    const { players: [sp] } = coach(FAST_NO_SPEED_CONTROL, s, fairy);
    if (sp.coachSet?.id === 'tailwind_support') {
      assert.ok(sp.moves.includes('아이언헤드') && !sp.moves.includes('브레이브버드'), `서포트형 공격 칸: ${sp.moves.join('/')}`);
    }
  }
});

test('물리 공격 위주 리그에서는 바디프레스형 비중이 올라간다', () => {
  const physical = ({ save, club }) => setLeague(save, club, ['노말'], ['이판사판태클', '깨물어부수기', '스톤에지', '칼춤']);
  const special = ({ save, club }) => setLeague(save, club, ['노말'], ['하이퍼보이스', '섀도볼', '화염방사', '명상']);
  let p = 0, q = 0;
  for (let s = 1; s <= 20; s++) {
    if (coach(DEFAULT, s, physical).players[0].coachSet?.id === 'press_wall') p++;
    if (coach(DEFAULT, s, special).players[0].coachSet?.id === 'press_wall') q++;
  }
  assert.ok(p > q, `물리 리그 바디프레스형 ${p}/20, 특수 리그 ${q}/20`);
});

test('구애 도구를 바꿀 수 없는 자동 코칭은 역할 세트를 강요하지 않고 변화기를 피한다', () => {
  const { players: [sk], club } = setup(DEFAULT, 3);
  sk.item = '구애머리띠';
  E.coachClub(club, true, false);
  assert.ok(!sk.coachSet, '구애 도구로는 세트가 성립하지 않는다');
  assert.ok(sk.moves.every(n => E.MV[n].c !== 'x'), sk.moves.join('/'));
});

test('수동 고정 기술은 역할 세트보다 우선한다', () => {
  const { players: [sk], club } = setup(DEFAULT, 4);
  lock(sk, ['브레이브버드', '아이언헤드', '스텔스록', '안개제거']);
  E.coachClub(club, true, true);
  assert.deepEqual([...sk.moves], ['브레이브버드', '아이언헤드', '스텔스록', '안개제거']);
  assert.equal(E.roleSetOf(sk), null);
});

test('상담은 세트에 맞는 도구를 배정하고 세트 선택 이유를 알려 준다', () => {
  const seen = new Set();
  for (let s = 1; s <= 8; s++) {
    for (const [ids, prep] of [[TRICK_ROOM, lockMime], [FAST_NO_SPEED_CONTROL, null]]) {
      const { save, club, players: [sk] } = setup(ids, s);
      if (prep) prep({ save, club, players: club.players });
      E.coachBrief(club, save.season);
      const set = E.roleSetOf(sk);
      assert.ok(set, `시드 ${s}: ${sk.moves.join('/')}`);
      const pref = E.roleSetItemPref(sk);
      assert.ok([pref.primary, pref.alt, pref.third].includes(sk.item), `${set.id} 도구 ${sk.item}`);
      seen.add(set.id);
      const advice = club.counselReport?.advice || [];
      assert.ok(advice.some(a => a.includes('세트: ' + set.name)), advice.join('\n'));
    }
  }
  assert.deepEqual([...seen].sort(), ['press_wall', 'tailwind_support']);
  assert.equal(E.roleSetItemPref({ dex: 227, moves: ['바디프레스', '철벽', '날개쉬기', '방어'] }).primary, '울퉁불퉁멧');
  assert.equal(E.roleSetItemPref({ dex: 227, moves: ['순풍', '도발', '아이언헤드', '방어'] }).primary, '자뭉열매');
});

/* ---------- 전투 AI ---------- */
function battle(seedValue, homePlayers, awayPlayers) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = homePlayers.map((p, i) => ({ ...p, idx: i }));
  away.players = awayPlayers.map((p, i) => ({ ...p, idx: i }));
  return E.battle(home, away);
}
const SK_PRESS = player('sk', 227, '무장조', ['바디프레스', '철벽', '날개쉬기', '방어'], [172, 100, 211, 58, 90, 90], ['강철', '비행'], '옹골참', '울퉁불퉁멧');
const SK_SUPPORT = player('sk', 227, '무장조', ['순풍', '도발', '아이언헤드', '방어'], [172, 100, 211, 58, 90, 90], ['강철', '비행'], '옹골참', '자뭉열매');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const CHOMP = player('fa', 445, '한카리아스', ['드래곤클로', '스톤에지', '지진', '칼춤'], [183, 182, 115, 90, 105, 124], ['드래곤', '땅'], '까칠한피부');
const DNITE = player('fb', 149, '망나뇽', ['역린', '신속', '아이언헤드', '용의춤'], [166, 186, 115, 108, 120, 110], ['드래곤', '비행'], '멀티스케일');
const GARDE = player('fc', 282, '가디안', ['문포스', '사이코키네시스', '트릭룸', '방어'], [143, 85, 85, 177, 135, 100], ['에스퍼', '페어리'], '트레이스');
const uses = (log, move) => log.filter(l => l.startsWith('무장조의 ' + move + '!')).length;

test('바디프레스 사용자의 방어 상승은 공격 가치도 갖고, 많이 올리면 체감한다', () => {
  const foe = { hpNow: 100, type: ['노말'] }, ghost = { hpNow: 100, type: ['고스트'] };
  const u = st => ({ moves: ['바디프레스', '철벽'], st: { def: st }, pp: {} });
  assert.equal(E.bodyPressSetupWeight(u(0), [foe], {}), 15);
  assert.ok(E.bodyPressSetupWeight(u(2), [foe], {}) < 15);
  assert.ok(E.bodyPressSetupWeight(u(4), [foe], {}) < E.bodyPressSetupWeight(u(2), [foe], {}));
  assert.equal(E.bodyPressSetupWeight(u(0), [ghost], {}), 0, '바디프레스가 안 통하면 공격 가치 없음');
  assert.equal(E.bodyPressSetupWeight({ moves: ['철벽', '아이언헤드'], st: {}, pp: {} }, [foe], {}), 0);
});

test('바디프레스형 무장조는 안전할 때 철벽을 쌓고, 충분히 쌓으면 바디프레스로 넘어간다', () => {
  let iron = 0, press = 0;
  for (let s = 1; s <= 20; s++) {
    const log = battle(s, [SK_PRESS, META], [CHOMP, DNITE]).log;
    const n = uses(log, '철벽');
    assert.ok(n <= 3, `시드 ${s}: 철벽 ${n}회 — 랭크를 끝없이 쌓는다`);
    iron += n; press += uses(log, '바디프레스');
  }
  assert.ok(iron >= 20, `20전 철벽 ${iron}회`);
  assert.ok(press > iron, `바디프레스 ${press}회 / 철벽 ${iron}회`);
});

test('우리 쪽이 더 빠를 때 트릭룸·용의춤을 가진 상대에게 도발을 쓴다', () => {
  /* 0.67.159까지는 도발 가치가 기술 개수만 세서 32점(트릭룸 16+방어 16)에 그쳐 기준 42를 넘지 못했다(30전 0회). */
  let taunts = 0, onGarde = 0, trickRooms = 0;
  for (let s = 1; s <= 20; s++) {
    const log = battle(s, [SK_SUPPORT, META], [GARDE, DNITE]).log;
    taunts += uses(log, '도발');
    onGarde += log.filter(l => /^가디안(은|은\(는\)) 도발을 받았다/.test(l)).length;
    trickRooms += log.filter(l => l.startsWith('가디안의 트릭룸')).length;
  }
  assert.ok(taunts >= 12, `20전 도발 ${taunts}회`);
  assert.ok(onGarde >= 5, `트릭룸 가디안 도발 ${onGarde}회`);
  assert.ok(trickRooms <= 2, `트릭룸 성공 ${trickRooms}회`);
});
