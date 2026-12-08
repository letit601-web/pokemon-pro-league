import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.181: 치렁(358) 더블 조정.
 * 종전 코치는 도우미/방어/사이코키네시스/얼어붙은바람·하이퍼보이스/섀도볼처럼 종족값 425~455로는 화력이 안 나오는 공격 배치를 줬다.
 * 이제 ① 트릭룸·앵콜·치유소원(또는 도우미)·견제기 + 기합의띠 ② (동료가 트릭룸·순풍을 맡거나 팀이 빠르면) 앵콜·도우미·치유소원 + 얼어붙은바람/견제기.
 * 전투 AI: 기합의띠가 온전하면(가득 찬 체력) KO 위협이 있어도 트릭룸을 깔고, 트릭룸 담당은 위험 회피로 빠지지 않으며,
 * 어차피 쓰러질 치유소원 사용자는 대기 동료가 멀쩡해도 치유소원으로 물러난다. */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,statusPick,PPX,setBattleEnv(e){CUR_ENV=e},resetVolatile,doodleValue,isSheerForceBoostedMove,acxCoachCtx,fakeTearsValue,ITM,DEX,MV,LEARN,EGG,battle};'),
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
function statusEnv(user, allies, foes) {
  const mk = (p, s) => ({ ...p, s, stats: { ...p.stats }, type: [...p.type], moves: [...p.moves],
    hpNow: p.stats.hp, pp: {}, st: {}, fresh: true, ail: null, ailT: 0, entered: true, prot: false, prot2: false });
  const u = mk(user, 0), team = [u, ...allies.map(p => mk(p, 0))], ds = foes.map(p => mk(p, 1));
  const env = { turn: 3, teams: [team, ds],
    side: [{ tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }, { tw: 0, rf: 0, ls: 0, fm: null, tactic: {} }],
    hazards: [{ rock: false, spikes: 0, toxic: 0, web: false }, { rock: false, spikes: 0, toxic: 0, web: false }],
    tr: 0, terrain: null, terrainTurns: 0, weatherTurns: 0, tacticHistory: [], future: [], _aiMemory: new Map() };
  E.setBattleEnv(env);
  E.PPX.battleStart(env);
  return { u, team, ds, env };
}
const mv = p => p.moves.join('/');
const lines = r => r.log.filter(l => !l.startsWith('🎙') && !l.startsWith('📊'));
const sq = (r, nm) => lines(r).map(l => (l.match(new RegExp('^' + nm + '의 (.+?)!$')) || [])[1]).filter(n => n && E.MV[n]);

const CH = (moves, item) => player('ch', 358, '치렁', moves, [150, 70, 100, 126, 110, 76], ['에스퍼'], '부유', item);
const RHY = player('rh', 464, '거대코뿌리', ['스톤샤워', '10만마력', '방어', '암해머'], [190, 160, 150, 75, 75, 60], ['땅', '바위'], '하드록');
const SNOR = player('sn', 143, '잠만보', ['누르기', '깨물어부수기', '방어', '지진'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const TTAR = player('tt', 248, '마기라스', ['스톤샤워', '깨물어부수기', '방어', '지진'], [175, 154, 130, 115, 120, 81], ['바위', '악'], '모래날림');
const META = player('al', 376, '메타그로스', ['코멧펀치', '사념의박치기', '방어', '불릿펀치'], [155, 155, 150, 100, 110, 95], ['강철', '에스퍼'], '클리어바디');
const GENG = player('g3', 94, '팬텀', ['섀도볼', '오물폭탄', '방어', '10만볼트'], [135, 85, 80, 150, 95, 130], ['고스트', '독'], '저주받은바디');
const SALA = player('s3', 373, '보만다', ['용성군', '화염방사', '방어', '하이드로펌프'], [170, 135, 100, 130, 100, 120], ['드래곤', '비행'], '위협');
const GARC = player('ga', 445, '한카리아스', ['지진', '역린', '방어', '칼춤'], [183, 150, 115, 100, 105, 122], ['드래곤', '땅'], '까칠한피부');
const DRAG = player('dn', 149, '망나뇽', ['신속', '역린', '방어', '용의춤'], [166, 154, 115, 120, 120, 100], ['드래곤', '비행'], '멀티스케일');
const HOUN = player('hd', 229, '헬가', ['악의파동', '화염방사', '방어', '오버히트'], [150, 110, 70, 140, 100, 115], ['악', '불꽃'], '일찍기상');
const WEAV = player('wv', 461, '포푸니라', ['깜짝베기', '트리플악셀', '방어', '속이기'], [145, 140, 85, 65, 105, 145], ['악', '얼음'], '프레셔');
const CONK = player('ck', 534, '노보청', ['드레인펀치', '암해머', '방어', '기습'], [180, 170, 115, 75, 85, 50], ['격투'], '근성');
const TRS = ['트릭룸', '앵콜', '치유소원', '사이코키네시스'];

test('치렁은 트릭룸·앵콜·치유소원·도우미·사이코키네시스·탁쳐서떨구기·얼어붙은바람을 배울 수 있고 특성은 부유다', () => {
  const { players: [c] } = setup([358]);
  assert.equal(c.ability, '부유');
  for (const n of ['트릭룸', '앵콜', '치유소원', '도우미', '사이코키네시스', '탁쳐서떨구기', '얼어붙은바람']) assert.equal(E.moveAccessFor(c, n).ok, true, n);
});

test('코치: 공격 배치(하이퍼보이스·섀도볼·메트로놈) 대신 트릭룸·앵콜 서포터 또는 앵콜·도우미 서포터를 준다', () => {
  const seen = {};
  for (const t of [[358, 282, 445, 376, 248, 94], [358, 445, 149, 376, 130, 94], [358, 464, 112, 68, 80, 97], [358, 143, 464, 112, 97, 68]]) for (let gen = 1; gen <= 9; gen += 2) for (let s = 1; s <= 2; s++) {
    const e = setup(t, s, 50, gen); E.coachBrief(e.club, e.save.season);
    const c = e.players[0], id = c.coachSet?.id, tag = `${t[1]} ${gen}세대 시드 ${s}: ${mv(c)} @${c.item}`;
    seen[t[1] + ':' + id] = (seen[t[1] + ':' + id] || 0) + 1;
    assert.ok(['tr_healwish', 'encore_helper'].includes(id), tag);
    assert.ok(c.moves.includes('앵콜'), tag);
    for (const n of ['하이퍼보이스', '섀도볼', '신통력']) assert.ok(!c.moves.includes(n), tag);
    assert.ok(['기합의띠', '자뭉열매', '은밀망토'].includes(c.item), tag);
    assert.equal(c.moves.filter(n => E.MV[n].c === 'x').length >= 3, true, tag);
    if (id === 'tr_healwish') assert.ok(c.moves.includes('트릭룸') && (c.moves.includes('치유소원') || c.moves.includes('도우미')), tag);
    if (id === 'encore_helper') assert.ok(c.moves.includes('도우미') && !c.moves.includes('트릭룸'), tag);
  }
  /* 느린 에이스(마기라스·메타그로스)가 있고 다른 트릭룸 담당이 없으면 트릭룸형, 빠른 팀이면 앵콜·도우미 + 얼어붙은바람 */
  assert.ok((seen['282:tr_healwish'] || 0) >= 8, JSON.stringify(seen));
  assert.ok((seen['445:encore_helper'] || 0) >= 8, JSON.stringify(seen));
  for (let s = 1; s <= 2; s++) {
    const e = setup([358, 445, 149, 376, 130, 94], s); E.coachBrief(e.club, e.save.season);
    assert.ok(e.players[0].moves.includes('얼어붙은바람'), mv(e.players[0]));
  }
  /* 동료가 트릭룸을 고정으로 들면 트릭룸은 양보하고, 트릭룸 아래 역효과인 얼어붙은바람 대신 견제기를 든다. */
  for (let s = 1; s <= 3; s++) {
    const e = setup([358, 282, 445, 376, 248, 94], s);
    lock(e.players[1], ['트릭룸', '문포스', '사이코키네시스', '방어']);
    E.coachBrief(e.club, e.save.season);
    const c = e.players[0], tag = `동료 트릭룸 시드 ${s}: ${mv(c)}`;
    assert.equal(c.coachSet?.id, 'encore_helper', tag);
    assert.ok(!c.moves.includes('트릭룸') && !c.moves.includes('얼어붙은바람'), tag);
  }
});

test('실전: 기합의띠 치렁은 빠른 상대의 KO 위협이 있어도 첫 행동으로 트릭룸을 깐다', () => {
  let first = 0, enc = 0;
  /* 0.67.215: 상대가 체력이 넉넉할 때 헛방어를 덜 하게 되어 앵콜을 걸 기회가 줄었다 — 앵콜 사용은 40판에서 센다. */
  for (let s = 1; s <= 40; s++) {
    const q = sq(battle(s, [CH(TRS, '기합의띠'), RHY, SNOR, TTAR], [GARC, SALA, GENG, DRAG]), '치렁');
    if (s <= 10 && q[0] === '트릭룸') first++;
    if (q.includes('앵콜')) enc++;
  }
  assert.ok(first >= 9, `첫 행동 트릭룸 ${first}/10`);
  assert.ok(enc >= 1, `앵콜 사용 ${enc}/40`);
});

test('실전: 공격기가 안 통하는 상대 앞에서도 트릭룸 담당은 위험 회피로 빠지지 않고 트릭룸부터 깐다', () => {
  let first = 0;
  for (let s = 1; s <= 6; s++) {
    const r = battle(s, [CH(TRS, '기합의띠'), RHY, SNOR, META], [HOUN, WEAV, CONK]);
    const t2 = r.log.indexOf('— 2턴 —'), t1 = r.log.slice(0, t2);
    if (t1.includes('치렁의 트릭룸!') && !t1.some(l => l.startsWith('치렁 교체!'))) first++;
  }
  assert.ok(first >= 5, `1턴 트릭룸 ${first}/6`);
});

test('치유소원 AI: 이번 턴 어차피 쓰러지면 대기 동료가 멀쩡해도 치유소원으로 물러난다 — 기합의띠가 온전하거나 대기 동료가 없으면 쓰지 않는다', () => {
  const foes = [HOUN, WEAV];
  {
    const { u, env } = statusEnv(CH(TRS), [RHY, SNOR], foes);
    try { u.hpNow = 20; assert.equal(E.statusPick(u, env.teams[1], env.teams[0][1], env)?.n, '치유소원'); } finally { E.setBattleEnv(null); }
  }
  {
    const { u, env } = statusEnv(CH(TRS, '기합의띠'), [RHY, SNOR], foes);
    try { assert.notEqual(E.statusPick(u, env.teams[1], env.teams[0][1], env)?.n, '치유소원'); } finally { E.setBattleEnv(null); }
  }
  {
    const { u, env } = statusEnv(CH(TRS), [RHY], foes);
    try { u.hpNow = 20; assert.notEqual(E.statusPick(u, env.teams[1], env.teams[0][1], env)?.n, '치유소원'); } finally { E.setBattleEnv(null); }
  }
  {
    /* 공격이 거의 들어오지 않으면(안전) 대기 동료가 멀쩡할 때는 쓰지 않는다. */
    const weak = player('wk', 10, '약한상대', ['몸통박치기'], [150, 30, 80, 30, 80, 40], ['노말'], '탈피');
    const { u, env } = statusEnv(CH(TRS), [RHY, SNOR], [weak, weak]);
    try { u.hpNow = 100; assert.notEqual(E.statusPick(u, env.teams[1], env.teams[0][1], env)?.n, '치유소원'); } finally { E.setBattleEnv(null); }
  }
});

test('치유소원 AI: 효과가 굉장한 공격기(사이코키네시스→노보청)가 있어도 이번 턴 쓰러질 차례면 치유소원을 고른다', () => {
  /* 0.67.180까지는 강한 공격이 있으면(getStrongAtk) 쓰러지기 직전에도 치유소원을 건너뛰고 앵콜·공격을 골랐다. */
  const { u, env } = statusEnv(CH(TRS), [RHY, SNOR], [CONK, HOUN]);
  try { u.hpNow = 40; assert.equal(E.statusPick(u, env.teams[1], env.teams[0][1], env)?.n, '치유소원'); } finally { E.setBattleEnv(null); }
});

test('트릭룸 AI: 우리 편이 깐 트릭룸은 지금 선발이 상대보다 빨라도 다시 써서 해제하지 않는다', () => {
  const slowFoe = player('sf', 10, '느린상대', ['몸통박치기', '방어'], [150, 60, 80, 60, 80, 30], ['노말'], '탈피');
  for (const [side, expectBlock] of [[0, true], [1, false]]) {
    const { u, env } = statusEnv(CH(['트릭룸', '앵콜', '치유소원', '사이코키네시스']), [META, SNOR], [CONK, slowFoe]);
    try {
      env.tr = 3; env.trSide = side;
      const pick = E.statusPick(u, env.teams[1], env.teams[0][1], env)?.n;
      if (expectBlock) assert.notEqual(pick, '트릭룸', '우리 트릭룸을 스스로 해제');
    } finally { E.setBattleEnv(null); }
  }
});

test('실전: 트릭룸 중 다시 나온 치렁이 우리 트릭룸을 해제하지 않는다', () => {
  let reversed = 0;
  for (let s = 1; s <= 12; s++) {
    const r = battle(s, [CH(TRS, '기합의띠'), RHY, SNOR, META], [HOUN, WEAV, CONK, GARC]);
    const L = lines(r);
    for (let i = 0; i < L.length; i++) if (L[i] === '공간이 원래대로 돌아왔다.' && /^치렁의 트릭룸!$/.test(L[i - 1] || '')) reversed++;
  }
  assert.equal(reversed, 0, `치렁이 우리 트릭룸 해제 ${reversed}회`);
});

test('코치 조언: 치렁의 트릭룸·앵콜·치유소원 운용과 부유를 안내한다', () => {
  const e = setup([358, 282, 445, 376, 248, 94], 1);
  E.coachBrief(e.club, e.save.season);
  const adv = (e.club.counselReport?.advice || []).join('\n');
  assert.ok(/치렁: .*트릭룸/.test(adv), adv);
  assert.ok(adv.includes('부유라 땅 타입 기술을 받지 않습니다'), adv);
});
