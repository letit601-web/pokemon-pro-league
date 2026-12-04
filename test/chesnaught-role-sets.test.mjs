import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.161: 역할 세트(ROLE_SETS) — 브리가론(652) 더블 실전 세트.
 * 종전 코치는 30세트 중 24회를 리플렉터 / 와이드가드 / 우드해머 / 인파이트로 고정했고 특성은 늘 심록이었다.
 * 이제 팀 구성·리그 상대·코치 성향을 보고
 *   1) 철벽·바디프레스 물리 막이형: 바디프레스 / 철벽 / 광합성(동료가 비·모래·눈을 깔면 씨뿌리기) / 니들가드 + 먹다남은음식
 *   2) 돌격조끼 밸런스형: 우드해머(또는 드레인펀치) / 드레인펀치(트릭룸이면 암해머) / 지진 / 스톤샤워(페어리가 많으면 독찌르기)
 * 중 하나를 통째로 고르고, 특성은 방탄을 우선한다. 전투 AI는 니들가드를 방어와 같은 보호기로 쓴다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetContext,acxCoachCtx,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;


function setup(ids, seedValue = 7, level = 50, gen = 1) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === gen);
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
function coach(ids, seedValue, prep, gen = 1) {
  const env = setup(ids, seedValue, 50, gen);
  if (prep) prep(env);
  E.coachClub(env.club, true, true);
  return env;
}
const mv = p => p.moves.join('/');
/* 모래·비·눈을 까는 동료가 없는 팀 / 마기라스(모래날림)가 있는 팀 / 트릭룸 팀 */
const NEUTRAL = [652, 445, 149, 376, 130, 94];
const SAND = [652, 445, 149, 376, 248, 130];
const TRICK_ROOM = [652, 464, 122, 80, 143, 76];
const lockMime = ({ players }) => lock(players.find(q => +q.dex === 122), ['트릭룸', '사이코키네시스', '방어', '도우미']);
const PHYSICAL = ({ save, club }) => setLeague(save, club, ['노말'], ['이판사판태클', '깨물어부수기', '스톤에지', '칼춤']);
const SPECIAL = ({ save, club }) => setLeague(save, club, ['노말'], ['하이퍼보이스', '섀도볼', '화염방사', '명상']);
const FAIRY_SPECIAL = ({ save, club }) => setLeague(save, club, ['페어리'], ['문포스', '매지컬샤인', '방어', '명상']);
const isPressWall = m => ['바디프레스', '철벽', '니들가드'].every(n => m.includes(n)) && m.some(n => ['광합성', '씨뿌리기'].includes(n));
const isAssaultVest = m => m.length === 4 && m.includes('지진') && m.every(n => E.MV[n] && E.MV[n].c !== 'x');

test('브리가론은 두 실전 세트의 기술을 모두 합법적으로 배울 수 있다(씨뿌리기는 SV 레벨 15)', () => {
  const L = E.LEARN.get(652);
  const all = new Set([...L.lv.map(x => x[0]), ...L.tm, ...(E.EGG.get(652) || [])]);
  for (const n of ['바디프레스', '철벽', '광합성', '씨뿌리기', '니들가드', '우드해머', '드레인펀치', '암해머', '지진', '스톤샤워', '독찌르기']) {
    assert.ok(all.has(n), `브리가론이 ${n}를 배우지 못한다`);
  }
  for (const id of [650, 651, 652]) {
    const seedLv = E.LEARN.get(id).lv.find(x => x[0] === '씨뿌리기');
    assert.ok(seedLv && seedLv[1] === 15, `${id}: 씨뿌리기 레벨 ${seedLv && seedLv[1]}`);
  }
  assert.equal(E.ROLE_SETS[652].map(s => s.id).join(','), 'press_wall,assault_vest');
  /* 씨뿌리기 학습자가 늘어도 너트령의 씨뿌리기 고유기 우선순위는 유지된다. */
  assert.ok(E.sigFor({ dex: 598 }).includes('씨뿌리기'), E.sigFor({ dex: 598 }).join(','));
});

test('기본 리그에서 브리가론은 항상 둘 중 하나의 실전 세트를 통째로 받고, 특성은 방탄이다', () => {
  for (let s = 1; s <= 20; s++) {
    const { players: [ch], save, club } = setup(NEUTRAL, s);
    E.coachBrief(club, save.season);
    assert.ok(ch.coachSet, `시드 ${s}: 역할 세트가 없다 (${mv(ch)})`);
    assert.equal(ch.moves.length, 4);
    assert.ok(!ch.moves.includes('리플렉터'), `시드 ${s}: ${mv(ch)}`);
    if (ch.coachSet.id === 'press_wall') {
      assert.equal(mv(ch), '바디프레스/철벽/광합성/니들가드', `시드 ${s}`);
    } else {
      assert.ok(isAssaultVest(ch.moves), `시드 ${s}: ${mv(ch)}`);
    }
    assert.equal(ch.ability, '방탄', `시드 ${s}: 특성 ${ch.ability}`);
  }
});

test('동료가 모래바람을 깔면 광합성 대신 씨뿌리기로 회복한다', () => {
  for (let s = 1; s <= 10; s++) {
    const { players: [ch] } = coach(SAND, s, PHYSICAL);
    assert.equal(ch.coachSet?.id, 'press_wall', `시드 ${s}: ${mv(ch)}`);
    assert.ok(ch.moves.includes('씨뿌리기') && !ch.moves.includes('광합성'), `시드 ${s}: ${mv(ch)}`);
    assert.match(ch.coachSet.why, /씨뿌리기/);
  }
});

test('물리 리그는 철벽·바디프레스형, 특수 리그는 돌격조끼 밸런스형을 고른다', () => {
  for (let s = 1; s <= 15; s++) {
    const { players: [p] } = coach(NEUTRAL, s, PHYSICAL);
    assert.equal(p.coachSet?.id, 'press_wall', `물리 리그 시드 ${s}: ${mv(p)}`);
    assert.ok(isPressWall(p.moves), mv(p));
    const { players: [q] } = coach(NEUTRAL, s, SPECIAL);
    assert.equal(q.coachSet?.id, 'assault_vest', `특수 리그 시드 ${s}: ${mv(q)}`);
    assert.equal(mv(q), '우드해머/드레인펀치/지진/스톤샤워', `특수 리그 시드 ${s}`);
  }
});

test('돌격조끼형: 페어리가 많으면 독찌르기, 트릭룸 팀이면 암해머를 넣는다', () => {
  for (let s = 1; s <= 8; s++) {
    const { players: [f] } = coach(NEUTRAL, s, FAIRY_SPECIAL);
    assert.equal(f.coachSet?.id, 'assault_vest', mv(f));
    assert.ok(f.moves.includes('독찌르기') && !f.moves.includes('스톤샤워'), `페어리 리그: ${mv(f)}`);
    const { players: [t] } = coach(TRICK_ROOM, s, env => { lockMime(env); SPECIAL(env); });
    assert.equal(t.coachSet?.id, 'assault_vest', mv(t));
    assert.ok(t.moves.includes('암해머') && t.moves.includes('우드해머'), `트릭룸 팀: ${mv(t)}`);
    assert.match(t.coachSet.why, /트릭룸/);
  }
});

test('상대 정보가 없으면 코치 성향(수비적 → 막이형, 공격적 → 돌격조끼형)으로 가른다', () => {
  const { save, players: [ch] } = setup(NEUTRAL, 3);
  const defensive = save.clubs.find(c => E.acxCoachCtx(c).a < 0);
  const aggressive = save.clubs.find(c => E.acxCoachCtx(c).a > 0);
  assert.ok(defensive && aggressive);
  save.clubs.filter(c => !c.players.includes(ch)).forEach(c => { c.players = []; });
  const L = E.LEARN.get(652), legal = new Set([...L.lv.map(x => x[0]), ...L.tm, ...(E.EGG.get(652) || [])]);
  const mates = save.clubs.find(c => c.players.includes(ch)).players;
  assert.equal(E.roleSetPlan(ch, mates, legal, { club: defensive }).set.id, 'press_wall');
  assert.equal(E.roleSetPlan(ch, mates, legal, { club: aggressive }).set.id, 'assault_vest');
});

test('바꿀 수 없는 돌격조끼를 들고 있으면 변화기 없는 돌격조끼형만 고른다', () => {
  const { players: [ch], club } = setup(NEUTRAL, 5);
  ch.item = '돌격조끼';
  E.coachClub(club, true, false);
  assert.equal(ch.coachSet?.id, 'assault_vest', mv(ch));
  assert.ok(ch.moves.every(n => E.MV[n].c !== 'x'), mv(ch));
});

test('수동 고정 기술은 역할 세트보다 우선한다', () => {
  const { players: [ch], club } = setup(NEUTRAL, 4);
  lock(ch, ['퀵가드', '광합성', '인파이트', '드래곤클로']);
  E.coachClub(club, true, true);
  assert.equal(mv(ch), '퀵가드/광합성/인파이트/드래곤클로');
  assert.equal(E.roleSetOf(ch), null);
});

test('상담은 세트에 맞는 도구를 배정하고 세트·방탄·니들가드를 설명한다', () => {
  const seen = new Set();
  for (let s = 1; s <= 6; s++) {
    for (const prep of [PHYSICAL, SPECIAL]) {
      const { save, club, players: [ch] } = setup(NEUTRAL, s);
      prep({ save, club });
      E.coachBrief(club, save.season);
      const set = E.roleSetOf(ch);
      assert.ok(set, `시드 ${s}: ${mv(ch)}`);
      const pref = E.roleSetItemPref(ch);
      assert.ok([pref.primary, pref.alt, pref.third].includes(ch.item), `${set.id} 도구 ${ch.item}`);
      if (set.id === 'assault_vest') assert.equal(ch.item, '돌격조끼');
      seen.add(set.id);
      const advice = (club.counselReport?.advice || []).join('\n');
      assert.ok(advice.includes('세트: ' + set.name), advice);
      assert.ok(advice.includes('방탄은'), advice);
      if (set.id === 'press_wall') assert.ok(advice.includes('니들가드는'), advice);
    }
  }
  assert.equal([...seen].sort().join(','), 'assault_vest,press_wall');
  assert.equal(E.roleSetItemPref({ dex: 652, moves: ['바디프레스', '철벽', '광합성', '니들가드'] }).primary, '먹다남은음식');
  assert.equal(E.roleSetItemPref({ dex: 652, moves: ['우드해머', '드레인펀치', '지진', '스톤샤워'] }).primary, '돌격조끼');
  assert.equal(E.roleSetItemPref({ dex: 652, moves: ['우드해머', '드레인펀치', '지진', '방어'] }), null, '변화기가 있으면 돌격조끼형이 아니다');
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
const ST = [218, 162, 177, 129, 130, 119], TY = ['풀', '격투'];
const CH_PRESS = player('ch', 652, '브리가론', ['바디프레스', '철벽', '광합성', '니들가드'], ST, TY, '방탄', '먹다남은음식');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const CHOMP = player('fa', 445, '한카리아스', ['드래곤클로', '스톤에지', '지진', '칼춤'], [183, 182, 115, 90, 105, 124], ['드래곤', '땅'], '까칠한피부');
const DNITE = player('fb', 149, '망나뇽', ['역린', '신속', '아이언헤드', '용의춤'], [166, 186, 115, 108, 120, 110], ['드래곤', '비행'], '멀티스케일');
const HIPPO = player('fh', 450, '하마돈', ['지진', '스톤에지', '깨물어부수기', '하품'], [215, 132, 138, 88, 92, 67], ['땅'], '모래날림');
const GYARA = player('fy', 130, '갸라도스', ['폭포오르기', '깨물어부수기', '용의춤', '아이언테일'], [170, 145, 99, 80, 120, 101], ['물', '비행'], '위협');
const URSA = player('fu', 901, '다투곰', ['몸통박치기', '지진', '칼춤', '방어'], [205, 160, 125, 75, 85, 70], ['노말', '땅'], '근성');
const KANGA = player('fk', 115, '캥카', ['이판사판태클', '깨물어부수기', '지진', '속이기'], [180, 115, 100, 60, 100, 110], ['노말'], '배짱');
const uses = (log, move) => log.filter(l => l.startsWith('브리가론의 ' + move + '!')).length;
const turns = log => log.join('\n').split(/— \d+턴 —/).slice(1);

test('전투 AI는 니들가드를 방어처럼 쓴다: 연속으로 시도하지 않고, 위협이 없으면 쓰지 않는다', () => {
  /* 0.67.160까지 니들가드는 일반 변화기(점수 +20)로 취급돼 20전 98회(다투곰·캥카전)처럼 남발됐고 절반 이상 연속 사용으로 실패했다. */
  let calm = 0, focused = 0;
  for (let s = 1; s <= 20; s++) {
    for (const [foes, isFocus] of [[[URSA, KANGA], false], [[CHOMP, DNITE], true]]) {
      const log = battle(s, [CH_PRESS, META], foes).log;
      const t = turns(log).map(x => x.includes('브리가론의 니들가드!'));
      t.forEach((v, i) => assert.ok(!(v && t[i + 1]), `시드 ${s}: ${i + 1}·${i + 2}턴 연속 니들가드`));
      if (isFocus) focused += uses(log, '니들가드'); else calm += uses(log, '니들가드');
    }
  }
  assert.ok(calm <= 5, `바디프레스로 바로 압박할 수 있는 상대에게 니들가드 ${calm}회`);
  assert.ok(focused >= 10, `집중 공격을 받는 상황의 니들가드 ${focused}회`);
});

test('철벽·바디프레스형 브리가론은 물리 상대에게 철벽을 쌓고 바디프레스로 반격한다', () => {
  let iron = 0, press = 0;
  for (let s = 1; s <= 20; s++) {
    const log = battle(s, [CH_PRESS, META], [HIPPO, GYARA]).log;
    const n = uses(log, '철벽');
    assert.ok(n <= 3, `시드 ${s}: 철벽 ${n}회 — 랭크를 끝없이 쌓는다`);
    iron += n; press += uses(log, '바디프레스');
  }
  assert.ok(iron >= 20, `20전 철벽 ${iron}회`);
  assert.ok(press > iron, `바디프레스 ${press}회 / 철벽 ${iron}회`);
});

test('방탄: 구슬·폭탄 기술은 막히고, 상대 AI는 방탄 브리가론에게 다른 기술을 고른다', () => {
  /* 0.67.197: 쓸 기술이 없을 때 대체 선택은 무효 공격기보다 해가 없는 변화기(방어)를 고르므로, 방탄 무효 확인용 세트는 구슬·폭탄 기술만 든다. */
  const bulletOnly = player('fg', 94, '팬텀', ['섀도볼', '오물폭탄', '기합구슬', '에너지볼'], [135, 85, 80, 182, 95, 162], ['고스트', '독'], '저주받은바디');
  const mixed = player('fg', 94, '팬텀', ['섀도볼', '오물폭탄', '화염방사', '방어'], [135, 85, 80, 182, 95, 162], ['고스트', '독'], '저주받은바디');
  let blocked = 0, wasted = 0, flame = 0;
  for (let s = 1; s <= 10; s++) {
    blocked += battle(s, [CH_PRESS, META], [bulletOnly, DNITE]).log.filter(l => l.startsWith('브리가론의 방탄!')).length;
    const log = battle(s, [CH_PRESS, META], [mixed, DNITE]).log;
    wasted += log.filter(l => l.startsWith('브리가론의 방탄!')).length;
    flame += log.filter(l => l.startsWith('팬텀의 화염방사!')).length;
  }
  assert.ok(blocked >= 10, `방탄 무효 ${blocked}회`);
  assert.equal(wasted, 0, '다른 공격기가 있으면 방탄에 막힐 기술을 쓰지 않는다');
  assert.ok(flame >= 5, `화염방사 ${flame}회`);
});
