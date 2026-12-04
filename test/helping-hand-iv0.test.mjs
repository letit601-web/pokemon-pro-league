import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.205: 개체값 0 기본 + 도우미 낭비 수정 + 접촉 반응 로그 순서 + 무효 시 반동 턴 없음.
 * 실제 사례(더블 10턴): 묘두기가 도우미 → 엑스레그 안다리걸기로 남은 HP 26의 다투곰(약점)을 쓰러뜨림. 도우미 없이도 확정 KO라 한 턴 낭비.
 * 같은 로그에서 엑스레그의 울퉁불퉁멧 반동·전투불능 줄이 다투곰 피해 줄보다 먼저 나왔고, 고스트에게 무효였던 파괴광선 뒤에도 반동 턴이 생겼다. */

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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(335), gen), club, 50);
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
const helper = i => player('h' + i, 431, '냐옹' + i, ['도우미', '할퀴기'], [120, 60, 60, 60, 60, 140], ['노말'], '유연');
const brawl = i => player('k' + i, 68, '괴력' + i, ['인파이트', '스톤에지'], [165, 150, 100, 85, 105, 75], ['격투'], '노가드');
const frail = i => player('fr' + i, 143, '허약' + i, ['몸통박치기'], [40, 60, 40, 40, 40, 30], ['노말'], '둔감');
const tank = i => player('tk' + i, 143, '철벽' + i, ['몸통박치기'], [300, 60, 200, 40, 150, 30], ['노말'], '둔감');
const turn1 = log => log.slice(0, log.indexOf('— 2턴 —'));

test('개체값은 HP만 31, 나머지 0: Lv.50 이상해꽃(80/82/83/100/100/80) 무보정 실수치', () => {
  const st = E.levelStats({ hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 }, 50, { n: '성실', up: null, dn: null });
  assert.deepEqual({ ...E.levelStats({ hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 }, 50, null, 31) }, { hp: 155, atk: 102, def: 103, spa: 120, spd: 120, spe: 100 });
  assert.deepEqual({ ...st }, { hp: 155, atk: 87, def: 88, spa: 105, spd: 105, spe: 85 });
});

test('코치 판단 뒤 선수 실수치는 개체값 0 그대로 되돌아온다', () => {
  seed = 4242;
  const save = E.starterState();
  E.setState(save);
  const c = save.clubs[0];
  const baseIds = [...E.DEX.keys()].filter(id => id <= 1025 && !E.DEX.get(id).from && !E.DEX.get(id).leg);
  for (let i = 0; i < 6; i++) {
    const p = E.makePlayer(E.toSpec(E.DEX.get(baseIds[Math.floor(seededMath.random() * baseIds.length)]), c.generation), c, 50);
    c.players.push(p);
  }
  assert.ok(c.players.length >= 6);
  const snap = c.players.map(p => JSON.stringify(p.stats));
  E.coachBrief(c, 1);
  c.players.forEach((p, i) => {
    assert.equal(JSON.stringify(p.stats), snap[i], p.name);
    assert.deepEqual({ ...p.stats }, { ...E.levelStats(p.baseStats, p.level, p.nature) }, p.name);
  });
});

test('동료 공격이 도우미 없이도 확정 KO면 도우미를 쓰지 않고, 버티는 상대에는 쓴다', () => {
  for (const s of [7, 11, 23]) {
    const a = turn1(battle(s, [helper(1), brawl(1)], [frail(1), frail(2)]).log);
    assert.ok(!a.includes('냐옹1의 도우미!'), a.join('\n'));
    const b = turn1(battle(s, [helper(1), brawl(1)], [tank(1), tank(2)]).log);
    assert.ok(b.includes('냐옹1의 도우미!'), b.join('\n'));
  }
});

test('울퉁불퉁멧: 피해 줄이 반동·전투불능 줄보다 먼저 나온다', () => {
  const hz = player('hz', 107, '홍수', ['인파이트'], [50, 150, 40, 40, 40, 140], ['격투'], '유연');
  const fr = player('fr', 143, '약골', ['몸통박치기'], [30, 60, 40, 40, 40, 30], ['노말'], '둔감', '울퉁불퉁멧');
  const log = battle(3, [hz], [fr]).log;
  const iHit = log.findIndex(l => /^약골에게 \d+ 피해/.test(l)), iHelm = log.findIndex(l => l.includes('울퉁불퉁멧에 닿아'));
  assert.ok(iHit >= 0 && iHelm > iHit, log.join('\n'));
});

test('효과가 없는 파괴광선은 반동 턴이 없고 급소 표시도 없다', () => {
  const pg = player('pg', 233, '폴곤', ['파괴광선'], [85, 80, 90, 105, 95, 160], ['노말'], '다운로드');
  const gh = player('gh', 92, '고오스', ['핥기'], [200, 35, 30, 100, 135, 20], ['고스트'], '부유');
  const log = battle(5, [pg], [gh]).log;
  assert.ok(log.includes('폴곤의 파괴광선!'), log.join('\n'));
  assert.ok(!log.some(l => l.includes('반동으로 다음 턴에 행동할 수 없다')), log.join('\n'));
  assert.ok(!log.some(l => /0 피해 \(급소!\)/.test(l)));
});
