import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.201: 왕구리(186) 더블 실전 세트 + 멸망의노래 AI.
 * 종전 코치는 저수 특성도 주고 하이퍼보이스/웨더볼 같은 배치에 냉동빔이 빠졌다. 멸망의노래는 AI 기준이 없었고,
 * 교체 AI는 멸망의바디 카운트만 보고 멸망의노래 카운트는 보지 않았다.
 * ① 잔비 특수 어태커: 하이드로펌프 / 냉동빔 / 대지의힘 / 기합구슬·사이코키네시스 @ 구애안경 (또는 방어 @ 자뭉열매)
 * ② 멸망의노래 서포트: 열탕 / 멸망의노래 / 앵콜 / 방어 @ 탈출버튼
 * ③ 도우미 기점 마련형: 하이드로펌프 / 냉동빔 / 도우미 / 방어 @ 자뭉열매 */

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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(186), gen), club, 50);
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
const PW = [165, 95, 95, 110, 120, 90];
const pw = (name, item, moves) => player(name, 186, name, moves, PW, ['물'], '잔비', item);
const snor = i => player('s' + i, 143, '잠만보' + i, ['몸통박치기', '누르기'], [230, 130, 90, 65, 110, 30], ['노말'], '두꺼운지방');
const blis = i => player('b' + i, 242, '해피' + i, ['몸통박치기'], [300, 60, 40, 80, 160, 55], ['노말'], '자연회복');
const PERISH = ['열탕', '멸망의노래', '앵콜', '방어'];

test('코치는 왕구리에게 세 실전 세트 중 하나를 주고 잔비·도구를 맞춘다', () => {
  const seen = {};
  for (const gen of [2, 1]) for (let s = 1; s <= 10; s++) {
    const p = league(5000 + s * 7919, gen);
    const mv = p.moves, set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.equal(E.ensureAbility(p).ability, '잔비');
    assert.ok(!mv.includes('하이퍼보이스') && !mv.includes('웨더볼'), mv.join('/'));
    if (set.id === 'rain_specs') {
      assert.ok(mv.includes('냉동빔') && mv.includes('대지의힘'), mv.join('/'));
      assert.equal(p.item, mv.includes('방어') ? '자뭉열매' : '구애안경');
    } else if (set.id === 'perish_support') {
      assert.deepEqual([...mv].sort(), [...PERISH].sort());
      assert.equal(p.item, '탈출버튼');
    } else {
      assert.ok(mv.includes('도우미') && mv.includes('방어') && mv.includes('냉동빔'), mv.join('/'));
    }
  }
  assert.ok(seen.rain_specs >= 3 && seen.perish_support >= 3 && seen.helping_support >= 3, JSON.stringify(seen));
});

test('멸망의노래: 상대가 교체할 포켓몬이 없고 우리는 있을 때 걸고, 카운트가 끝나기 전에 교체로 피한다', () => {
  let won = 0;
  for (let s = 1; s <= 4; s++) {
    const r = battle(s * 313, [pw('왕구리', '먹다남은음식', PERISH), snor(1), snor(2)], [blis(1), blis(2)]);
    const log = r.log, i = log.indexOf('왕구리의 멸망의노래!');
    assert.ok(i >= 0 && i < log.indexOf('— 2턴 —'), log.slice(0, 12).join('\n'));
    assert.ok(log.some(l => /교체! .*\(멸망 카운트 회피\)$/.test(l)), '멸망 카운트 회피 교체');
    assert.ok(log.some(l => /^해피\d은\(는\) 멸망의 노래로 쓰러졌다!$/.test(l)) || log.some(l => l.includes('성도 골드리그: 출전 가능 선수 없음')), log.join('\n'));
    if (String(r.winner) === '관동 레드리그') won++;
  }
  assert.ok(won >= 3, String(won));
});

test('멸망의노래: 양쪽 모두 교체할 포켓몬이 없으면(무승부각) 쓰지 않는다', () => {
  for (let s = 1; s <= 3; s++) {
    const log = battle(s * 71, [pw('왕구리', '먹다남은음식', PERISH), snor(1)], [blis(1), blis(2)]).log;
    assert.ok(!log.includes('왕구리의 멸망의노래!'), log.slice(0, 20).join('\n'));
  }
});

test('잔비: 등장하면 비, 비 보정 물 기술', () => {
  const log = battle(9, [pw('왕구리', '축축한바위', ['하이드로펌프', '냉동빔', '도우미', '방어']), snor(1)], [snor(2), snor(3)]).log;
  assert.ok(log.includes('왕구리의 잔비! 날씨가 비(으)로 바뀌었다.'), log.slice(0, 6).join('\n'));
  assert.ok(log.some(l => /^왕구리의 하이드로펌프!$/.test(l)));
});
