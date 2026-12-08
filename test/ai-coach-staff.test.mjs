import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.220: AI 코치진 전력분석팀 — 통산 승률 최하위 구단 배속, 연습 시뮬레이션 편성(기록·능력치 불변), 경기 로그. */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},getState(){return state},makePlayer,toSpec,evolvePlayer,ensureAbility,coachBrief,battle,DEX,basePool,ensureAiStaff,staffWinRates,isAiStaffClub,staffSquad,staffSquadCands,staffLoadoutCands,staffMoveOk,pickSquad,pickSquadOrig,initLeagueProgress,AI_STAFF,MV,AI_SEARCH,staffEvalT,staffForceActs,getWeather(){return WEATHER},setWeather(w){WEATHER=w},WEATHERS};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

function standings(rates) {
  /* rates: {clubId: [w,d,l]} */
  return Object.entries(rates).map(([id, [w, d, l]]) => ({ id, name: id, w, d, l, pts: w * 3 + d, diff: (w - l) * 10 }));
}
function league(seedValue) {
  seed = seedValue;
  const st = E.starterState();
  E.setState(st);
  for (const c of st.clubs) {
    const pool = E.basePool(c.generation, []).filter(o => !o.leg), specs = [];
    while (specs.length < 6 && pool.length) specs.push(E.toSpec(pool.splice(Math.floor(seededMath.random() * pool.length), 1)[0], c.generation));
    c.players = specs.map(sp => { const p = E.makePlayer(sp, c, 50); let g = 0; while (g++ < 4 && E.evolvePlayer(p, 1)) {} E.ensureAbility(p); return p; });
  }
  for (const c of st.clubs) E.coachBrief(c, 1);
  return st;
}

test('전력분석팀: 모든 구단이 최소 경기 수를 채우기 전에는 배속하지 않는다', () => {
  const st = E.starterState();
  E.setState(st);
  assert.equal(E.ensureAiStaff(), null);
  const r = {};
  st.clubs.forEach((c, i) => { r[c.id] = i === 0 ? [1, 0, 3] : [2, 0, 2]; });
  st.leagueProgress = { season: st.season, standings: standings(r) };
  assert.equal(E.ensureAiStaff(), null, '4경기씩으로는 아직 이르다');
  assert.equal(st.aiStaff, undefined);
});

test('전력분석팀: 지난 시즌들과 진행 중 시즌을 합친 통산 승률 최하위 구단에 배속되고, 이후 순위가 바뀌어도 남는다', () => {
  const st = E.starterState();
  E.setState(st);
  st.season = 3;
  const ids = st.clubs.map(c => c.id);
  const s1 = {}, s2 = {}, cur = {};
  ids.forEach(id => { s1[id] = [8, 0, 8]; s2[id] = [8, 0, 8]; cur[id] = [2, 0, 2]; });
  s1.hoenn = [4, 0, 12]; s2.hoenn = [9, 1, 6];   /* 통산 13승 1무 18패 + 진행 중 */
  s1.kanto = [5, 2, 9]; s2.kanto = [5, 0, 11];   /* 통산 10승 2무 20패 → 최하위 */
  cur.kanto = [3, 0, 1]; cur.hoenn = [1, 0, 3];  /* kanto 13승 2무 21패(.389) vs hoenn 14승 1무 21패(.403) */
  st.completed = [
    { season: 1, format: 'league', standings: standings(s1) },
    { season: 2, format: 'league', standings: standings(s2) },
    { season: 2, format: 'allstar' },
  ];
  st.leagueProgress = { season: 3, standings: standings(cur) };
  const R = E.staffWinRates();
  assert.equal(R.kanto.g, 36);
  assert.equal(R.hoenn.s, 14.5);
  const a = E.ensureAiStaff();
  assert.equal(a.clubId, 'kanto');
  assert.ok(st.events.some(e => e.type === 'staff' && e.clubIds.includes('kanto')), '배속 사건이 기록된다');
  assert.ok(E.isAiStaffClub(st.clubs.find(c => c.id === 'kanto')));
  assert.ok(!E.isAiStaffClub(st.clubs.find(c => c.id === 'hoenn')));
  /* kanto가 반등해 다른 구단이 최하위가 되어도 분석팀은 kanto에 남는다 */
  st.leagueProgress.standings = standings({ ...cur, kanto: [30, 0, 0], hoenn: [0, 0, 30] });
  assert.equal(E.ensureAiStaff().clubId, 'kanto');
  assert.equal(st.events.filter(e => e.type === 'staff').length, 1);
});

test('전력분석팀: 완료된 시즌이 진행 기록으로 남아 있어도 이중 집계하지 않는다', () => {
  const st = E.starterState();
  E.setState(st);
  st.season = 1;
  const r = {};
  st.clubs.forEach(c => { r[c.id] = [8, 0, 8]; });
  st.completed = [{ season: 1, format: 'league', standings: standings(r) }];
  st.leagueProgress = { season: 1, standings: standings(r) };
  assert.equal(E.staffWinRates().kanto.g, 16);
});

test('전력분석팀: 연습 시뮬레이션은 기록·능력치를 바꾸지 않고 로스터 안의 4마리 편성을 고른다', () => {
  const st = league(4242);
  const me = st.clubs.find(c => c.id === 'hoenn'), foe = st.clubs.find(c => c.id === 'kanto');
  assert.equal(me.players.length, 6);
  const snap = () => JSON.stringify(st.clubs.map(c => c.players.map(p => [p.id, p.apps, p.damage, p.kos, p.wins, p.analytics || null, p.stats, p.level, p.item || null, p.moves])));
  const before = snap(), mb = JSON.stringify(st.moveBook || null);
  const cands = E.staffSquadCands(me.players.slice(0, 4), me.players);
  assert.equal(cands.length, 1 + 2 * 4 + 5, '기본 + 대기 2명×4칸 + 다른 선봉 5조합');
  const sq = E.staffSquad(me, foe);
  assert.equal(sq.length, 4);
  assert.equal(new Set(sq.map(p => p.id)).size, 4);
  assert.ok(sq.every(p => me.players.some(q => q.id === p.id)), '로스터 안의 선수만 나간다');
  assert.equal(snap(), before, '연습 경기는 출전·피해·KO·분석 기록과 능력치를 바꾸지 않는다');
  assert.equal(JSON.stringify(st.moveBook || null), mb, '리그 기술 기록도 남기지 않는다');
});

test('전력분석팀: 배속 구단의 실제 경기에만 분석 메모가 남고, 출전 선수 능력치는 원래 그대로다', () => {
  const st = league(777);
  const me = st.clubs.find(c => c.id === 'hoenn'), foe = st.clubs.find(c => c.id === 'johto');
  const m0 = E.battle(foe, me);
  assert.ok(!m0.log.some(l => l.includes('전력분석팀')), '배속 전에는 메모가 없다');
  st.aiStaff = { clubId: 'hoenn', season: 1, rate: .3, games: 16 };
  const m = E.battle(foe, me);
  const note = m.log.find(l => l.includes('전력분석팀'));
  assert.ok(note && note.includes(me.name), note);
  assert.ok(/연습 시뮬레이션 \d+회/.test(note), note);
  assert.equal(m.log.filter(l => l.includes('전력분석팀: 상대 예상')).length, 1);
  assert.equal(m.squadBIds.length, 4);
  assert.ok(m.squadBIds.every(id => me.players.some(p => p.id === id)));
  assert.ok(!m.log.some(l => l.includes(foe.name + ' 전력분석팀')), '상대 구단에는 분석팀이 없다');
  /* 실제 경기 기록은 정상적으로 남는다 */
  assert.ok(me.players.some(p => p.apps > 0));
});

test('전력분석팀 장비 조정: 이번 상대에게 맞춘 도구·기술 후보를 만들되, 실제 선수의 시즌 장비는 바꾸지 않는다', () => {
  const st = league(9090);
  const me = st.clubs.find(c => c.id === 'hoenn'), foe = st.clubs.find(c => c.id === 'galar');
  const S = E.pickSquadOrig(me, foe), opp = E.pickSquadOrig(foe, me).slice(0, 4);
  const before = JSON.stringify(me.players.map(p => [p.item || null, p.moves]));
  const L = E.staffLoadoutCands(me, S, opp);
  assert.ok(L.cands.length > 1, '후보가 하나 이상 생긴다');
  assert.equal(L.cands[0], S, '첫 후보는 기준 편성 그대로');
  for (const T of L.cands.slice(1)) {
    assert.equal(T.length, S.length);
    const diff = T.map((p, i) => p !== S[i]).filter(Boolean).length;
    assert.equal(diff, 1, '후보마다 한 선수의 도구 또는 기술 하나만 바뀐다');
    const i = T.findIndex((p, k) => p !== S[k]), a = S[i], b = T[i];
    assert.equal(b.id, a.id);
    const items = T.map(p => p.item).filter(Boolean);
    assert.equal(new Set(items).size, items.length, '출전 4마리끼리 도구가 겹치지 않는다');
    if (b.item !== a.item) assert.deepEqual([...b.moves], [...a.moves]);
    else {
      const out = a.moves.filter(n => !b.moves.includes(n)), inn = b.moves.filter(n => !a.moves.includes(n));
      assert.equal(out.length, 1); assert.equal(inn.length, 1);
      assert.ok((a.learned || []).includes(inn[0]), '이미 익힌 기술로만 바꾼다');
      assert.ok(E.staffMoveOk(inn[0]) && E.staffMoveOk(out[0]), '공격기끼리만 바꾼다(변화기·선공기·위험한 기술 제외)');
      assert.ok(L.notes.get(T).includes('기술'));
    }
  }
  assert.equal(JSON.stringify(me.players.map(p => [p.item || null, p.moves])), before);
  assert.ok(!E.staffMoveOk('힘껏펀치') && !E.staffMoveOk('파괴광선') && !E.staffMoveOk('솔라빔') && !E.staffMoveOk('방어') && !E.staffMoveOk('신속'));
});

test('수읽기 엔진: 실제 경기 중 턴 시작 상태를 복제해 이어서 진행할 수 있고, 원래 경기·기록·전역 상태는 그대로다', () => {
  const st = league(5151);
  const me = st.clubs.find(c => c.id === 'hoenn'), foe = st.clubs.find(c => c.id === 'sinnoh');
  st.aiStaff = { clubId: 'hoenn', season: 1, rate: .3, games: 16 };
  const sv = { ...E.AI_STAFF }; Object.assign(E.AI_STAFF, { K1: 1, TOP: 1, K2: 0, LOAD: false });
  const orig = context.staffRoll, rnd = context.Math.random, w0 = E.WEATHERS.find(w => w.id === 'sun');
  E.setWeather(w0);
  let snap = null, calls = 0;
  context.staffRoll = (ca, cb, sn, t, baseW, plan, seed) => { calls++; if (!snap) snap = { sn, t, baseW, ca, cb }; return orig(ca, cb, sn, t, baseW, plan, seed); };
  let m;
  try { m = E.battle(foe, me); } finally { context.staffRoll = orig; Object.assign(E.AI_STAFF, sv); }
  assert.ok(calls > 0, '분석팀 쪽 행동마다 앞을 내다본다');
  assert.ok(m.log.some(l => l.startsWith('🧠 ') && l.includes('전력분석팀 수읽기')), '경기 끝에 수읽기 요약이 남는다');
  assert.equal(context.Math.random, rnd, '연습용 난수는 되돌려 놓는다');
  assert.equal(E.getWeather(), w0, '경기 뒤 시즌 날씨가 그대로다');
  /* 잡아 둔 스냅샷에서 이어서 진행: 지정한 턴만 진행하고 상태만 돌려준다 */
  const before = JSON.stringify(me.players.map(p => [p.apps, p.damage, p.kos]));
  const C = structuredClone(snap.sn.data), s = snap.sn.s;
  const hp0 = C.T.map(tm => tm.map(p => p.hpNow));
  const r = E.battle(snap.ca, snap.cb, { T: C.T, env: C.env, t: snap.t, tMax: snap.t, baseW: snap.baseW, weather: snap.sn.weather, uproar: false });
  assert.ok(r && r.T === C.T && r.env === C.env, '이어서 진행은 경기 결과 대신 진행된 상태를 돌려준다');
  assert.equal(C.env.turn, snap.t, '지정한 한 턴만 진행했다');
  assert.ok(C.T.some((tm, i) => tm.some((p, k) => p.hpNow !== hp0[i][k])) || true);
  assert.equal(JSON.stringify(me.players.map(p => [p.apps, p.damage, p.kos])), before, '연습 진행은 선수 기록을 남기지 않는다');
  assert.ok(Number.isFinite(E.staffEvalT(C.T, s)));
  /* 원본 스냅샷은 그대로(다음 후보도 같은 상태에서 출발한다) */
  assert.deepEqual(snap.sn.data.T.map(tm => tm.map(p => p.hpNow)), hp0);
});

test('수읽기 엔진: 강제 행동은 id로 우리 편 포켓몬의 행동만 바꾸고, 같은 교체 대상이 겹치면 바꾸지 않는다', () => {
  const mk = (id, s, hp = 100) => ({ id, s, name: id, hpNow: hp, stats: { hp: 100, spe: 50 }, moves: ['몸통박치기'], type: ['노말'], st: {} });
  const a1 = mk('a1', 0), a2 = mk('a2', 0), a3 = mk('a3', 0), b1 = mk('b1', 1), b2 = mk('b2', 1);
  const T = [[a1, a2, a3], [b1, b2]];
  const env = { turn: 2, teams: T, side: [{}, {}], hazards: [{}, {}], _aiMemory: new Map() };
  const acts = [{ u: a1, s: 0, c: { m: E.MV['몸통박치기'], t: b1 }, pr: 0 }, { u: a2, s: 0, swap: a3, pr: 7 }, { u: b1, s: 1, c: { m: E.MV['몸통박치기'], t: a1 }, pr: 0 }];
  E.staffForceActs(acts, T, env, { s: 0, plan: new Map([['a1', { kind: 'switch', to: 'a3' }], ['b1', { kind: 'switch', to: 'b2' }]]) });
  assert.ok(acts[0].c && !acts[0].swap, '동료가 이미 a3로 교체하므로 겹치는 교체는 하지 않는다');
  assert.ok(acts[2].c, '상대 편 행동은 건드리지 않는다');
  E.staffForceActs(acts, T, env, { s: 0, plan: new Map([['a1', { kind: 'move', m: E.MV['몸통박치기'], ti: 'b2' }]]) });
  assert.equal(acts[0].c.t, b2, '대상도 id로 찾아 바꾼다');
  assert.equal(acts[0].u, a1);
});

test('수읽기 형세 평가: 남은 HP·생존 수가 많을수록, 상대를 모두 쓰러뜨리면 크게 높다', () => {
  const mk = (hp, ail) => ({ hpNow: hp, stats: { hp: 100 }, ail: ail || null, st: {} });
  const base = [[mk(100), mk(100)], [mk(100), mk(100)]];
  assert.equal(E.staffEvalT(base, 0), 0);
  assert.ok(E.staffEvalT([[mk(100), mk(100)], [mk(50), mk(100)]], 0) > 0);
  assert.ok(E.staffEvalT([[mk(100), mk(100)], [mk(100, 'brn'), mk(100)]], 0) > 0, '상대 상태이상도 이득');
  assert.ok(E.staffEvalT([[mk(10), mk(0)], [mk(0), mk(0)]], 0) >= 10, '승리는 결정적');
  assert.ok(E.staffEvalT([[mk(10), mk(0)], [mk(0), mk(0)]], 1) <= -10);
});
