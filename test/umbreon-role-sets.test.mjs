import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.212: 블래키(197) 더블 실전 세트(특성 정신력).
 * ① 바크아웃·속임수 서포터: 바크아웃 / 속임수 / 하품·달빛 / 방어 @먹다남은음식
 * ② 희망사항(소원)·보조형: 소원 / 바크아웃 / 하품·도발 / 방어 @자뭉열매·울퉁불퉁멧
 * 엔진 기술명: 희망사항 = 소원, 달의불빛 = 달빛. */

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
  const hc = E.makePlayer(E.toSpec(E.DEX.get(197), gen), club, 50);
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


test('코치는 블래키에게 두 실전 세트 중 하나를 통째로 주고, 특성은 정신력', () => {
  const seen = {};
  for (const gen of [1, 2, 3, 4, 5, 6, 7, 8, 9]) for (let s = 1; s <= 6; s++) {
    const p = league(6000 + s * 7919, gen);
    const mv = [...p.moves], set = E.roleSetOf(p);
    assert.ok(set, '세트 미일치: ' + mv.join('/'));
    seen[set.id] = (seen[set.id] || 0) + 1;
    assert.equal(p.ability, '정신력');
    assert.ok(mv.includes('바크아웃') && mv.includes('방어'), mv.join('/'));
    if (set.id === 'snarl_foul') {
      assert.ok(mv.includes('속임수') && (mv.includes('하품') || mv.includes('달빛')), mv.join('/'));
      assert.ok(['먹다남은음식', '자뭉열매', '리샘열매'].includes(p.item), p.item);
    } else {
      assert.equal(set.id, 'wish_support');
      assert.ok(mv.includes('소원') && (mv.includes('하품') || mv.includes('도발')), mv.join('/'));
      assert.ok(['자뭉열매', '울퉁불퉁멧', '먹다남은음식'].includes(p.item), p.item);
    }
  }
  assert.ok(seen.snarl_foul > seen.wish_support && seen.wish_support >= 5, JSON.stringify(seen));
});

const um = E.levelStats({ hp: 95, atk: 65, def: 110, spa: 60, spd: 130, spe: 65 }, 50, { n: '신중', up: 'spd', dn: 'spa' });
const umbreon = (moves, item, stats) => player('um', 197, '블래키', moves, stats || [um.hp, um.atk, um.def, um.spa, um.spd, um.spe], ['악'], '정신력', item);
const snorlax = (id, name, hp = 235) => player(id, 143, name, ['누르기', '지진', '방어'], [hp, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const zap = () => player('f1', 135, '쥬피썬더', ['10만볼트', '섀도볼', '방어'], [140, 85, 80, 130, 115, 150], ['전기'], '축전');
const emp = () => player('f2', 395, '엠페르트', ['파도타기', '러스터캐논', '방어'], [159, 105, 108, 131, 121, 80], ['물', '강철'], '급류');
function withHalt(hook, fn) {
  const orig = E.PPX.halt;
  E.PPX.halt = function (t, T, env) { hook(t, T, env); return orig.apply(this, arguments); };
  try { return fn(); } finally { E.PPX.halt = orig; }
}
const turnOf = (log, n) => log.slice(log.indexOf('— ' + n + '턴 —'), log.indexOf('— ' + (n + 1) + '턴 —'));

test('희망사항(소원)형: 빌어 둔 소원이 이루어지는 턴, 많이 다친 벤치 동료로 교체해 받게 한다', () => {
  const run = (sd, benchRatio) => withHalt((t, T, env) => {
    if (t !== 2) return;
    const u = T[0].find(x => x.name === '블래키'), b = T[0].find(x => x.name === '잠만보B');
    if (!u || u.hpNow <= 0 || !b) return;
    u.hpNow = u.stats.hp; b.hpNow = Math.floor(b.stats.hp * benchRatio);
    env.side[0].wish = { slot: T[0].slice(0, 2).indexOf(u), amt: Math.floor(u.stats.hp / 2), turn: 1 };
  }, () => turnOf(battle(sd, [umbreon(['소원', '바크아웃', '하품', '방어'], '자뭉열매'), snorlax('m', '잠만보'), snorlax('b', '잠만보B', 400)], [zap(), emp()]).log, 2));
  for (let sd = 1; sd <= 4; sd++) {
    const hurt = run(sd, .5);
    assert.ok(hurt.includes('블래키 교체! 잠만보B이(가) 전장에 나왔다. (희망사항 받기)'), hurt.join('\n'));
    assert.ok(hurt.some(l => l.startsWith('잠만보B의 소원이 이루어졌다!')), hurt.join('\n'));
    const healthy = run(sd, .9);
    assert.ok(!healthy.some(l => l.includes('(희망사항 받기)')), healthy.join('\n'));
  }
});

test('희망사항(소원)형: 받을 몫이 없으면(모두 HP 가득) 빌지 않고, 빌어 둔 소원이 있으면 다시 빌지 않는다', () => {
  for (let sd = 1; sd <= 6; sd++) {
    const weak1 = player('w1', 36, '삐삐', ['막치기'], [150, 40, 60, 40, 60, 40], ['노말'], '');
    const weak2 = player('w2', 39, '푸린', ['막치기'], [150, 40, 60, 40, 60, 40], ['노말'], '');
    const log = battle(sd, [umbreon(['소원', '바크아웃', '하품', '방어'], '자뭉열매', [400, 70, 200, 60, 200, 70]), snorlax('m', '잠만보')], [weak1, weak2]).log;
    assert.ok(!turnOf(log, 1).includes('블래키의 소원!'), turnOf(log, 1).join('\n'));
    log.forEach((l, i) => assert.ok(!(l === '블래키의 소원!' && log[i + 1] === '하지만 실패했다!'), log.join('\n')));
  }
});

test('달빛은 날씨에 따라 회복량이 바뀐다(쾌청 2/3, 비 1/4, 평범 1/2)', () => {
  const heal = w => {
    E.setWeather(w);
    try {
      return withHalt((t, T) => { if (t === 1) { const u = T[0].find(x => x.name === '블래키'); u.hpNow = 20; } },
        () => battle(4, [umbreon(['달빛', '방어'], '', [170, 70, 400, 60, 400, 70]), snorlax('m', '잠만보')],
          [player('w1', 36, '삐삐', ['막치기'], [150, 40, 60, 40, 60, 40], ['노말'], ''), player('w2', 39, '푸린', ['막치기'], [150, 40, 60, 40, 60, 40], ['노말'], '')]).log);
    } finally { E.setWeather('clear'); }
  };
  const amount = log => { const l = log.find(x => /^블래키의 HP가 \d+ 회복되었다\.$/.test(x)); assert.ok(l, log.join('\n')); return +l.match(/\d+/)[0]; };
  assert.equal(amount(heal('sun')), Math.floor(170 * 2 / 3));
  assert.equal(amount(heal('rain')), Math.floor(170 / 4));
  assert.equal(amount(heal('clear')), Math.floor(170 / 2));
});
