import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root = process.cwd();
let seed = 1;
const seededMath = Object.create(Math);
seededMath.random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const element = () => ({
  innerHTML: '', textContent: '', hidden: false, style: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, appendChild() {}, remove() {}, select() {}, click() {},
});
const document = {
  getElementById: element,
  querySelectorAll: () => [], querySelector: () => null,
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
  'battle-log.js', 'battle-ai.js', 'official-env-learnsets.js', 'battle-damage.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/js', file), 'utf8'), context, { filename: file });
}
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), 'test harness must intercept the browser-only app bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s}};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;

function player(id, dex, name, moves, stats, types, ability) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41,
    hpNow: stats[0], inj: 0, items: [],
  };
}

function runScenario(seedValue, { userMoves, userDex = 25, userName = '전기쥐', userStats = [220, 60, 80, 60, 80, 120], userTypes = ['전기'], userAbility = '정전기', foeMoves = ['몸통박치기'], foeDex = 143, foeName = '곰', foeStats = [350, 160, 110, 80, 100, 90], foeTypes = ['노말'], foeAbility = '면역', userAlly = null, userBench = null, foeBuddy = null, foeBench = null, foeStartingHp = null }) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = [player('status-ai-user', userDex, userName, userMoves, userStats, userTypes, userAbility)];
  if (userAlly) home.players.push(player('status-ai-ally', userAlly.dex, userAlly.name, userAlly.moves, userAlly.stats, userAlly.types, userAlly.ability));
  if (userBench) home.players.push(player('status-ai-bench', userBench.dex, userBench.name, userBench.moves, userBench.stats, userBench.types, userBench.ability));
  const primaryFoe = player('status-ai-target', foeDex, foeName, foeMoves, foeStats, foeTypes, foeAbility);
  if (foeStartingHp != null) primaryFoe.hpNow = foeStartingHp;
  away.players = [primaryFoe];
  if (foeBuddy) away.players.push(player('status-ai-buddy', foeBuddy.dex, foeBuddy.name, foeBuddy.moves, foeBuddy.stats, foeBuddy.types, foeBuddy.ability));
  if (foeBench) away.players.push(player('status-ai-bench', foeBench.dex, foeBench.name, foeBench.moves, foeBench.stats, foeBench.types, foeBench.ability));
  const result = engine.battle(home, away);
  const firstAction = result.log.find(line => line.startsWith(`${userName}의 `) && line.endsWith('!')) || '';
  const allyAction = userAlly && result.log.find(line => line.startsWith(`${userAlly.name}의 `) && line.endsWith('!')) || '';
  const userRecordStats = result.stats.find(p => p.playerId === 'status-ai-user');
  const foeRecordStats = result.stats.find(p => p.playerId === 'status-ai-target');
  return {
    result,
    openingMove: firstAction.slice(`${userName}의 `.length).replace(/!$/, ''),
    allyOpeningMove: userAlly ? allyAction.slice(`${userAlly.name}의 `.length).replace(/!$/, '') : null,
    statusApplied: result.log.some(line => line.includes(`${foeName}은 마비 상태가 되었다`) || line.includes(`${foeName}는 마비 상태가 되었다`)),
    paralysisStops: result.log.filter(line => line.includes(foeName) && line.includes('몸이 저려 움직일 수 없다')).length,
    foeActions: result.log.filter(line => line.startsWith(`${foeName}의 `) && line.endsWith('!')).length,
    switches: result.log.filter(line => line.includes('교체!') || line.includes('빈자리에 나왔다')).length,
    reserveEntered:!!(foeBench&&result.log.some(line=>line.includes(foeBench.name)&&line.includes('나왔다'))),
    homeSwitches:result.log.filter(line=>line.startsWith(`${userName} 교체!`)).length,
    userReserveEntered:!!(userBench&&result.log.some(line=>line.includes(userBench.name)&&line.includes('나왔다'))),
    healingActions:result.log.filter(line=>line.startsWith(`${userName}의 HP가 `)&&line.includes('회복')).length,
    setupActions:result.log.filter(line=>line.startsWith(`${userName}의 `)&&/이\(가\) (?:크게 )?올랐다|이 (?:크게 )?올랐다|가 (?:크게 )?올랐다/.test(line)).length,
    reserveParalyzed:!!(foeBench&&result.log.some(line=>line.includes(foeBench.name)&&line.includes('마비 상태가 되었다'))),
    battleLog:result.log,
    userDamage: userRecordStats?.damage || 0,
    foeDamage: foeRecordStats?.damage || 0,
  };
}

test('seeded engine scenarios: Nuzzle wins the status-move comparison and applies paralysis', t => {
  const seeds = Array.from({ length: 12 }, (_, i) => (i + 1) * 101);
  const runs = seeds.map(s => runScenario(s, {
    userMoves: ['볼부비부비', '전기자석파'],
    userStats: [600, 60, 250, 60, 100, 120],
    foeStats: [500, 100, 110, 80, 100, 90],
  }));
  assert.deepEqual(runs.map(r => r.openingMove), Array(seeds.length).fill('볼부비부비'));
  assert.ok(runs.every(r => r.statusApplied), 'guaranteed secondary paralysis should land on this non-immune target');
  const observedStops = runs.reduce((n, r) => n + r.paralysisStops, 0);
  const observedActions = runs.reduce((n, r) => n + r.foeActions, 0);
  const skipRate = observedStops / Math.max(1, observedStops + observedActions);
  assert.ok(observedStops > 0, 'the seeded battles should realize some paralysis turn-denial events');
  assert.ok(skipRate > 0.1 && skipRate < 0.4, `observed paralysis skip rate ${skipRate.toFixed(3)} is outside the expected range`);
  t.diagnostic(`Nuzzle scenario · status landed ${runs.filter(r => r.statusApplied).length}/${runs.length}, paralysis skips ${observedStops}/${observedStops + observedActions} (${(skipRate * 100).toFixed(1)}%), mean damage dealt ${Math.round(runs.reduce((n, r) => n + r.userDamage, 0) / runs.length)}`);
});

test('seeded engine scenarios: direct Thunder Wave beats a weak attack against a dangerous physical foe', () => {
  const runs = [1, 2, 3, 4].map(s => runScenario(s, {
    userMoves: ['전기자석파', '전광석화'],
  }));
  assert.deepEqual(runs.map(r => r.openingMove), Array(4).fill('전기자석파'));
  assert.ok(runs.some(r => r.statusApplied), 'at least one seeded hit should apply paralysis');
});

test('seeded engine scenarios: a lethal attack takes priority over status setup', () => {
  const runs = [7, 17, 27, 37].map(s => runScenario(s, {
    userMoves: ['전기자석파', '10만볼트'],
    userStats: [300, 50, 80, 250, 100, 120],
    foeStats: [80, 160, 80, 60, 80, 70],
  }));
  assert.ok(runs.every(r => r.openingMove === '10만볼트'), `expected a KO attack, got ${runs.map(r => r.openingMove).join(', ')}`);
});

test('seeded engine scenarios: status is not spent when a teammate is projected to KO the target', () => {
  const runs = [51, 52, 53, 54].map(s => runScenario(s, {
    userMoves: ['전기자석파', '전광석화'],
    userStats: [300, 60, 80, 60, 80, 200],
    foeStats: [80, 180, 70, 60, 70, 100],
    foeMoves: ['이판사판태클'],
    userAlly: { dex: 150, name: '화력동료', moves: ['기가임팩트'], stats: [300, 250, 100, 80, 100, 150], types: ['에스퍼'], ability: '프레셔' },
  }));
  assert.ok(runs.every(r => r.openingMove !== '전기자석파'), `teammate KO setup wasted status in ${runs.map(r => r.openingMove).join(', ')}`);
});

test('seeded engine scenarios: Will-O-Wisp is rejected against Guts', () => {
  const runs = [1, 2, 3, 4].map(s => runScenario(s, {
    userMoves: ['도깨비불', '전광석화'],
    foeAbility: '근성',
    foeMoves: ['이판사판태클'],
  }));
  assert.ok(runs.every(r => r.openingMove !== '도깨비불'), 'burn should not be valued when it boosts the target’s physical offense');
});

test('seeded engine scenarios: a switch replacement receives the selected status attack before resolution', t => {
  const runs = [61, 62, 63, 64].map(s => runScenario(s, {
    userMoves: ['볼부비부비', '전기자석파'],
    userStats: [300, 60, 80, 60, 80, 150],
    foeStats: [500, 110, 70, 50, 80, 40],
    userAlly: { dex: 26, name: '전류동료', moves: ['10만볼트'], stats: [300, 60, 100, 250, 100, 90], types: ['전기'], ability: '정전기' },
    foeBuddy: { dex: 143, name: '곰동료', moves: ['몸통박치기'], stats: [450, 90, 160, 60, 150, 35], types: ['노말'], ability: '면역' },
    foeBench: { dex: 76, name: '바위후보', moves: ['지진'], stats: [420, 130, 180, 50, 120, 45], types: ['땅', '바위'], ability: '돌머리' },
  }));
  const switched = runs.filter(r => r.reserveEntered).length;
  assert.equal(switched, runs.length, `the reserve should enter before the selected move in every seeded battle; observed ${switched}/${runs.length}`);
  assert.ok(runs.every(r => r.openingMove === '볼부비부비'), `expected Nuzzle before the switch, got ${runs.map(r => r.openingMove).join(', ')}`);
  assert.ok(runs.every(r => !r.reserveParalyzed), 'neither the immune Nuzzle nor direct Thunder Wave should paralyze the Ground-type reserve');
  assert.ok(runs.every(r => r.battleLog.some(line => line.includes('바위후보') && line.includes('효과가 없다'))), 'the replacement should take no damage from the Electric-type attack');
  assert.ok(runs.every(r => !r.battleLog.some(line => line.includes('바위후보에게는 전기자석파가 효과가 없다'))), 'the AI should avoid wasting direct Electric-type status moves on a Ground-type replacement');
  t.diagnostic(`switch replacement interaction · reserve entered ${switched}/${runs.length}; Nuzzle selected ${runs.filter(r => r.openingMove === '볼부비부비').length}/${runs.length}; status incorrectly applied ${runs.filter(r => r.reserveParalyzed).length}/${runs.length}`);
});

test('seeded engine scenarios: a low-HP wall heals, while a capped setup move is not repeated', t => {
  const heals = [809, 811, 812, 813].map(s => runScenario(s, {
    userDex: 113, userName: '회복몬', userMoves: ['알낳기', '몸통박치기'],
    userStats: [300, 90, 120, 60, 120, 90], userTypes: ['노말'],
    foeName: '연습상대', foeStats: [500, 140, 120, 60, 100, 100],
  }));
  const setup = runScenario(808, {
    userDex: 130, userName: '강화몬', userMoves: ['용의춤', '전광석화'],
    userStats: [600, 90, 250, 40, 200, 80], userTypes: ['물', '비행'],
    foeName: '연습상대', foeStats: [700, 50, 250, 40, 250, 50],
  });
  assert.ok(heals.every(r => r.healingActions > 0), `the low-HP wall should recover in each seeded battle; got ${heals.map(r => r.healingActions).join(', ')}`);
  assert.ok(setup.setupActions > 0, 'the Dragon Dance setup should be selected in the prolonged low-pressure matchup');
  const capIndex = setup.result.log.findIndex(line => line.includes('강화몬') && line.includes('공격↑6') && line.includes('스피드↑6'));
  assert.ok(capIndex >= 0, 'the setup scenario should reach the maximum attack and Speed stages');
  const redundant = setup.result.log.slice(capIndex + 1).filter(line => line.startsWith('강화몬의 용의춤!')).length;
  assert.equal(redundant, 0, `the AI repeated Dragon Dance ${redundant} times after its boosts were capped`);
  t.diagnostic(`recovery/setup validation · healing used ${heals.map(r => r.healingActions).join(', ')} times; setup opening ${setup.openingMove}; Dragon Dance reached cap after ${setup.setupActions} boosts and was not repeated`);
});

test('seeded engine scenarios: a threatened active switches to a Ground-immune reserve', t => {
  const runs = [810, 811, 812, 813].map(s => runScenario(s, {
    userName: '위험몬', userMoves: ['몸통박치기'], userStats: [250, 90, 70, 40, 70, 80], userTypes: ['전기'],
    userAlly: { dex: 1, name: '위험동료', moves: ['몸통박치기'], stats: [250, 70, 80, 60, 80, 60], types: ['노말'], ability: '심록' },
    userBench: { dex: 6, name: '비행후보', moves: ['화염방사'], stats: [400, 120, 130, 160, 130, 120], types: ['불꽃', '비행'], ability: '맹화' },
    foeName: '땅공격수', foeMoves: ['지진'], foeStats: [500, 250, 120, 50, 100, 100], foeTypes: ['땅'],
  }));
  const reserveEntered = runs.filter(r => r.userReserveEntered).length;
  assert.ok(reserveEntered > 0, `expected a defensive switch into the Flying reserve; got ${runs.map(r => `${r.homeSwitches}/${r.userReserveEntered ? 1 : 0}`).join(', ')}`);
  t.diagnostic(`defensive switching · Flying reserve entered ${reserveEntered}/${runs.length}; opening active switches ${runs.map(r => r.homeSwitches).join(', ')}`);
});

test('seeded engine scenarios: paralysis moves are not wasted on Electric-type targets', () => {
  const runs = [11, 22, 33, 44].map(s => runScenario(s, {
    userDex: 1, userName: '씨앗몬', userMoves: ['전기자석파', '몸통박치기'],
    userStats: [240, 70, 90, 70, 90, 100], userTypes: ['노말'], userAbility: '심록',
    foeDex: 25, foeName: '전기몬', foeTypes: ['전기'], foeAbility: '정전기',
  }));
  assert.ok(runs.every(r => r.openingMove !== '전기자석파'), 'Electric typing should make paralysis unavailable');
});
