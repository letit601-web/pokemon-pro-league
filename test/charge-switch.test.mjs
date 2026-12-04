import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.196: 예약된 2턴 기술(고스트다이브 등)을 보고 교체한다.
 * 대쓰여너가 고스트다이브로 모습을 감추면 다음 턴 공격 대상은 정해져 있다. 종전 AI는 2턴 기술 위협을
 * 일반 기술 점수(할인)로 어림해, 맞으면 쓰러질 야느와르몽이 그대로 남아 맞았다.
 * 이제 대상 자리의 포켓몬은 예약 기술의 실제 피해로 위험을 계산하고, 반감하는 동료(그라에나)로 교체한다. */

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


const dusk = () => player('dk', 477, '야느와르몽', ['지진'], [120, 80, 135, 60, 135, 40], ['고스트'], '긴장감');
const lotad = () => player('lp', 272, '로파파', ['리프스톰', '방어'], [155, 60, 90, 110, 120, 80], ['물', '풀'], '쓱쓱');
const hyena = () => player('gr', 262, '그라에나', ['깨물어부수기'], [145, 110, 90, 60, 80, 90], ['악'], '위협');
const filler = () => player('fl', 143, '잠만보', ['누르기'], [220, 90, 90, 60, 110, 30], ['노말'], '두꺼운지방');
const bascu = () => player('bs', 902, '대쓰여너', ['고스트다이브'], [195, 132, 85, 80, 95, 98], ['물', '고스트'], '적응력');
const dudun = () => player('dd', 982, '대왕끼리동', ['파워휩'], [197, 120, 100, 85, 85, 64], ['노말'], '하늘의은총');

test('고스트다이브로 사라진 상대의 다음 공격 대상은 반감하는 동료로 교체한다', () => {
  let cases = 0, switched = 0, ko = 0;
  for (let s = 1; s <= 10; s++) {
    const log = battle(s * 7717 + 3, [dusk(), lotad(), hyena()], [bascu(), dudun()]).log;
    for (let i = 0; i < log.length; i++) {
      const m = log[i].match(/^대쓰여너의 고스트다이브!$/);
      if (!m || !/모습을 감췄다/.test(log[i + 1] || '')) continue;
      /* 다음 턴에 야느와르몽이 노려질 때만(대상이 로파파면 교체할 이유가 없다) */
      const turnEnd = log.findIndex((l, k) => k > i && /^— \d+턴 —$/.test(l));
      if (turnEnd < 0) continue;
      const after = log.findIndex((l, k) => k > turnEnd && /^— \d+턴 —$/.test(l));
      const seg = log.slice(turnEnd, after < 0 ? log.length : after);
      const di = seg.indexOf('대쓰여너의 고스트다이브!');
      if (di < 0) continue;
      const hit = seg[di + 1] || '';
      const sw = seg.some(l => /^야느와르몽 교체! 그라에나/.test(l));
      /* 대상이 야느와르몽 자리였던 경우만(교체했으면 그라에나가 대신 맞는다) */
      if (!(sw ? /^그라에나에게/ : /^야느와르몽에게/).test(hit)) continue;
      /* 그라에나가 벤치에 멀쩡히 있을 때만(이미 나와 있거나 쓰러졌으면 바꿀 동료가 없다) */
      const status = log.slice(0, turnEnd).reverse().find(l => l.startsWith('📊')) || '';
      if (log.slice(0, turnEnd).includes('그라에나 전투불능!') || /레드리그:[^|]*그라에나 ·/.test(status)) continue;
      cases++;
      if (sw) switched++;
      if (seg.includes('야느와르몽 전투불능!')) ko++;
      if (sw) assert.match(hit, /^그라에나에게 \d+ 피해/, hit);
    }
  }
  assert.ok(cases >= 3, String(cases));
  assert.ok(switched >= cases * 0.7, `${switched}/${cases}`);
  assert.ok(ko <= cases - switched, String(ko));
});
