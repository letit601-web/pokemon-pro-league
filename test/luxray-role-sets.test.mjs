import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.164: 역할 세트(ROLE_SETS) — 렌트라(405) 더블 실전 세트.
 * 종전 코치는 30세트 모두 특수기 볼트체인지에 빛의장막·도우미·사이코팽을 넣어 물리 자속기(와일드볼트)가 0회였다.
 * 이제 ① 위협 서포터형(와일드볼트·바크아웃·견제기·방어/개척하기, 자뭉열매/돌격조끼, 위협)
 *     ② 근성 물리 어태커형(객기·와일드볼트·견제기·방어, 화염구슬, 근성) 중 팀·리그에 맞는 쪽을 고른다.
 * 함께 고친 전투 규칙: 화염구슬 등 상태이상 구슬은 턴 종료에 발동(종전: 첫 행동 전), 근성 객기의 화상 2중 보정 제거,
 * 공격·특공 하락 부가효과는 그 능력치로 싸우는 상대에게 더 높은 가치. AI는 근성+구슬이면 첫 턴 방어로 구슬을 발동한다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetContext,acxCoachCtx,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,moveUtility,offenseDropWeight,orbProtectTurn,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle};'),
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
const DEFAULT = [405, 445, 149, 376, 130, 94];
const TRICK = [405, 282, 248, 642, 700, 598];
const FERRO = [598, ['풀', '강철'], ['파워휩', '아이언헤드', '방어', '씨뿌리기']];
const GARCH = [445, ['드래곤', '땅'], ['드래곤클로', '지진', '칼춤', '방어']];
const TTAR = [248, ['바위', '악'], ['스톤에지', '깨물어부수기', '방어', '지진']];
const GENG = [94, ['고스트', '독'], ['섀도볼', '오물폭탄', '방어', '명상']];
const four = x => [x, x, x, x];

test('렌트라는 두 세트의 기술을 모두 합법적으로 배우고, 특성 후보에 위협·근성이 있다', () => {
  const L = E.LEARN.get(405);
  const all = new Set([...L.lv.map(x => x[0]), ...L.tm, ...(E.EGG.get(405) || [])]);
  for (const n of ['와일드볼트', '바크아웃', '얼음엄니', '깨물어부수기', '방어', '개척하기', '객기', '엄청난힘']) assert.ok(all.has(n), `렌트라가 ${n}를 배우지 못한다`);
  /* 본가 샘플의 고민씨는 렌트라 기술표(9세대)에 없다 — 세트가 고민씨를 넣지 않아야 한다. */
  assert.ok(!all.has('고민씨'));
  assert.equal(E.ROLE_SETS[405].map(s => s.id).join(','), 'intimidate_support,guts_orb');
  assert.equal(E.MV['객기'].p, 70);
});

test('기본 리그에서 렌트라는 위협 서포터형(와일드볼트·바크아웃·견제기·방어)을 받고 특수기를 넣지 않는다', () => {
  for (let s = 1; s <= 12; s++) {
    const { save, club, players: [lx] } = setup(DEFAULT, s);
    E.coachBrief(club, save.season);
    assert.equal(lx.coachSet?.id, 'intimidate_support', `시드 ${s}: ${mv(lx)}`);
    for (const n of ['와일드볼트', '바크아웃', '방어']) assert.ok(lx.moves.includes(n), `시드 ${s}: ${mv(lx)}`);
    assert.ok(['얼음엄니', '깨물어부수기'].includes(lx.moves[2]), mv(lx));
    for (const n of ['볼트체인지', '빛의장막', '사이코팽', '도우미']) assert.ok(!lx.moves.includes(n), `시드 ${s}: ${mv(lx)}`);
    assert.equal(lx.ability, '위협', `시드 ${s}`);
    assert.ok(['자뭉열매', '오랭열매'].includes(lx.item), `시드 ${s}: 도구 ${lx.item}`);
  }
});

test('트릭룸 팀에서는 근성 물리 어태커형(객기·와일드볼트·견제기·방어 + 화염구슬 + 근성)을 받는다', () => {
  for (let s = 1; s <= 12; s++) {
    const { save, club, players: [lx] } = setup(TRICK, s);
    E.coachBrief(club, save.season);
    assert.equal(lx.coachSet?.id, 'guts_orb', `시드 ${s}: ${mv(lx)}`);
    assert.equal(lx.moves.slice(0, 2).join('/') + '/' + lx.moves[3], '객기/와일드볼트/방어', mv(lx));
    assert.equal(lx.ability, '근성', `시드 ${s}`);
    assert.equal(lx.item, '화염구슬', `시드 ${s}`);
    assert.match(lx.coachSet.why, /트릭룸/);
  }
});

test('견제기는 리그 상대에 맞춘다 — 위협형: 땅·드래곤 → 얼음엄니, 고스트 → 깨물어부수기 / 근성형: 바위·강철 → 엄청난힘', () => {
  const cases = [
    [DEFAULT, GARCH, '얼음엄니'], [DEFAULT, GENG, '깨물어부수기'],
    [TRICK, TTAR, '엄청난힘'], [TRICK, FERRO, '엄청난힘'], [TRICK, GARCH, '얼음엄니'], [TRICK, GENG, '깨물어부수기'],
  ];
  for (const [team, foe, want] of cases) {
    for (let s = 1; s <= 3; s++) {
      const { players: [lx] } = coach(team, s, four(foe));
      assert.equal(lx.moves[2], want, `${team === TRICK ? '근성형' : '위협형'} · 상대 ${foe[0]} · 시드 ${s}: ${mv(lx)}`);
    }
  }
});

test('돌격조끼를 고정으로 들면 변화기 없이 위협형을 짜고 방어 대신 개척하기를 넣는다', () => {
  for (let s = 1; s <= 4; s++) {
    const { club, players: [lx] } = setup(DEFAULT, s);
    lx.item = '돌격조끼';
    E.coachClub(club, true, false);
    assert.equal(lx.coachSet?.id, 'intimidate_support', mv(lx));
    assert.ok(lx.moves.includes('개척하기') && !lx.moves.includes('방어'), mv(lx));
    assert.ok(lx.moves.every(n => E.MV[n].c !== 'x'), mv(lx));
    assert.equal(E.roleSetItemPref(lx).primary, '돌격조끼');
  }
});

test('수동 고정 기술은 역할 세트보다 우선한다', () => {
  const { players: [lx], club } = setup(DEFAULT, 4);
  lock(lx, ['도우미', '볼트체인지', '엄청난힘', '치근거리기']);
  E.coachClub(club, true, true);
  assert.equal(mv(lx), '도우미/볼트체인지/엄청난힘/치근거리기');
  assert.equal(E.roleSetOf(lx), null);
});

test('상담은 세트와 위협·바크아웃 / 화염구슬·근성·객기를 설명한다', () => {
  {
    const { save, club } = setup(DEFAULT, 2);
    E.coachBrief(club, save.season);
    const advice = (club.counselReport?.advice || []).join('\n');
    for (const k of ['세트: 위협 서포터형', '위협은', '바크아웃은', '와일드볼트는']) assert.ok(advice.includes(k), `${k}\n${advice}`);
  }
  {
    const { save, club } = setup(TRICK, 2);
    E.coachBrief(club, save.season);
    const advice = (club.counselReport?.advice || []).join('\n');
    for (const k of ['세트: 근성 물리 어태커형', '화염구슬은', '첫 턴에 방어', '근성은', '객기는']) assert.ok(advice.includes(k), `${k}\n${advice}`);
  }
});

/* ---------- 전투 규칙 ---------- */
function rawEnv(units) {
  const env = { turn: 2, teams: units,
    side: [{ tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }, { tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }],
    hazards: [{ rock: false, spikes: 0, toxic: 0, web: false }, { rock: false, spikes: 0, toxic: 0, web: false }],
    tr: 0, terrain: null, terrainTurns: 0, weatherTurns: 0, tacticHistory: [], future: [], _aiMemory: new Map() };
  E.setWeather('clear'); E.setBattleEnv(env); E.PPX.battleStart(env);
  return env;
}
const unit = (p, s, extra = {}) => ({ ...p, s, stats: { ...p.stats }, type: [...p.type], moves: [...p.moves],
  hpNow: p.stats.hp, pp: {}, st: {}, fresh: true, ail: null, ailT: 0, entered: true, prot: false, prot2: false, ...extra });
const LST = [155, 172, 99, 103, 99, 90];

test('객기: 상태이상이면 위력 140, 화상의 공격 반감은 무시 — 근성 화상은 정확히 3배(종전 6배)', () => {
  const wall = player('w', 143, '잠만보', ['몸통박치기'], [400, 100, 150, 60, 110, 30], ['노말'], '면역');
  const dmg = (ability, ail) => {
    const u = unit(player('u', 405, '렌트라', ['객기'], LST, ['전기'], ability), 0, { ail });
    const d = unit(wall, 1);
    const env = rawEnv([[u], [d]]);
    try { return E.calcDmg(u, E.MV['객기'], d, 1, env, false, 1).v; } finally { E.setBattleEnv(null); }
  };
  const base = dmg('위협', null);
  const gutsBurn = dmg('근성', 'brn'), plainBurn = dmg('위협', 'brn'), gutsPar = dmg('근성', 'par');
  assert.ok(Math.abs(gutsBurn / base - 3) < .15, `근성 화상 ${gutsBurn} / 평소 ${base}`);
  assert.ok(Math.abs(gutsPar / base - 3) < .15, `근성 마비 ${gutsPar} / 평소 ${base}`);
  assert.ok(Math.abs(plainBurn / base - 2) < .12, `화상(근성 없음) ${plainBurn} / 평소 ${base}`);
});

test('공격·특공 하락 부가효과는 그 능력치로 싸우는 상대에게 더 가치가 있다(바크아웃)', () => {
  const spec = player('sp', 94, '팬텀', ['섀도볼', '오물폭탄', '기합구슬', '방어'], [135, 85, 80, 182, 95, 162], ['고스트', '독'], '저주받은바디');
  const phys = player('ph', 68, '괴력몬', ['인파이트', '스톤에지', '지진', '방어'], [197, 182, 100, 85, 105, 75], ['격투'], '노가드');
  const u = unit(player('u', 405, '렌트라', ['바크아웃'], LST, ['전기'], '위협'), 0);
  const a = unit(spec, 1), b = unit(phys, 1);
  const env = rawEnv([[u], [a, b]]);
  try {
    const vs = E.moveUtility(u, E.MV['바크아웃'], [a], env), vp = E.moveUtility(u, E.MV['바크아웃'], [b], env);
    assert.ok(vs >= vp + 12, `특수 상대 ${vs} · 물리 상대 ${vp}`);
    a.st = { spa: -2 };
    assert.ok(E.moveUtility(u, E.MV['바크아웃'], [a], env) < vs, '이미 2랭크 내려간 상대는 가치가 줄어든다');
  } finally { E.setBattleEnv(null); }
  assert.equal(E.offenseDropWeight(phys, 'spe'), 0);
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

const LX_GUTS = player('lx', 405, '렌트라', ['객기', '와일드볼트', '얼음엄니', '방어'], LST, ['전기'], '근성', '화염구슬');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const SNOR = player('sn', 143, '잠만보', ['누르기', '깨물어부수기', '하품', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const KANGA = player('fk', 115, '캥카', ['이판사판태클', '인파이트', '방어', '깨물어부수기'], [180, 145, 100, 60, 100, 110], ['노말'], '배짱');
const TTARF = player('tt', 248, '마기라스', ['스톤에지', '깨물어부수기', '방어', '지진'], [175, 154, 130, 115, 120, 81], ['바위', '악'], '모래날림');
const BLISSEY = player('fbl', 242, '해피너스', ['알낳기', '맹독', '방어', '지구던지기'], [330, 30, 30, 95, 155, 75], ['노말'], '자연회복');

test('화염구슬은 첫 행동 전이 아니라 턴 종료에 발동한다', () => {
  for (let s = 1; s <= 6; s++) {
    const log = battle(s, [LX_GUTS, META, SNOR], [KANGA, BLISSEY, TTARF]).log;
    const t1 = log.slice(0, log.findIndex(l => l.includes('— 2턴 —')));
    const burn = t1.findIndex(l => l.includes('렌트라는 화상 상태가 되었다'));
    const act = t1.findIndex(l => l.startsWith('렌트라의 '));
    assert.ok(burn > act && act > 0, `시드 ${s}:\n${t1.join('\n')}`);
    assert.ok(!t1.some(l => l.includes('렌트라는 화상 데미지')), '발동한 턴에는 화상 피해를 받지 않는다');
  }
});

test('근성 + 화염구슬 렌트라는 첫 턴에 방어로 구슬을 발동하고 이후 객기로 공격한다', () => {
  let prot = 0, facade = 0;
  for (let s = 1; s <= 12; s++) {
    const log = battle(s, [LX_GUTS, META, SNOR], [KANGA, BLISSEY, TTARF]).log;
    const t1 = log.slice(0, log.findIndex(l => l.includes('— 2턴 —')));
    if (t1.some(l => l.startsWith('렌트라의 방어!'))) prot++;
    facade += log.filter(l => l.startsWith('렌트라의 객기!')).length;
  }
  assert.ok(prot >= 11, `첫 턴 방어 ${prot}/12`);
  assert.ok(facade >= 12, `객기 ${facade}회`);
  /* 이번 턴 확정 KO가 있으면 방어 대신 공격, 구슬이 없거나 이미 상태이상이면 해당 없음 */
  const u = { ...LX_GUTS, s: 0, fresh: true, ail: null, type: ['전기'] };
  assert.equal(E.orbProtectTurn(u, { mroom: 0 }, { m: E.MV['와일드볼트'], t: { hpNow: 50 }, v: 120 }), false);
  assert.equal(E.orbProtectTurn({ ...u, item: null }, {}, null), false);
  assert.equal(E.orbProtectTurn({ ...u, ail: 'brn' }, {}, null), false);
  assert.equal(E.orbProtectTurn({ ...u, fresh: false }, {}, null), false);
});
