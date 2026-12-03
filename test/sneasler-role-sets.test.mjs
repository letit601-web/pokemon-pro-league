import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.190: 포푸니크(903) 더블 실전 세트.
 * 종전 코치는 생명의구슬·프레셔에 속이기/방어/인파이트/더스트슈트를 줬다. 고유기 페이탈클로는 공식 습득 종을
 * 땃쭈르(944)로 잘못 적어 포푸니크가 배우지 못했다.
 * ① 기합의띠 속이기 어태커(독수): 속이기 / 페이탈클로 / 인파이트 / 도발·페인트·유턴
 * ② 곡예 하양허브 발동형(곡예): 페이탈클로 / 인파이트 / 속이기 / 애크러뱃
 * 페이탈클로는 본가처럼 50% 확률로 독·마비·잠듦 중 하나. */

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

function league(seedValue) {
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
  const club = save.clubs.find(c => +c.generation === 8);
  const sn = E.makePlayer(E.toSpec(E.DEX.get(903), 8), club, 50);
  club.players.push(sn);
  for (const c of save.clubs) E.coachBrief(c, 1);
  return sn;
}

test('페이탈클로는 포푸니크의 고유기다(공식 습득 종 정정: 땃쭈르 → 포푸니크)', () => {
  const has = (id, n) => { const L = E.learnsetForDex(id); return L.lv.some(x => x[0] === n) || L.tm.includes(n); };
  assert.ok(has(903, '페이탈클로'));
  assert.ok(!has(944, '페이탈클로'));
  assert.equal(E.moveOwners()['페이탈클로'], 1);
});

test('코치는 포푸니크에게 두 실전 세트 중 하나를 주고, 도구·특성을 세트에 맞춘다', () => {
  const seen = {};
  for (let s = 1; s <= 16; s++) {
    const p = league(5000 + s * 7919);
    const mv = p.moves, ab = E.ensureAbility(p).ability;
    assert.ok(mv.includes('페이탈클로') && mv.includes('인파이트') && mv.includes('속이기'), mv.join('/'));
    assert.ok(!mv.includes('방어') || !mv.includes('더스트슈트'), mv.join('/'));
    const set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    if (set.id === 'unburden_herb') {
      assert.ok(mv.includes('애크러뱃'));
      assert.equal(ab, '곡예');
      assert.ok(['하양허브', '기합의띠', '생명의구슬'].includes(p.item), p.item);
    } else {
      assert.ok(['도발', '페인트', '유턴', '방어'].some(n => mv.includes(n)), mv.join('/'));
      assert.equal(ab, '독수');
    }
  }
  assert.ok(seen.fakeout_sash >= 4 && seen.unburden_herb >= 2, JSON.stringify(seen));
});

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
const SN = [155, 182, 80, 60, 100, 172];
const wall = (i, types = ['노말']) => player('w' + i, 143, '벽' + i, ['몸통박치기'], [260, 60, 160, 60, 160, 40], types, '두꺼운지방');

test('페이탈클로는 50% 확률로 독·마비·잠듦 중 하나를 건다', () => {
  const got = { psn: 0, par: 0, slp: 0 };
  for (let s = 1; s <= 40 && !(got.psn && got.par && got.slp); s++) {
    const a = player('sn', 903, '포푸니크', ['페이탈클로'], SN, ['격투', '독'], '프레셔');
    const b = player('sn2', 903, '포푸니크B', ['페이탈클로'], SN, ['격투', '독'], '프레셔');
    const log = battle(s * 131, [a, b], [wall(1), wall(2), wall(3)]).log.join('\n');
    if (/독 상태가 되었다|독에 걸렸다/.test(log)) got.psn++;
    if (/마비 상태가 되었다|마비되었다/.test(log)) got.par++;
    if (/잠듦 상태가 되었다/.test(log)) got.slp++;
  }
  assert.ok(got.psn && got.par && got.slp, JSON.stringify(got));
});

test('곡예 하양허브: 인파이트 하락을 하양허브가 지우면 곡예가 발동한다', () => {
  let herb = 0;
  for (let s = 1; s <= 6; s++) {
    const a = player('sn', 903, '포푸니크', ['페이탈클로', '인파이트', '속이기', '애크러뱃'], SN, ['격투', '독'], '곡예', '하양허브');
    const b = player('al', 143, '아군', ['몸통박치기'], [260, 60, 160, 60, 160, 40], ['노말'], '두꺼운지방');
    const log = battle(s * 977, [a, b], [wall(1), wall(2), wall(3)]).log;
    const i = log.findIndex(l => l.includes('하양허브로 떨어진 능력'));
    if (i >= 0) herb++;
  }
  assert.ok(herb >= 3, String(herb));
});
