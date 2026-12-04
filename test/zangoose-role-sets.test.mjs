import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.203: 쟝고(335) 더블 실전 세트.
 * 종전 코치는 특성 면역에 방어/인파이트/메가톤킥/스톤샤워 @기합의띠·로플열매 같은 배치를 줬다.
 * ① 정석 독폭주 객기형: 객기 / 인파이트 / 불꽃펀치·섀도클로·번개펀치·냉동펀치(리그 견제) / 방어 @ 맹독구슬
 * ② 기합의띠 선제기 연계형: 객기 / 인파이트 / 전광석화 / 방어 @ 기합의띠 (공격적·스피드 지원 없음 → 구애스카프 4공격) */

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
const ZG = [148, 135, 80, 72, 80, 110];
const zg = (name, item, moves, ab = '독폭주') => player(name, 335, name, moves, ZG, ['노말'], ab, item);
const wall = i => player('w' + i, 242, '해피' + i, ['알낳기'], [330, 20, 220, 95, 155, 75], ['노말'], '자연회복');
const snor = i => player('s' + i, 143, '잠만보' + i, ['몸통박치기', '누르기'], [230, 130, 90, 65, 110, 30], ['노말'], '두꺼운지방');

test('코치는 쟝고에게 두 실전 세트 중 하나와 독폭주를 준다', () => {
  const seen = {};
  for (const gen of [3, 4, 8]) for (let s = 1; s <= 8; s++) {
    const p = league(6000 + s * 7919, gen);
    const mv = p.moves, set = E.roleSetOf(p), ab = E.ensureAbility(p).ability;
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.equal(ab, '독폭주');
    assert.ok(mv.includes('객기') && mv.includes('인파이트'), mv.join('/'));
    assert.ok(!mv.includes('메가톤킥') && !mv.includes('스톤샤워'), mv.join('/'));
    if (set.id === 'toxic_facade') {
      assert.ok(mv.includes('방어'), mv.join('/'));
      assert.ok(mv.some(n => ['불꽃펀치', '섀도클로', '번개펀치', '냉동펀치', '칼춤'].includes(n)), mv.join('/'));
    } else {
      assert.ok(mv.includes('전광석화'), mv.join('/'));
      // 0.67.205: 방어형은 기합의띠가 기본, 띠·구슬을 동료가 쓰면 맹독구슬(독폭주 객기)로 대체한다.
      if (mv.includes('방어')) assert.ok(['기합의띠', '맹독구슬'].includes(p.item), p.item);
      else assert.equal(p.item, '구애스카프');
    }
  }
  assert.ok(seen.toxic_facade >= 8 && seen.sash_priority >= 3, JSON.stringify(seen));
});

test('정석형은 맹독구슬을 우선하고, 구애를 바꿀 수 없으면 선제기형 4공격(구애스카프)', () => {
  const sets = E.ROLE_SETS[335];
  assert.equal(sets[0].items({ moves: ['객기', '인파이트', '불꽃펀치', '방어'] }).primary, '맹독구슬');
  assert.equal(sets[1].items({ moves: ['객기', '인파이트', '전광석화', '불꽃펀치'] }).primary, '구애스카프');
});

test('맹독구슬 쟝고는 첫 턴 방어 중에 맹독이 되고, 독폭주 객기는 상태이상 없는 객기의 약 3배', () => {
  const dmg = log => { const i = log.findIndex(l => /^쟝고A의 객기!$/.test(l)); return i < 0 ? 0 : +((log[i + 1] || '').match(/(\d+) 피해/) || [0, 0])[1]; };
  const a = battle(7, [zg('쟝고A', '맹독구슬', ['객기', '방어']), wall(9)], [wall(1), wall(2)]).log;
  const t2 = a.findIndex(l => l === '— 2턴 —');
  assert.ok(a.slice(0, t2).includes('쟝고A의 방어!'), a.slice(0, t2).join('\n'));
  assert.ok(a.slice(0, t2).includes('쟝고A은(는) 맹독 상태가 되었다!'));
  const b = battle(7, [zg('쟝고A', '기합의띠', ['객기', '방어'], '면역'), wall(9)], [wall(1), wall(2)]).log;
  const r = dmg(a) / dmg(b);
  assert.ok(r > 2.4 && r < 3.6, dmg(a) + ' / ' + dmg(b));
});
