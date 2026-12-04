import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.206: 포푸니라(461) 더블 실전 세트.
 * ① 기합의띠 선봉형: 속이기 / 트리플악셀(필드가 많거나 수비적 코치면 아이스스피너) / 탁쳐서떨구기 / 방어·얼음뭉치·도발, 나쁜손버릇
 * ② 돌격조끼 대면형: 속이기 / 트리플악셀 / 탁쳐서떨구기 / 얼어붙은바람·안다리걸기, 프레셔
 * ③ 광각렌즈형: 속이기 / 트리플악셀 / 탁쳐서떨구기 / 방어 @광각렌즈, 프레셔 (기술은 ①과 같고 핵심 도구로 구분)
 * 광각렌즈는 「명중 90 미만 기술」만 대상으로 봐서 트리플악셀(명중 90, 타격마다 판정)에 배정되지 않았다. */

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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(461), gen), club, 50);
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
const WV = [145, 140, 85, 65, 105, 177];
const wv = (item, moves, ab = '나쁜손버릇') => player('wv', 461, '포푸니라', moves, WV, ['악', '얼음'], ab, item);

test('코치는 포푸니라에게 세 실전 세트 중 하나를 통째로 주고, 세트에 맞는 도구·특성을 준다', () => {
  const seen = {};
  for (const gen of [2, 3, 4, 5, 8]) for (let s = 1; s <= 10; s++) {
    const p = league(6000 + s * 7919, gen);
    const mv = [...p.moves], set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.ok(mv.includes('속이기') && mv.includes('탁쳐서떨구기'), mv.join('/'));
    assert.ok(mv.includes('트리플악셀') || mv.includes('아이스스피너'), mv.join('/'));
    if (set.id === 'sash_lead') {
      assert.equal(p.ability, '나쁜손버릇');
      assert.ok(mv.some(n => ['방어', '얼음뭉치', '도발'].includes(n)), mv.join('/'));
      assert.ok(['기합의띠', '광각렌즈', '생명의구슬'].includes(p.item), p.item);
    } else if (set.id === 'av_assault') {
      assert.equal(p.item, '돌격조끼');
      assert.equal(p.ability, '프레셔');
      assert.ok(mv.includes('얼어붙은바람') || mv.includes('안다리걸기'), mv.join('/'));
      assert.ok(mv.every(n => E.MV[n].c !== 'x'), mv.join('/'));
    } else {
      assert.equal(set.id, 'scope_lens');
      assert.equal(p.item, '광각렌즈');
      assert.equal(p.ability, '프레셔');
      assert.deepEqual(mv.slice().sort(), ['방어', '속이기', '탁쳐서떨구기', '트리플악셀'].sort());
    }
  }
  assert.ok(seen.sash_lead >= 20 && seen.scope_lens >= 5 && seen.av_assault >= 3, JSON.stringify(seen));
});

test('같은 기술이면 실제로 든 핵심 도구로 세트를 구분한다(기합의띠형 ↔ 광각렌즈형)', () => {
  const mv = ['속이기', '트리플악셀', '탁쳐서떨구기', '방어'];
  const a = wv('광각렌즈', mv), b = wv('기합의띠', mv);
  a.coachSet = { id: 'sash_lead' }; b.coachSet = { id: 'scope_lens' };
  assert.equal(E.roleSetOf(a).id, 'scope_lens');
  assert.equal(E.roleSetOf(b).id, 'sash_lead');
  assert.equal(E.roleSetOf(wv('돌격조끼', ['속이기', '트리플악셀', '탁쳐서떨구기', '얼어붙은바람'])).id, 'av_assault');
});

test('기합의띠가 깨져 빈손이 되면 나쁜손버릇으로 접촉한 상대의 도구를 빼앗는다', () => {
  const brute = player('br', 68, '괴력몬', ['인파이트'], [165, 200, 100, 85, 105, 60], ['격투'], '노가드', '생명의구슬');
  const log = battle(3, [wv('기합의띠', ['속이기', '트리플악셀'])], [brute]).log;
  const i = log.indexOf('포푸니라는 기합의띠로 버텼다!');
  assert.ok(i >= 0, log.join('\n'));
  assert.ok(log.slice(i).includes('포푸니라의 나쁜손버릇! 괴력몬의 생명의구슬을 빼앗았다.'), log.join('\n'));
});

test('더블 첫 턴에는 속이기로 기점을 잡는다', () => {
  const wall = i => player('w' + i, 242, '해피' + i, ['알낳기'], [330, 20, 220, 95, 155, 75], ['노말'], '자연회복');
  const log = battle(5, [wv('기합의띠', ['속이기', '트리플악셀', '탁쳐서떨구기', '방어']), wall(9)], [wall(1), wall(2)]).log;
  assert.ok(log.slice(0, log.indexOf('— 2턴 —')).includes('포푸니라의 속이기!'), log.join('\n'));
});
