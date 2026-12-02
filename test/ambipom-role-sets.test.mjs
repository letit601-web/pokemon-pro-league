import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.162: 역할 세트(ROLE_SETS) — 겟핸보숭(424) 더블 실전 세트.
 * 종전 코치는 30세트 모두 퀵가드를 넣고 노말 자속 공격기 없이 속이기·유턴·안다리걸기만 들게 했다(더블어택 0회).
 * 이제 테크니션 선봉 견제형 — 속이기 / 더블어택 / 유턴 / 견제기(탁쳐서떨구기·안다리걸기·냉동펀치·불꽃펀치 중
 * 리그 상대와 팀 약점에 맞춰 1개) + 생명의구슬·기합의띠, 특성 테크니션 — 을 고른다.
 * 전투 AI: 속이기는 가장 위험한 상대(트릭룸·랭크업·큰 피해)를 노리고, 재등장하면 다시 쓰며,
 * 쓰러질 위기에는 안전한 동료가 있을 때만 유턴으로 물러난다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetContext,acxCoachCtx,fakeOutThreat,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle};'),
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
/* 리그의 다른 구단 선수를 지정한 종·타입·기술로 채운다(상대 분석 입력 고정). */
function setLeague(save, club, specs) {
  save.clubs.filter(c => c !== club).forEach((c, ci) => {
    c.players = specs.map(([dex, types, moves], i) => player(`foe-${ci}-${i}`, dex, '상대' + i, moves, [150, 120, 100, 120, 110, 90], types, '트레이스'));
  });
}
function coach(ids, seedValue, specs) {
  const env = setup(ids, seedValue);
  if (specs) setLeague(env.save, env.club, specs);
  E.coachClub(env.club, true, true);
  return env;
}
const mv = p => p.moves.join('/');
const DEFAULT = [424, 445, 149, 376, 130, 94];
const FERRO = [598, ['풀', '강철'], ['파워휩', '아이언헤드', '방어', '씨뿌리기']];
const GARCH = [445, ['드래곤', '땅'], ['드래곤클로', '지진', '칼춤', '방어']];
const TTAR = [248, ['바위', '악'], ['스톤에지', '깨물어부수기', '방어', '지진']];
const GENG = [94, ['고스트', '독'], ['섀도볼', '오물폭탄', '방어', '명상']];
const CORE = ['속이기', '더블어택', '유턴'];

test('겟핸보숭은 실전 세트 기술을 모두 합법적으로 배우고, 특성 후보에 테크니션이 있다', () => {
  const L = E.LEARN.get(424);
  const all = new Set([...L.lv.map(x => x[0]), ...L.tm, ...(E.EGG.get(424) || [])]);
  for (const n of [...CORE, '냉동펀치', '불꽃펀치', '안다리걸기', '탁쳐서떨구기']) assert.ok(all.has(n), `겟핸보숭이 ${n}를 배우지 못한다`);
  assert.equal(E.ROLE_SETS[424].map(s => s.id).join(','), 'technician_lead');
  assert.equal(E.MV['더블어택'].p, 35);
});

test('기본 리그에서 겟핸보숭은 속이기·더블어택·유턴 + 견제기를 받고, 특성은 테크니션이다', () => {
  for (let s = 1; s <= 20; s++) {
    const { save, club, players: [am] } = setup(DEFAULT, s);
    E.coachBrief(club, save.season);
    assert.equal(am.coachSet?.id, 'technician_lead', `시드 ${s}: ${mv(am)}`);
    assert.equal(mv(am), '속이기/더블어택/유턴/탁쳐서떨구기', `시드 ${s}`);
    assert.ok(!am.moves.includes('퀵가드'), mv(am));
    assert.equal(am.ability, '테크니션', `시드 ${s}`);
    assert.ok(['생명의구슬', '기합의띠', '실크스카프'].includes(am.item), `시드 ${s}: 도구 ${am.item}`);
  }
});

test('견제기는 리그 상대에 맞춘다: 고스트 → 탁쳐서떨구기, 무거운 마기라스 → 안다리걸기, 한카리아스 → 냉동펀치, 너트령 → 불꽃펀치', () => {
  for (const [specs, want] of [[[GENG, GENG, GENG, GENG], '탁쳐서떨구기'], [[TTAR, TTAR, TTAR, TTAR], '안다리걸기'],
    [[GARCH, GARCH, GARCH, GARCH], '냉동펀치'], [[FERRO, FERRO, FERRO, FERRO], '불꽃펀치']]) {
    for (let s = 1; s <= 4; s++) {
      const { players: [am] } = coach(DEFAULT, s, specs);
      assert.equal(mv(am), [...CORE, want].join('/'), `${specs[0][0]} 리그 시드 ${s}`);
    }
  }
});

test('견제기는 팀 약점을 메운다: 같은 리그라도 불꽃 팀은 냉동펀치, 얼음·페어리 팀은 불꽃펀치', () => {
  const mixed = [FERRO, GARCH, FERRO, GARCH];
  for (let s = 1; s <= 5; s++) {
    const fire = coach([424, 6, 257, 59, 136, 38], s, mixed).players[0];
    assert.ok(fire.moves.includes('냉동펀치'), `불꽃 팀: ${mv(fire)}`);
    assert.match(fire.coachSet.why, /드래곤/);
    const ice = coach([424, 131, 282, 700, 478, 471], s, mixed).players[0];
    assert.ok(ice.moves.includes('불꽃펀치'), `얼음·페어리 팀: ${mv(ice)}`);
    assert.match(ice.coachSet.why, /강철/);
  }
});

test('수동 고정 기술(스킬링크 마구할퀴기 세트)은 역할 세트보다 우선한다', () => {
  const { players: [am], club } = setup(DEFAULT, 4);
  lock(am, ['속이기', '방어', '마구할퀴기', '안다리걸기']);
  E.coachClub(club, true, true);
  assert.equal(mv(am), '속이기/방어/마구할퀴기/안다리걸기');
  assert.equal(E.roleSetOf(am), null);
});

test('상담은 세트·속이기·더블어택·유턴·테크니션을 설명하고 세트 도구를 준다', () => {
  for (let s = 1; s <= 5; s++) {
    const { save, club, players: [am] } = setup(DEFAULT, s);
    E.coachBrief(club, save.season);
    const advice = (club.counselReport?.advice || []).join('\n');
    for (const k of ['세트: 테크니션 선봉 견제형', '속이기는', '더블어택은', '유턴은', '테크니션은']) assert.ok(advice.includes(k), `${k}\n${advice}`);
    const pref = E.roleSetItemPref(am);
    assert.equal(pref.primary, '생명의구슬');
    assert.ok([pref.primary, pref.alt, pref.third].includes(am.item), am.item);
  }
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
const AST = [205, 155, 121, 115, 121, 170];
const AMB = player('am', 424, '겟핸보숭', ['속이기', '더블어택', '유턴', '탁쳐서떨구기'], AST, ['노말'], '테크니션', '생명의구슬');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const BENCH = player('bn', 445, '한카리아스', ['드래곤클로', '스톤에지', '지진', '방어'], [183, 182, 115, 90, 105, 124], ['드래곤', '땅'], '까칠한피부');
const CHOMP = player('fa', 445, '한카리아스', ['드래곤클로', '스톤에지', '지진', '칼춤'], [183, 182, 115, 90, 105, 124], ['드래곤', '땅'], '까칠한피부');
const DNITE = player('fb', 149, '망나뇽', ['역린', '신속', '아이언헤드', '용의춤'], [166, 186, 115, 108, 120, 110], ['드래곤', '비행'], '멀티스케일');
const GARDE = player('fc', 282, '가디안', ['문포스', '사이코키네시스', '트릭룸', '방어'], [143, 85, 85, 177, 135, 100], ['에스퍼', '페어리'], '트레이스');
const BLISSEY = player('fbl', 242, '해피너스', ['알낳기', '맹독', '방어', '지구던지기'], [330, 30, 30, 95, 155, 75], ['노말'], '자연회복');
const uses = (log, move, who = '겟핸보숭') => log.filter(l => l.startsWith(who + '의 ' + move + '!')).length;
/* 첫 속이기가 누구에게 맞았는지(막혔는지) */
function fakeOutTarget(log, names) {
  const i = log.findIndex(l => l.startsWith('겟핸보숭의 속이기!'));
  if (i < 0) return null;
  const next = log[i + 1] || '';
  return names.find(n => next.startsWith(n + '에게') || (next.startsWith(n) && next.includes('공격을 막아냈다'))) || null;
}

test('속이기는 등장 첫 턴에 쓰고, 피해량보다 위험한 상대(용의춤 망나뇽·트릭룸 가디안)를 노린다', () => {
  /* 0.67.161까지는 피해량이 큰 쪽을 골라 해피너스(방어 30)에게 속이기를 쓰고 망나뇽의 용의춤을 허용했다. */
  const seen = { dd: 0, tr: 0 };
  for (let s = 1; s <= 15; s++) {
    for (const foes of [[BLISSEY, DNITE], [DNITE, BLISSEY]]) {
      const log = battle(s, [AMB, META, BENCH], foes).log;
      assert.ok((log.join('\n').split(/— 2턴 —/)[0]).includes('겟핸보숭의 속이기!'), `시드 ${s}: 1턴 속이기가 없다`);
      if (fakeOutTarget(log, ['망나뇽', '해피너스']) === '망나뇽') seen.dd++;
    }
    for (const foes of [[GARDE, CHOMP], [CHOMP, GARDE]]) {
      if (fakeOutTarget(battle(s, [AMB, META, BENCH], foes).log, ['가디안', '한카리아스']) === '가디안') seen.tr++;
    }
  }
  assert.ok(seen.dd >= 27, `망나뇽 속이기 ${seen.dd}/30`);
  assert.ok(seen.tr >= 27, `트릭룸 가디안 속이기 ${seen.tr}/30`);
  const x = { s: 0, hpNow: 205, stats: { hp: 205 } };
  assert.ok(E.fakeOutThreat({ ...GARDE, s: 1, hpNow: 143, pp: {} }, x, { teams: [[x], []], side: [{}, {}], tr: 0 }) >= 1, '트릭룸 미발동 상대는 위협도 가산');
});

test('교체로 다시 나온 겟핸보숭은 속이기를 다시 쓸 수 있다', () => {
  /* 종전에는 "등장 후 첫 행동" 표시(fresh)가 전투 시작 때만 켜져 있어 재등장 속이기가 불가능했다. */
  const A1 = player('a1', 424, '보숭A', ['속이기', '유턴'], AST, ['노말'], '테크니션');
  const A2 = player('a2', 424, '보숭B', ['속이기', '유턴'], [205, 155, 121, 115, 121, 165], ['노말'], '테크니션');
  const SUP = player('sp', 113, '럭키', ['도우미', '방어'], [300, 20, 60, 40, 150, 50], ['노말'], '자연회복');
  const wall = n => player('w' + n, 242, '해피너스' + n, ['알낳기', '방어', '지구던지기', '맹독'], [330, 30, 190, 95, 155, 75], ['노말'], '자연회복');
  let again = 0;
  for (let s = 1; s <= 8; s++) {
    const log = battle(s, [A1, SUP, A2], [wall(1), wall(2)]).log;
    if (uses(log, '속이기', '보숭A') >= 2) again++;
  }
  assert.ok(again >= 6, `재등장 속이기 ${again}/8`);
});

test('쓰러질 위기에는 공격을 받아줄 동료가 있을 때만 유턴으로 물러난다', () => {
  const MACH = player('fm', 68, '괴력몬', ['인파이트', '크로스촙', '방어', '벌크업'], [197, 182, 100, 85, 105, 75], ['격투'], '노가드');
  const TAUROS = player('ft', 128, '켄타로스', ['이판사판태클', '인파이트', '방어', '칼춤'], [180, 152, 115, 60, 90, 162], ['노말'], '위협');
  const KANGA = player('fk', 115, '캥카', ['이판사판태클', '인파이트', '방어', '속이기'], [180, 145, 100, 60, 100, 110], ['노말'], '배짱');
  const GENGAR = player('gb', 94, '팬텀', ['섀도볼', '오물폭탄', '방어', '기합구슬'], [135, 85, 80, 182, 95, 162], ['고스트', '독'], '저주받은바디');
  let safe = 0, unsafe = 0, wins = 0;
  for (let s = 1; s <= 12; s++) {
    /* 격투·노말 상대 앞에서는 둘 다 무효인 팬텀이 받아준다 */
    const r = battle(s, [AMB, META, GENGAR], [MACH, TAUROS, KANGA]);
    safe += uses(r.log, '유턴');
    if (r.winner === r.clubA) wins++;
    /* 드래곤 상대 앞에 드래곤 약점 한카리아스를 내보내는 유턴은 하지 않는다 */
    unsafe += uses(battle(s, [AMB, META, BENCH], [CHOMP, DNITE, GARDE]).log, '유턴');
  }
  assert.ok(safe >= 8, `안전한 유턴 ${safe}회`);
  assert.equal(unsafe, 0, `약점 동료를 내보내는 유턴 ${unsafe}회`);
});

test('테크니션 더블어택은 2회 연속 공격한다', () => {
  const log = battle(3, [AMB, META, BENCH], [GARDE, CHOMP]).log;
  assert.ok(log.some(l => l.includes('(2회 연속 공격)')), log.filter(l => l.includes('겟핸보숭')).join('\n'));
});
