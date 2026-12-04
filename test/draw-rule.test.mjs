import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.198: 무승부 규칙.
 * 양 팀이 동시에 전멸하거나 턴 제한(리그 40턴)까지 승부가 나지 않으면 무승부, 리그 승점은 승 3 · 무 1 · 패 0.
 * 올스타전처럼 승자가 꼭 필요한 경기(noDraw)는 종전 판정을 유지한다. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetContext,acxCoachCtx,fakeOutThreat,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle,learnsetForDex,moveOwners,exclusiveMoves,runNextLeagueRound,initLeagueProgress,getState(){return state}};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

function player(id, dex, name, moves, stats, types, ability, item) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], learned: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41, hpNow: stats[0], inj: 0, items: [],
    ...(item ? { item } : {}),
  };
}
function battle(seedValue, homePlayers, awayPlayers, opts = {}) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = !!opts.full;
  if (opts.noDraw) home.noDraw = true;
  home.counsel = away.counsel = 0;
  home.players = homePlayers.map((p, i) => ({ ...p, idx: i }));
  away.players = awayPlayers.map((p, i) => ({ ...p, idx: i }));
  return E.battle(home, away);
}
const SN = [155, 182, 80, 60, 100, 172];
const wall = (i, types = ['노말']) => player('w' + i, 143, '벽' + i, ['몸통박치기'], [260, 60, 160, 60, 160, 40], types, '두꺼운지방');


const ghost = id => player(id, 94, '팬텀' + id, ['핥기', '섀도볼', '섀도크루', '섀도펀치'], [130, 65, 60, 130, 75, 110], ['고스트', '독'], '저주받은바디');
const normal = id => player(id, 143, '잠만보' + id, ['몸통박치기', '누르기', '전광석화', '베어가르기'], [220, 110, 65, 65, 110, 30], ['노말'], '두꺼운지방');
const kamikaze = () => player('bm', 18, '피죤투', ['이판사판태클'], [1, 140, 150, 60, 85, 200], ['노말', '비행'], '날카로운눈');
const caterpie = () => player('wk', 10, '캐터피', ['실뿜기'], [1, 30, 35, 20, 20, 45], ['벌레'], '인분');

test('40턴 안에 승부가 나지 않으면 무승부', () => {
  const r = battle(5, [ghost('a'), ghost('b')], [normal('c'), normal('d')]);
  assert.equal(r.winnerId, null);
  assert.equal(r.draw, true);
  assert.equal(r.winner, '무승부');
  assert.equal(r.log.at(-1), '⏱️ 40턴 안에 승부가 나지 않아 무승부');
  assert.ok(r.log.includes('— 40턴 —') && !r.log.includes('— 41턴 —'));
  assert.ok(r.stats.every(x => !x.win));
});

test('양 팀이 동시에 전멸하면 무승부, 승자가 필요한 경기(올스타전)는 마지막에 쓰러진 쪽이 승리', () => {
  const r = battle(7, [kamikaze()], [caterpie()]);
  assert.ok(r.log.includes('피죤투 전투불능!') && r.log.includes('캐터피 전투불능!'));
  assert.equal(r.winnerId, null);
  assert.equal(r.draw, true);
  assert.equal(r.log.at(-1), '⚖️ 양 팀 동시 전투불능 — 무승부');
  const r2 = battle(7, [kamikaze()], [caterpie()], { noDraw: true });
  assert.ok(r2.winnerId);
  assert.equal(r2.draw, false);
  assert.match(r2.log.at(-1), /마지막에 쓰러진 쪽\(.+\)이 승리/);
});

test('리그 승점: 승 3 · 무 1 · 패 0, 무승부는 순위표 무 칸에 기록', async () => {
  seed = 4242;
  const save = E.starterState();
  E.setState(save);
  save.leagueProgress = null;
  save.weather = { id: 'clear', name: '평범한 날씨' };
  const pr = E.initLeagueProgress();
  const [aid, bid] = pr.rounds[0][0];
  const A = save.clubs.find(c => c.id === aid), B = save.clubs.find(c => c.id === bid);
  /* 서로 공격이 통하지 않는 두 팀(고스트 기술만 쓰는 고스트 / 노말 기술만 쓰는 노말) → 40턴 무승부 */
  const prep = p => ({ ...p, career: [], apps: 0, wins: 0, kos: 0, damage: 0, mvps: 0, clubId: undefined });
  A.players = [ghost('a1'), ghost('a2'), ghost('a3'), ghost('a4')].map(prep);
  B.players = [normal('b1'), normal('b2'), normal('b3'), normal('b4')].map(prep);
  A.counsel = B.counsel = 0;
  await E.runNextLeagueRound(true);
  const st = E.getState().leagueProgress;
  const m = st.matches.find(x => x.clubA === aid && x.clubB === bid);
  assert.ok(m, '경기 기록');
  assert.equal(m.draw, true, m.log.slice(0, 30).join('\n'));
  assert.equal(m.winnerId, null);
  const ta = st.standings.find(t => t.id === aid), tb = st.standings.find(t => t.id === bid);
  assert.deepEqual([ta.w, ta.d, ta.l, ta.pts], [0, 1, 0, 1]);
  assert.deepEqual([tb.w, tb.d, tb.l, tb.pts], [0, 1, 0, 1]);
  for (const t of st.standings) assert.equal(t.pts, 3 * t.w + (t.d || 0), t.name);
});
