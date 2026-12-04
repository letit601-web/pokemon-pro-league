import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.195: 홍수몬(107) 더블 실전 세트.
 * 종전 코치는 속이기/방어/퀵가드/인파이트만 줘서 고스트 상대에게 때릴 기술이 없었다.
 * ① 돌격조끼 서포트·대면형(정신력): 속이기 / 드레인펀치 / 탁쳐서떨구기 / 냉동펀치·마하펀치·페인트
 * ② 기합의띠·탈출버튼 기점형(정신력): 속이기 / 코칭·도우미 / 인파이트 / 판별·페인트·고스트 견제기
 * ③ 철주먹 펀치글러브 어태커(철주먹): 드레인펀치 / 마하펀치·불릿펀치 / 냉동펀치 / 판별·속이기 */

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

function league(seedValue, gen = 1) {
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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(107), gen), club, 50);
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
const SN = [155, 182, 80, 60, 100, 172];
const wall = (i, types = ['노말']) => player('w' + i, 143, '벽' + i, ['몸통박치기'], [260, 60, 160, 60, 160, 40], types, '두꺼운지방');

const HC = [125, 125, 99, 55, 130, 96];
const ghost = i => player('g' + i, 563, '데스니칸' + i, ['몸통박치기'], [180, 50, 165, 115, 125, 50], ['고스트'], '미라');

const GHOST_HIT = ['탁쳐서떨구기', '냉동펀치', '번개펀치', '불꽃펀치'];

test('코치는 홍수몬에게 세 실전 세트 중 하나를 주고, 퀵가드만 든 무지성 배치를 하지 않는다', () => {
  const seen = {};
  let ghostless = 0;
  for (const gen of [1, 4]) for (let s = 1; s <= 12; s++) {
    const p = league(5000 + s * 7919, gen);
    const mv = p.moves, ab = E.ensureAbility(p).ability;
    const set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.ok(!mv.includes('퀵가드') && !mv.includes('방어'), mv.join('/'));
    if (!GHOST_HIT.some(n => mv.includes(n))) ghostless++;
    if (set.id === 'av_support') {
      assert.ok(mv.includes('속이기') && mv.includes('드레인펀치') && mv.includes('탁쳐서떨구기'), mv.join('/'));
      assert.equal(ab, '정신력');
      assert.ok(['돌격조끼', '기합의띠', '자뭉열매'].includes(p.item), p.item);
    } else if (set.id === 'sash_support') {
      assert.ok(mv.includes('속이기') && mv.includes('인파이트') && (mv.includes('코칭') || mv.includes('도우미')), mv.join('/'));
      assert.equal(ab, '정신력');
      assert.ok(['기합의띠', '탈출버튼', '자뭉열매'].includes(p.item), p.item);
    } else {
      assert.ok(mv.includes('드레인펀치') && mv.includes('냉동펀치') && (mv.includes('마하펀치') || mv.includes('불릿펀치')), mv.join('/'));
      assert.equal(ab, '철주먹');
      assert.ok(['펀치글러브', '생명의구슬', '돌격조끼'].includes(p.item), p.item);
    }
  }
  assert.ok(seen.av_support >= 3 && seen.sash_support >= 3 && seen.ironfist_glove >= 3, JSON.stringify(seen));
  /* 고스트 견제기가 없는 건 리그에 고스트가 거의 없을 때의 기점형(판별)뿐 */
  assert.ok(ghostless <= 6, String(ghostless));
});

test('돌격조끼 홍수몬은 고스트 상대에게 탁쳐서떨구기로 피해를 준다', () => {
  let dealt = 0;
  for (let s = 1; s <= 4; s++) {
    const a = player('hc', 107, '홍수몬', ['속이기', '드레인펀치', '탁쳐서떨구기', '냉동펀치'], HC, ['격투'], '정신력', '돌격조끼');
    const b = player('hc2', 107, '홍수몬B', ['속이기', '드레인펀치', '탁쳐서떨구기', '냉동펀치'], HC, ['격투'], '정신력', '돌격조끼');
    const log = battle(s * 613, [a, b], [ghost(1), ghost(2), ghost(3)]).log;
    dealt += log.filter(l => /^홍수몬B?의 탁쳐서떨구기!$/.test(l)).length;
    assert.ok(!log.some(l => /^홍수몬B?의 (드레인펀치|속이기)!$/.test(l)), '고스트에게 안 통하는 기술을 골랐다');
  }
  assert.ok(dealt >= 4, String(dealt));
});
