import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.200: 알로라 나인테일(11007) 더블 실전 세트 + 오로라베일·눈보라 엔진 보정.
 * 종전 코치는 관동 나인테일 습득 목록을 그대로 쓰느라 열풍·플레어드라이브(지역폼 금지 기술)와 맹독/봉인을 줬고,
 * 본가에서 배우는 눈보라·얼어붙은바람·프리즈드라이가 빠져 있었다.
 * ① 오로라베일 서포터: 오로라베일 / 프리즈드라이 / 앵콜 / 얼어붙은바람 @ 빛의점토
 * ② 기합의띠 눈보라 어태커: 눈보라 / 프리즈드라이 / 오로라베일 / 얼어붙은바람 @ 기합의띠
 * 엔진: 눈보라는 설원에서 필중, 번개·폭풍은 비에서 필중·쾌청에서 명중 50. 이미 쳐진 오로라베일·같은 턴 동료가 고른 벽은 겹쳐 쓰지 않는다. */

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

function league(seedValue, gen = 7) {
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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(11007), gen), club, 50);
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
const NT = [178, 87, 95, 101, 120, 129];
const nt = (name, item, moves, ab = '눈퍼뜨리기') => player(name, 11007, name, moves, NT, ['얼음', '페어리'], ab, item);
const snor = i => player('s' + i, 143, '잠만보' + i, ['몸통박치기', '누르기'], [230, 130, 90, 65, 110, 30], ['노말'], '두꺼운지방');
const VEIL = ['오로라베일', '프리즈드라이', '앵콜', '얼어붙은바람'];
const SASH = ['눈보라', '프리즈드라이', '오로라베일', '얼어붙은바람'];
const FIRE = ['열풍', '플레어드라이브', '도깨비불', '화염방사', '불대문자', '매지컬플레임', '질투의불꽃', '열사의대지'];

test('알로라 나인테일은 본가 얼음 기술을 배우고, 관동 나인테일의 불꽃 기술은 배우지 않는다', () => {
  const L = E.learnsetForDex(11007), all = [...L.lv.map(x => x[0]), ...L.tm];
  for (const n of ['눈보라', '얼어붙은바람', '프리즈드라이', '오로라베일', '매지컬샤인', '앵콜', '문포스']) assert.ok(all.includes(n), n);
  for (const n of FIRE) assert.ok(!all.includes(n), n);
  const v = E.learnsetForDex(11006), vall = [...v.lv.map(x => x[0]), ...v.tm];
  assert.ok(vall.includes('프리즈드라이') && vall.includes('눈보라'));
});

test('코치는 알로라 나인테일에게 두 실전 세트 중 하나를 주고 눈퍼뜨리기·도구를 맞춘다(불꽃 기술 없음)', () => {
  const seen = {};
  for (const gen of [7, 1]) for (let s = 1; s <= 8; s++) {
    const p = league(5000 + s * 7919, gen);
    const mv = p.moves, set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.equal(E.ensureAbility(p).ability, '눈퍼뜨리기');
    assert.ok(mv.includes('오로라베일') && mv.includes('프리즈드라이'), mv.join('/'));
    assert.ok(!mv.some(n => FIRE.includes(n)) && !(p.learned || []).some(n => FIRE.includes(n)), mv.join('/'));
    if (set.id === 'veil_clay') { assert.ok(mv.includes('앵콜'), mv.join('/')); assert.equal(p.item, '빛의점토'); }
    else assert.ok(mv.includes('눈보라'), mv.join('/'));
  }
  assert.ok(seen.veil_clay >= 5 && seen.sash_blizzard >= 2, JSON.stringify(seen));
});

test('오로라베일: 설원에서 첫 턴에 깔고, 동료가 같은 턴에 겹쳐 쓰지 않는다', () => {
  for (let s = 1; s <= 4; s++) {
    const r = battle(s * 131, [nt('나인A', '빛의점토', VEIL), nt('나인B', '기합의띠', SASH)], [snor(1), snor(2), snor(3)]);
    const log = r.log, t1 = log.indexOf('— 1턴 —'), t2 = log.indexOf('— 2턴 —');
    const turn1 = log.slice(t1, t2);
    assert.ok(turn1.includes('오로라베일이 아군을 감쌌다!'), turn1.join('\n'));
    assert.equal(turn1.filter(l => /의 오로라베일!$/.test(l)).length, 1, turn1.join('\n'));
    assert.ok(!log.some((l, i) => /의 오로라베일!$/.test(l) && log[i + 1] === '하지만 실패했다!'), '이미 쳐진 오로라베일을 다시 쓰지 않는다');
  }
});

test('눈보라는 설원에서 빗나가지 않는다', () => {
  let shots = 0;
  for (let s = 1; s <= 6; s++) {
    const log = battle(s * 977, [nt('나인A', '기합의띠', ['눈보라', '방어']), nt('나인B', '기합의띠', ['눈보라', '방어'])], [snor(1), snor(2), snor(3)]).log;
    log.forEach((l, i) => {
      if (!/^나인[AB]의 눈보라!$/.test(l)) return;
      let j = i; while (j > 0 && !log[j].startsWith('📊')) j--;
      if (j > 0 && !log[j].includes('날씨 설원')) return; // 설원(5턴)이 끝난 뒤는 명중 70
      shots++;
      assert.ok(!log.slice(i + 1, i + 3).some(x => x.endsWith('에게는 맞지 않았다.') || x === '빗나갔다!'), log.slice(i, i + 4).join('\n'));
    });
  }
  assert.ok(shots >= 8, String(shots));
});

test('설원이 아니면 오로라베일을 고르지 않는다', () => {
  const log = battle(41, [nt('나인A', '빛의점토', VEIL, '눈숨기'), nt('나인B', '빛의점토', VEIL, '눈숨기')], [snor(1), snor(2), snor(3)]).log;
  assert.ok(!log.some(l => /의 오로라베일!$/.test(l)), log.slice(0, 20).join('\n'));
});
