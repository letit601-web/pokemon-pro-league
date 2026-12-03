import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.180: 오롱털(861) 더블 조정.
 * 종전 코치는 속이기/벽 하나/분풀이/안다리걸기·봉인 같은 어중간한 구성만 줬고, 유전기 막말내뱉기는 배울 수 없었다.
 * 이제 ① 빛의점토 벽깔이(리플렉터/빛의장막/소울크래시/거짓울음·도발) ② 벽+막말내뱉기 보조형 ③ 속이기·기습 변칙 공격형 중 하나를 고른다.
 * 전투 AI: 상대가 물리면 리플렉터·특수면 빛의장막부터, 거짓울음은 벽을 다 깐 뒤 아군 특수 공격의 KO 각이 생기는 상대에게,
 * 등장 첫 턴 속이기는 급하지 않은 변화기로 덮지 않는다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,fakeTearsValue,ITM,DEX,MV,LEARN,EGG,battle};'),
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


const lines = r => r.log.filter(l => !l.startsWith('🎙') && !l.startsWith('📊'));
const sq = (r, nm) => lines(r).map(l => (l.match(new RegExp('^' + nm + '의 (.+?)!$')) || [])[1]).filter(n => n && E.MV[n]);
const GST = [170, 140, 85, 115, 95, 80];
const GR = (moves, item) => player('gr', 861, '오롱털', moves, GST, ['악', '페어리'], '짓궂은마음', item);
const GENG = player('g3', 94, '팬텀', ['섀도볼', '오물폭탄', '방어', '10만볼트'], [135, 85, 80, 150, 95, 130], ['고스트', '독'], '저주받은바디');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const SNORF = player('f9', 143, '잠만보', ['누르기', '깨물어부수기', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const KANGA = player('f3', 115, '캥카', ['이판사판태클', '깨물어부수기', '방어', '지진'], [165, 120, 100, 60, 100, 110], ['노말'], '배짱');
const SCIZ = player('r3', 212, '핫삼', ['불릿펀치', '시저크로스', '방어', '칼춤'], [145, 150, 120, 75, 100, 85], ['벌레', '강철'], '테크니션');
const SALA = player('s3', 373, '보만다', ['용성군', '화염방사', '방어', '하이드로펌프'], [170, 135, 100, 130, 100, 120], ['드래곤', '비행'], '위협');
const GARD = player('gd', 282, '가디안', ['문포스', '사이코키네시스', '방어', '명상'], [143, 85, 85, 145, 135, 100], ['에스퍼', '페어리'], '트레이스');
const S1 = ['리플렉터', '빛의장막', '소울크래시', '거짓울음'], S2 = ['리플렉터', '빛의장막', '소울크래시', '막말내뱉기'], S3 = ['속이기', '소울크래시', '기습', '도발'];

test('오롱털은 유전기 막말내뱉기와 벽·거짓울음·도발·속이기·기습을 배울 수 있다', () => {
  const { players: [g] } = setup([861]);
  for (const n of ['리플렉터', '빛의장막', '소울크래시', '거짓울음', '도발', '막말내뱉기', '속이기', '기습']) assert.equal(E.moveAccessFor(g, n).ok, true, n);
});

test('코치: 벽깔이(빛의점토)·벽+막말내뱉기 세트가 나오고, 벽 전담 동료가 있으면 속이기·기습 공격형으로 바뀐다 — 특성은 짓궂은마음', () => {
  const c = {};
  for (const t of [[861, 445, 149, 376, 130, 94], [861, 282, 445, 376, 248, 94]]) for (let gen = 1; gen <= 9; gen++) for (let s = 1; s <= 2; s++) {
    const e = setup(t, s, 50, gen); E.coachBrief(e.club, e.save.season);
    const g = e.players[0], id = g.coachSet?.id, tag = `${gen}세대 시드 ${s}: ${mv(g)} ${g.item}`;
    c[id] = (c[id] || 0) + 1;
    assert.equal(g.ability, '짓궂은마음', tag);
    assert.ok(!g.moves.includes('봉인') && !g.moves.includes('분풀이'), tag);
    assert.ok(['screens_clay', 'screens_parting'].includes(id), tag);
    for (const n of ['리플렉터', '빛의장막', '소울크래시']) assert.ok(g.moves.includes(n), tag);
    assert.equal(g.item, '빛의점토', tag);
    if (id === 'screens_parting') assert.ok(g.moves.includes('막말내뱉기'), tag);
  }
  assert.ok(c.screens_clay >= 10 && c.screens_parting >= 3, JSON.stringify(c));
  for (let gen = 1; gen <= 3; gen++) for (let s = 1; s <= 2; s++) {
    const e = setup([861, 445, 149, 376, 130, 94], s, 50, gen);
    lock(e.players[3], ['리플렉터', '빛의장막', '코멧펀치', '방어']);
    E.coachBrief(e.club, e.save.season);
    const g = e.players[0], tag = `벽 동료 ${gen}세대 시드 ${s}: ${mv(g)} ${g.item}`;
    assert.equal(g.coachSet?.id, 'fakeout_offense', tag);
    for (const n of ['속이기', '소울크래시', '기습']) assert.ok(g.moves.includes(n), tag);
    assert.ok(!g.moves.includes('리플렉터'), tag);
  }
});

test('벽깔이 실전: 물리 상대에게는 리플렉터, 특수 상대에게는 빛의장막을 먼저 깐다 — 거짓울음은 벽보다 먼저 쓰지 않는다', () => {
  let phys = 0, spec = 0;
  for (let s = 1; s <= 6; s++) {
    const a = sq(battle(s, [GR(S1, '빛의점토'), GENG, META], [KANGA, SCIZ, SNORF]), '오롱털');
    if (a[0] === '리플렉터') phys++;
    const b = sq(battle(s, [GR(S1, '빛의점토'), GENG, META], [SALA, GARD, SNORF]), '오롱털');
    if (b[0] === '빛의장막') spec++;
    for (const q of [a, b]) { const ft = q.indexOf('거짓울음'); if (ft >= 0) assert.ok(q.slice(0, ft).includes('리플렉터') && q.slice(0, ft).includes('빛의장막'), `시드 ${s}: ${q.join(',')}`); }
  }
  assert.ok(phys >= 4, `리플렉터 선행 ${phys}/6`);
  assert.ok(spec >= 5, `빛의장막 선행 ${spec}/6`);
});

test('벽+막말내뱉기 실전: 벽을 깐 뒤 막말내뱉기로 능력을 내리며 교체한다', () => {
  let pivot = 0;
  for (let s = 1; s <= 8; s++) {
    const r = battle(s, [GR(S2, '빛의점토'), GENG, META, SNORF], [KANGA, SNORF, GENG]);
    const q = sq(r, '오롱털'), pi = q.indexOf('막말내뱉기');
    if (pi > 0 && q.slice(0, pi).some(n => n === '리플렉터' || n === '빛의장막') && lines(r).some(l => l.startsWith('오롱털은 막말내뱉기 후 물러났다!'))) pivot++;
  }
  assert.ok(pivot >= 6, `벽 후 막말내뱉기 교체 ${pivot}/8`);
});

test('속이기·기습형 실전: 등장 첫 턴에는 도발보다 속이기를 쓴다', () => {
  let fo = 0;
  for (let s = 1; s <= 6; s++) if (sq(battle(s, [GR(S3, '자뭉열매'), META, GENG], [KANGA, GARD, SNORF]), '오롱털')[0] === '속이기') fo++;
  assert.ok(fo >= 5, `첫 턴 속이기 ${fo}/6`);
});

test('거짓울음 가치: 벽이 아직이면 쓰지 않고, 벽을 다 깔면 아군 특수 공격이 KO 각을 얻는 상대를 고른다', () => {
  const u = { ...GR(S1, '빛의점토'), st: {}, s: 0, pp: {} }, ally = { ...GENG, st: {}, s: 0, pp: {} };
  const foes = [{ ...SNORF, st: {}, s: 1, pp: {} }, { ...META, st: {}, s: 1, pp: {}, ability: '클리어바디' }];
  assert.equal(E.fakeTearsValue(u, ally, foes, { turn: 1, side: [{}, {}], teams: [[], []] }), null);
  const v = E.fakeTearsValue(u, ally, foes, { turn: 2, side: [{ rf: 5, ls: 5 }, {}], teams: [[], []] });
  assert.ok(v && v.target.id === 'f9', JSON.stringify(v && v.target && v.target.name));
});
