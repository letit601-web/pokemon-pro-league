import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.208: 킬가르도(681) 더블 실전 세트.
 * ① 약점보험 쌍두 에이스: 섀도볼 / 러스터캐논 / 야습 / 킹실드 @약점보험
 * ② 와이드가드 장기전: 섀도볼 / 성스러운칼·러스터캐논 / 와이드가드 / 킹실드 @먹다남은음식·리샘열매
 * 두 세트 모두 개인 방어기는 킹실드 하나(방어 중복 금지는 aegislash-coach.test.mjs). */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetContext,acxCoachCtx,fakeOutThreat,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle,learnsetForDex,moveOwners,exclusiveMoves};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;

function league(seedValue, gen = 2) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  const baseIds = [...E.DEX.keys()].filter(id => id <= 1025 && !E.DEX.get(id).from && !E.DEX.get(id).leg);
  for (const c of save.clubs) {
    for (let i = 0; i < 5; i++) {
      const id = baseIds[Math.floor(seededMath.random() * baseIds.length)];
      const p = E.makePlayer(E.toSpec(E.DEX.get(id), c.generation), c, 50);
      let g = 0; while (g++ < 4 && E.evolvePlayer(p, 1)) {}
      c.players.push(p);
    }
  }
  const club = save.clubs.find(c => +c.generation === gen);
  const hc = E.makePlayer(E.toSpec(E.DEX.get(681), gen), club, 50);
  club.players.push(hc);
  for (const c of save.clubs) E.coachBrief(c, 1);
  return hc;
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

test('코치는 킬가르도에게 두 실전 세트 중 하나를 통째로 주고 세트에 맞는 도구를 준다', () => {
  const seen = {};
  for (const gen of [2, 3, 4, 5, 8, 9]) for (let s = 1; s <= 8; s++) {
    const p = league(6000 + s * 7919, gen);
    const mv = [...p.moves], set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.equal(p.ability, '배틀스위치');
    assert.ok(mv.includes('킹실드') && !mv.includes('방어'), mv.join('/'));
    if (set.id === 'wp_ace') {
      assert.deepEqual(mv.slice().sort(), ['섀도볼', '러스터캐논', '야습', '킹실드'].sort());
      assert.ok(['약점보험', '생명의구슬', '리샘열매'].includes(p.item), p.item);
    } else {
      assert.equal(set.id, 'wide_guard');
      assert.ok(mv.includes('섀도볼') && mv.includes('와이드가드'), mv.join('/'));
      assert.ok(mv.includes('성스러운칼') || mv.includes('러스터캐논'), mv.join('/'));
      assert.ok(['먹다남은음식', '리샘열매', '자뭉열매'].includes(p.item), p.item);
    }
  }
  assert.ok(seen.wp_ace >= 25 && seen.wide_guard >= 3, JSON.stringify(seen));
});

test('약점보험형: 실드폼으로 약점 공격을 버텨 약점보험 발동 → 블레이드폼 공격 → 다음 턴 킹실드로 실드폼 복귀', () => {
  const st = E.levelStats({ hp: 60, atk: 50, def: 140, spa: 50, spd: 140, spe: 60 }, 50, { n: '냉정', up: 'spa', dn: 'spe' });
  const aeg = player('aeg', 681, '킬가르도', ['섀도볼', '러스터캐논', '야습', '킹실드'], [st.hp, st.atk, st.def, st.spa, st.spd, st.spe], ['강철', '고스트'], '배틀스위치', '약점보험');
  const fire = player('f1', 59, '윈디1', ['플레어드라이브', '깨물어부수기'], [165, 130, 100, 120, 100, 115], ['불꽃'], '위협');
  const dark = player('d1', 248, '마기라스1', ['깨물어부수기', '스톤샤워'], [175, 154, 130, 115, 120, 81], ['바위', '악'], '모래날림');
  const mate = player('m', 143, '잠만보', ['누르기', '지진'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
  const log = battle(3, [aeg, mate], [fire, dark]).log;
  const iWp = log.indexOf('킬가르도의 약점보험! 공격과 특수공격이 크게 올라갔다.');
  assert.ok(iWp >= 0, log.join('\n'));
  const iBlade = log.findIndex((l, i) => i > iWp && l === '킬가르도의 배틀스위치! 블레이드폼으로 변했다.');
  assert.ok(iBlade > iWp, log.join('\n'));
  const iShield = log.findIndex((l, i) => i > iBlade && l === '킬가르도의 킹실드!');
  assert.ok(iShield > iBlade, log.join('\n'));
});

/* 0.67.210: 앵콜로 킹실드(변화기)에 묶이면 교체해 앵콜을 푼다. 공격기에 묶였거나, 상대에게 범위 공격이 있어 와이드가드가 여전히 동료를 지키면 남는다.
 * 2턴 시작 시점에 앵콜 상태를 직접 심어(PPX.halt 훅) 교체 판단만 본다. */
test('앵콜 고정: 킹실드에 묶이면 교체, 섀도볼·범위 공격 상대의 와이드가드에 묶이면 잔류', () => {
  const lockTurn2 = (sd, lockMove, foeMove) => {
    const aeg = player('aeg', 681, '킬가르도', ['섀도볼', '성스러운칼', '와이드가드', '킹실드'], [300, 140, 145, 140, 200, 58], ['강철', '고스트'], '배틀스위치', '먹다남은음식');
    const mate = player('m', 464, '거대코뿌리', ['스톤에지', '지진', '방어'], [190, 160, 150, 75, 75, 45], ['땅', '바위'], '하드록');
    const bench = player('b', 450, '하마돈', ['지진', '스톤에지', '방어'], [215, 132, 138, 88, 92, 67], ['땅'], '모래날림');
    const f1 = player('f1', 135, '쥬피썬더', [foeMove, '섀도볼', '방어'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');
    const f2 = player('f2', 36, '픽시', ['문포스', '방어'], [170, 80, 93, 115, 110, 80], ['페어리'], '매직가드');
    const orig = E.PPX.halt;
    E.PPX.halt = function (t, T) {
      if (t === 2) { const u = T[0].find(x => x.name === '킬가르도'); if (u && u.hpNow > 0) { u.encore = { n: lockMove, t: 2, _turn: 1 }; u.lastMove = lockMove; u.hpNow = u.stats.hp; } }
      return orig.apply(this, arguments);
    };
    try {
      const log = battle(sd, [aeg, mate, bench], [f1, f2]).log;
      return log.slice(log.indexOf('— 2턴 —'), log.indexOf('— 3턴 —'));
    } finally { E.PPX.halt = orig; }
  };
  for (let sd = 1; sd <= 4; sd++) {
    const shield = lockTurn2(sd, '킹실드', '10만볼트');
    assert.ok(shield.includes('킬가르도 교체! 하마돈이 전장에 나왔다. (앵콜 고정 회피)'), shield.join('\n'));
    const wgNoSpread = lockTurn2(sd, '와이드가드', '10만볼트');
    assert.ok(wgNoSpread.some(l => l.includes('(앵콜 고정 회피)')), wgNoSpread.join('\n'));
    const wgSpread = lockTurn2(sd, '와이드가드', '방전');
    assert.ok(!wgSpread.some(l => l.includes('킬가르도 교체!')), wgSpread.join('\n'));
    const ball = lockTurn2(sd, '섀도볼', '10만볼트');
    assert.ok(!ball.some(l => l.includes('킬가르도 교체!')) && ball.includes('킬가르도의 섀도볼!'), ball.join('\n'));
  }
});
